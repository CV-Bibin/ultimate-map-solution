import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors()); 
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// 🚀 API KEY LOAD BALANCER 🚀
// ==========================================
const rawKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || "";
const apiKeys = rawKeys.split(',').map(k => k.trim()).filter(k => k.length > 0);

if (apiKeys.length === 0) {
  console.error("❌ FATAL: No Gemini API keys found in .env");
  process.exit(1);
}

const aiClients = apiKeys.map(key => new GoogleGenAI({ apiKey: key }));
console.log(`⚖️  Load Balancer initialized with ${aiClients.length} API key(s).`);

let currentClientIndex = 0;
const getAiClient = () => {
  const client = aiClients[currentClientIndex];
  currentClientIndex = (currentClientIndex + 1) % aiClients.length;
  return client;
};

// ==========================================
// DELAY HELPER (Prevents Burst Rate Limiting)
// ==========================================
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// ==========================================
// 🛡️ AUTO-HEALING API WRAPPER (Catches 429, 503, 403 & 404)
// ==========================================
const executeAgent = async (agentConfig, maxRetries = 6) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const client = getAiClient(); // Pulls the NEXT key in the round-robin
      const response = await client.models.generateContent(agentConfig);
      return response;
    } catch (error) {
      // 1. Catch Rate Limits (429) & Server Overload (503) -> WAIT & RETRY
      if (error.status === 429 || error.status === 503) {
        console.warn(`⚠️ API Busy (${error.status}) on Attempt ${attempt}/${maxRetries}. Waiting 15s for Google to reset...`);
        await delay(15000); 
      } 
      // 2. Catch Dead/Restricted Keys (403), Bad Models (404), or Bad Requests (400) -> INSTANT ROTATION
      else if (error.status === 403 || error.status === 404 || error.status === 400) {
        console.warn(`🛑 Restricted/Invalid API Key Detected (${error.status}: ${error.message}). Instantly rotating to the next backup key...`);
        // We do NOT use delay() here! The loop instantly restarts and pulls the next working key!
      } 
      // 3. Unhandled fatal error
      else {
        console.error("❌ Fatal API Error:", error.message);
        throw error;
      }
    }
  }
  throw new Error("CRITICAL: All API keys exhausted, restricted, or servers are down. Please check your .env file.");
};
// ==========================================
// BULLETPROOF JSON SAFE PARSER
// ==========================================
const safeJSONParse = (rawText) => {
  try {
    let cleanedText = rawText.replace(/```json/gi, '').replace(/```/gi, '').trim();
    const startIndex = cleanedText.indexOf('{');
    const endIndex = cleanedText.lastIndexOf('}');
    if (startIndex !== -1 && endIndex !== -1) {
      cleanedText = cleanedText.substring(startIndex, endIndex + 1);
    }
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("❌ Failed to parse AI response. Returning fallback object.");
    console.error("Raw Text Received:", rawText);
    return {}; 
  }
};

// ==========================================
// 🚨 MASTER EVALUATION BLUEPRINT 🚨
// ==========================================
const GLOBAL_AUDIT_BLUEPRINT = `
=========================================
MASTER SEARCH EVALUATION BLUEPRINT
=========================================
CRITICAL SYSTEM RULES:
1. EXPLICIT LOCATION OVERRIDE: If the query has an explicit city/location modifier, you are BANNED from demoting results inside that city for being far from the user. Proximity to user ONLY matters for IMPLICIT ("near me") queries.
2. STRICT INDEPENDENCE OF METRICS (CRITICAL): 
   - RELEVANCE MUST NOT penalize a result for having the wrong Category, wrong Name, or wrong Address. If the result represents the correct real-world place the user wants, Relevance is High, even if the category metadata is completely wrong.
   - NAME/CATEGORY agents evaluate metadata independently.
3. ALLOWED RELEVANCE RATINGS: You may ONLY use: "Navigational", "Excellent", "Good", "Acceptable", "Bad". You are physically forbidden from outputting "Poor".
=========================================
`;

// ==========================================
// 5-AGENT SEQUENTIAL EVALUATION PIPELINE
// ==========================================
app.post('/api/evaluate', async (req, res) => {
  const { taskData } = req.body;

  if (!taskData) {
    return res.status(400).json({ error: "No task data provided" });
  }

  const taskType = taskData.taskType?.toLowerCase() || '';
  const prefix = taskType.includes('autocomplete') ? 'autocomplete' : 'search';

  const readGuide = (filename) => {
    try {
      const filePath = path.join(__dirname, 'guidelines', filename);
      return fs.readFileSync(filePath, 'utf8');
    } catch (err) {
      console.error(`Missing guideline file: ${filename}`);
      return `Base decisions on general logic. Guideline file missing.`;
    }
  };

  const intentGuide = readGuide(`${prefix}_intent.txt`);
  const relevanceGuide = readGuide(`${prefix}_relevance.txt`);
  const nameGuide = readGuide(`${prefix}_name_category.txt`);
  const addressGuide = readGuide(`${prefix}_address.txt`);
  const pinGuide = readGuide(`${prefix}_pin.txt`);

  // =========================================================
  // ASSEMBLE SHARED CONTEXT
  // =========================================================
  let dataContext = `
${GLOBAL_AUDIT_BLUEPRINT}

*** CURRENT TASK DATA ***
Task Type: ${taskData.taskType}
Query: [${taskData.query}]
User Location: ${taskData.userLatLng || 'Not provided'}
Viewport Center: ${taskData.mapCenterLatLng || 'Not provided'}
Viewport Age: ${taskData.viewportAge || 'Not provided'}

---
RESULTS TO EVALUATE:
`;

  taskData.results.forEach((r, index) => {
    r.bulletproofId = Number(r.number) || (index + 1); 
    dataContext += `
Result #${r.bulletproofId}
Title/Name: ${r.title}
Address: ${r.address}
Distance to User: ${r.distanceToUser}
Distance to Viewport: ${r.distanceToViewport}
Category: ${r.category || 'N/A'}
---`;
  });

  try {
    console.log(`\n⚡ Launching 5 Sequential Agents (Auto-Healing Enabled)...`);
    
    // AGENT 1: QUERY INTENT MASTER
    console.log("⏳ Agent 1 (Intent) analyzing...");
    const intentRes = await executeAgent({
      model: "gemini-2.5-flash",
      contents: `${dataContext}\nAnalyze the query intent, check the relationship between User Location and Viewport Center, and generate evaluation tips.`,
      config: {
        systemInstruction: `You are the Master Intent Analyst. Classify the query using these guidelines. 
        CRITICAL: Check if the user's physical coordinates are outside the current map viewport center. If they are far apart or the viewport is old, write a clear advice tip explaining whether downstream agents should evaluate relevance based on the user's location or the viewport boundaries.

        INTENT GUIDELINES:
        ${intentGuide}`,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            queryAnalysis: {
              type: "OBJECT",
              properties: {
                userIntent: { type: "STRING" },
                isNavigational: { type: "BOOLEAN" },
                navigationalReasoning: { type: "STRING" },
                viewportTips: { type: "STRING" } 
              },
              required: ["userIntent", "isNavigational", "navigationalReasoning", "viewportTips"]
            }
          },
          required: ["queryAnalysis"]
        }
      }
    });
    await delay(8000);

    // AGENT 2: RELEVANCE ONLY (Nuanced Prediction Engine)
    console.log("⏳ Agent 2 (Relevance) analyzing...");
    const intentJsonTemp = safeJSONParse(intentRes.text);
    const calculatedTips = intentJsonTemp?.queryAnalysis?.viewportTips || "Evaluate standard proximity.";

    const relevanceRes = await executeAgent({
      model: "gemini-2.5-flash",
      contents: `${dataContext}\n\n=== MASTER INTENT CONCLUSION ===\nIntent: ${intentJsonTemp?.queryAnalysis?.userIntent}\nViewport Rule: ${calculatedTips}\n\nTASK: Predict the relevance rating.`,
      config: {
        systemInstruction: `You are a Relevance Auditor. 
        CRITICAL RULES:
        1. Ignore Name/Category/Address metadata errors. Focus ONLY on whether the physical place satisfies the intent.
        2. Calculate a Confidence Score (0-100) representing how certain you are of this rating.
        3. If a result is borderline, provide the Alternative Rating it might fall into (e.g., "Acceptable"). If it is a definitive rating, output "None".
        
        === RULE FILE 1: USER INTENT ===
        ${intentGuide}
        === RULE FILE 2: RELEVANCE CRITERIA ===
        ${relevanceGuide}`,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            results: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  resultNumber: { type: "INTEGER" },
                  relevanceRating: { type: "STRING" }, 
                  confidenceScore: { type: "INTEGER", description: "0 to 100" }, 
                  alternativeRating: { type: "STRING", description: "E.g., 'Acceptable' or 'None'" }, 
                  relevanceReasoning: { type: "STRING" }
                },
                required: ["resultNumber", "relevanceRating", "confidenceScore", "alternativeRating", "relevanceReasoning"]
              }
            }
          }
        }
      }
    });

    await delay(8000);

    // AGENT 3: NAME & CATEGORY ONLY (Deep Verification Engine)
    console.log("⏳ Agent 3 (Name & Category) analyzing...");
    const nameRes = await executeAgent({
      model: "gemini-2.5-flash",
      contents: `${dataContext}\nEvaluate Name & Category Accuracy based on the strict Section 6 guidelines.`,
      config: {
        systemInstruction: `You are a Name and Category Auditor with encyclopedic knowledge of global brands, corporate structures (LLC, Inc.), and official storefront naming conventions. 
        
        CRITICAL THINKING PROCESS (You MUST follow these exact steps):
        STEP 1: IS IT AN ADDRESS? 
        If the result is a street, city, state, or residential address (not a specific business/POI), the final rating is automatically "N/A". Stop here.
        
        STEP 2: DEEP NAME VERIFICATION (Use internal brand knowledge)
        Compare the result name against the expected official website/storefront name of the queried business.
        - CORRECT: Official name, missing location modifier (if not crucial), missing "The", or stylized logos.
        - PARTIALLY CORRECT: Minor misspellings, unnecessary "The", missing/added corporate structure (Inc/LLC), Service-Level Mismatch (e.g., Outlet, Express, Superstore), or URL used as a name.
        - INCORRECT: Severe misspellings changing meaning, completely wrong holding company, slang (e.g., Mickey D's), or former names.
        
        STEP 3: DEEP CATEGORY VERIFICATION
        - If category is missing or N/A, consider it Correct (do not demote).
        - INCORRECT CATEGORY: Misleading, misspelled (e.g., "Electrnics"), incomplete, or unexpected language.
        
        STEP 4: APPLY COMBINED LOGIC (Summary Table)
        - The "Automatic Incorrect" Rule: If the Category is Incorrect OR the Name is Incorrect, your final output MUST be "Incorrect".
        - The "Follow the Name" Rule: If Category is Correct (or missing), your final output matches the Name rating (Correct or Partially Correct).
        
        === RULE FILE: NAME & CATEGORY ===
        ${nameGuide}`,
        temperature: 0.0, 
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            results: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  resultNumber: { type: "INTEGER" },
                  nameAccuracyRating: { 
                    type: "STRING",
                    enum: ["Correct", "Partially Correct", "Incorrect", "N/A", "Can't Verify"] 
                  },
                  nameAccuracyReasoning: { 
                    type: "STRING", 
                    description: "Write out your 4-step logic. e.g., 'Name is Partially Correct (Service mismatch). Category is Correct. Final Rating: Partially Correct.'" 
                  }
                },
                required: ["resultNumber", "nameAccuracyRating", "nameAccuracyReasoning"]
              }
            }
          },
          required: ["results"]
        }
      }
    });
    await delay(8000);

    // =========================================================
    // 💡 UPDATED BLOCK: AGENT 4 (Structural Breakdown Engine)
    // =========================================================
    console.log("⏳ Agent 4 (Address) analyzing...");
    const addressRes = await executeAgent({
      model: "gemini-2.5-flash",
      contents: `${dataContext}\nEvaluate Address Accuracy based purely on structural components.`,
      config: {
        systemInstruction: `You are an Address Verification Auditor. Follow rules perfectly.

        CRITICAL THINKING PROCESS (You MUST follow these exact steps):
        STEP 1: LOCALE DETECTION
        Check the address string. If the country is India (or state/city is in India), you MUST prioritize the India-specific address guidelines.
        
        STEP 2: COMPONENT BREAKDOWN
        Extract and list the specific components provided in the result (e.g., Building/Plot, Street, Housing Community, Sub-locality, Locality/City, State, Postal Code, Country). 
        
        STEP 3: DEEP VERIFICATION
        Evaluate the completeness and structural formatting based on the guidelines. Check for missing critical components (like PIN codes or Locality).
        
        STEP 4: FINAL RATING
        Assign the final rating based on your findings.

        === RULE FILE: ADDRESS ===
        ${addressGuide}`,
        temperature: 0.0, 
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            results: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  resultNumber: { type: "INTEGER" },
                  addressAccuracyRating: { type: "STRING" },
                  addressAccuracyReasoning: { 
                    type: "STRING",
                    description: "First, list the extracted components (e.g., 'Components: Street Number: X, Street Name: Y, Locality: Z...'). Then, explain any missing parts and your final logic."
                  }
                },
                required: ["resultNumber", "addressAccuracyRating", "addressAccuracyReasoning"]
              }
            }
          },
          required: ["results"]
        }
      }
    });
    await delay(8000);

    // AGENT 5: PIN RULES ONLY
    console.log("⏳ Agent 5 (Pin) analyzing...");
    const pinRes = await executeAgent({
      model: "gemini-2.5-flash",
      contents: `${dataContext}\nProvide the exact pinning rule expectation for this category type.`,
      config: {
        systemInstruction: `You are a Pin Accuracy Auditor. Extract pinning protocols based on target category:\n\n${pinGuide}`,
        temperature: 0.0,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            results: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  resultNumber: { type: "INTEGER" },
                  pinAccuracyInstruction: { type: "STRING" }
                }
              }
            }
          },
          required: ["results"]
        }
      }
    });
    
    console.log("✅ All agents finished executing. Stitching data...");

    // LOUD TERMINAL DEBUGGER
    console.log("\n--- RAW AI OUTPUT FROM AGENT 2 (RELEVANCE) ---");
    console.log(relevanceRes.text);
    console.log("----------------------------------------------\n");

    // PARSE INDEPENDENT DATA SETS WITH SAFE PARSER
    const intentJson = safeJSONParse(intentRes.text);
    const relevanceJson = safeJSONParse(relevanceRes.text);
    const nameJson = safeJSONParse(nameRes.text);
    const addressJson = safeJSONParse(addressRes.text);
    const pinJson = safeJSONParse(pinRes.text);

    // STITCH THE PARTS TOGETHER USING THE BULLETPROOF ID
    const combinedResults = taskData.results.map((r) => {
      const matchNum = r.bulletproofId;

      const relMatch = (relevanceJson.results || []).find(x => Number(x.resultNumber) === matchNum) || {};
      const nameMatch = (nameJson.results || []).find(x => Number(x.resultNumber) === matchNum) || {};
      const addrMatch = (addressJson.results || []).find(x => Number(x.resultNumber) === matchNum) || {};
      const pinMatch = (pinJson.results || []).find(x => Number(x.resultNumber) === matchNum) || {};

      return {
        resultNumber: matchNum,
        relevanceRating: relMatch.relevanceRating || "Error",
        confidenceScore: relMatch.confidenceScore || 0, 
        alternativeRating: relMatch.alternativeRating || "None", 
        relevanceReasoning: relMatch.relevanceReasoning || "Agent failed to output relevance reasoning.",
        nameAccuracyRating: nameMatch.nameAccuracyRating || "Error",
        nameAccuracyReasoning: nameMatch.nameAccuracyReasoning || "Agent failed to output name reasoning.",
        addressAccuracyRating: addrMatch.addressAccuracyRating || "Error",
        addressAccuracyReasoning: addrMatch.addressAccuracyReasoning || "Agent failed to output address reasoning.",
        pinAccuracyInstruction: pinMatch.pinAccuracyInstruction || "Agent failed to output pin instruction."
      };
    });

    // MASTER PAYLOAD SENT TO FRONTEND
    const masterEvaluation = {
      queryAnalysis: {
        userIntent: intentJson.queryAnalysis?.userIntent || "N/A",
        isNavigational: intentJson.queryAnalysis?.isNavigational || false,
        navigationalReasoning: intentJson.queryAnalysis?.navigationalReasoning || "N/A",
        viewportTips: intentJson.queryAnalysis?.viewportTips || "No viewport discrepancies found." 
      },
      results: combinedResults
    };

    console.log("🚀 Synthesis complete. Sending Master Evaluation to frontend.");
    res.json({ evaluation: masterEvaluation });

  } catch (error) {
    console.error("❌ Pipeline Breakdown Critical Failure:", error);
    res.status(500).json({ error: "Evaluation engine pipeline failed to resolve sub-agent payloads. Check server logs." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 5-Agent Auto-Healing Pipeline Live at http://localhost:${PORT}`));