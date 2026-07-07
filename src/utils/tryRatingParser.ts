// --- HELPER FUNCTIONS ---
const normalize = (str: string) => (str || '').toLowerCase().trim();

const findGlobalValue = (lines: string[], label: string) => {
  const idx = lines.findIndex((line) => normalize(line).startsWith(normalize(label)));
  return idx !== -1 && idx + 1 < lines.length ? lines[idx + 1] : '';
};

const getNextResultValue = (lines: string[], index: number) => {
  const nextLine = lines[index + 1];
  const isLabel = /^(address|category|type|status|distance to|lat, lng|result name|business\/poi|relevance)/i.test(normalize(nextLine));
  const isNumber = /^\d+\.$/.test(nextLine);
  return nextLine && !isLabel && !isNumber ? nextLine : '';
};

// --- MAIN ROUTER ---
export const parseTryRatingData = (rawText: string) => {
  if (!rawText) return null;
  // Aggressive split to handle Windows \r\n and Mac/Linux \n
  const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  const taskType = findGlobalValue(lines, 'Task Type');

  // Route the data to the correct specific parser
  if (normalize(taskType).includes('autocomplete')) {
    return parseAutocomplete(lines, taskType);
  } else {
    return parseSearch20(lines, taskType);
  }
};

// --- SEARCH 2.0 PARSER ---
const parseSearch20 = (lines: string[], taskType: string) => {
  const taskData: any = {
    taskFormat: lines[0] || '',
    taskType: taskType,
    requestId: findGlobalValue(lines, 'Request ID'),
    estimatedTime: findGlobalValue(lines, 'Estimated Rating Time'),
    query: findGlobalValue(lines, 'Query'),
    viewportAge: findGlobalValue(lines, 'Viewport Age'),
    locale: findGlobalValue(lines, 'Locale'),
    country: findGlobalValue(lines, 'Country'),
    userLatLng: findGlobalValue(lines, 'User Lat, Lng'),
    mapCenterLatLng: '',
    results: []
  };

  // Extract Viewport/Map Center
  const topLatLngIdx = lines.findIndex((line) => normalize(line) === 'lat, lng');
  if (topLatLngIdx !== -1) {
    const possibleViewport = lines.slice(topLatLngIdx + 1, topLatLngIdx + 5).find(l => l.includes(':'));
    if (possibleViewport) taskData.mapCenterLatLng = possibleViewport.split(':')[0].trim();
  }

  // Parse Results Loop
  let currentResult: any = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect new result (e.g., "1.", "2.")
    if (/^\d+\.$/.test(line)) {
      if (currentResult) taskData.results.push(currentResult);
      currentResult = {
        number: line,
        title: lines[i + 1] || 'Unknown',
        address: '',
        category: '',
        type: '',
        status: '',
        distanceToUser: '',
        distanceToViewport: '',
        pinLatLng: '',
      };
      continue;
    }

    if (!currentResult) continue;

    // THE BUG FIX: Make sure the word before 'address' wasn't 'type'!
    const prevLine = lines[i - 1];
    if (normalize(line) === 'address' && normalize(prevLine) !== 'type') {
      let addrLines = [];
      let j = i + 1;
      // Gather lines until we hit the next label or a new number
      while (j < lines.length && !/^(category|type|status|distance to|lat, lng|result name|business\/poi|relevance)/i.test(normalize(lines[j])) && !/^\d+\.$/.test(lines[j])) {
        addrLines.push(lines[j]);
        j++;
      }
      currentResult.address = addrLines.join(', ');
      // Fast-forward the loop so it doesn't re-check these address lines
      i = j - 1; 
      continue;
    }

    // Extract other data and explicitly continue
    if (normalize(line) === 'category') { currentResult.category = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'type') { currentResult.type = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'status') { currentResult.status = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'distance to user') { currentResult.distanceToUser = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'distance to viewport') { currentResult.distanceToViewport = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'lat, lng') { currentResult.pinLatLng = getNextResultValue(lines, i); continue; }
  }
  if (currentResult) taskData.results.push(currentResult);

  return taskData;
};

// --- AUTOCOMPLETE PARSER ---
const parseAutocomplete = (lines: string[], taskType: string) => {
  const taskData: any = {
    taskFormat: lines[0] || '',
    taskType: taskType,
    requestId: findGlobalValue(lines, 'Request ID'),
    estimatedTime: findGlobalValue(lines, 'Estimated Rating Time'),
    query: findGlobalValue(lines, 'Query'),
    viewportAge: findGlobalValue(lines, 'Viewport Age'),
    locale: findGlobalValue(lines, 'Locale'),
    country: findGlobalValue(lines, 'Country'),
    userLatLng: findGlobalValue(lines, 'User Lat, Lng'),
    topAutocompleteAddress: '',
    mapCenterLatLng: '',
    results: []
  };

  const inlineAddress = lines.find(l => /^Address\s/i.test(l));
  if (inlineAddress) {
    taskData.topAutocompleteAddress = inlineAddress.replace(/^Address\s+/i, '').trim();
  }

  const possibleViewport = lines.find(l => l.includes(':') && l.includes(','));
  if (possibleViewport) {
    taskData.mapCenterLatLng = possibleViewport.split(':')[0].trim();
  }

  // Parse Results Loop
  let currentResult: any = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (/^\d+\.$/.test(line)) {
      if (currentResult) taskData.results.push(currentResult);
      currentResult = {
        number: line,
        title: lines[i + 1] || 'Unknown',
        address: taskData.topAutocompleteAddress, 
        category: '',
        type: '',
        status: '',
        distanceToUser: '',
        distanceToViewport: '',
        pinLatLng: '',
      };

      const possibleSubtitle = lines[i + 2];
      if (possibleSubtitle && possibleSubtitle.includes('•')) {
        const parts = possibleSubtitle.split('•').map(p => p.trim());
        if (parts.length > 1) {
           currentResult.address = `${parts[1]}, ${taskData.topAutocompleteAddress}`; 
        }
      }
      continue;
    }

    if (!currentResult) continue;

    // Apply the same fix to Autocomplete just in case
    const prevLine = lines[i - 1];
    if (normalize(line) === 'address' && normalize(prevLine) !== 'type') {
      let addrLines = [];
      let j = i + 1;
      while (j < lines.length && !/^(category|type|status|distance to|lat, lng|result name|business\/poi|relevance)/i.test(normalize(lines[j])) && !/^\d+\.$/.test(lines[j])) {
        addrLines.push(lines[j]);
        j++;
      }
      if (addrLines.length > 0) {
        currentResult.address = addrLines.join(', ');
      }
      i = j - 1;
      continue;
    }

    if (normalize(line) === 'category') { currentResult.category = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'type') { currentResult.type = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'status') { currentResult.status = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'distance to user') { currentResult.distanceToUser = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'distance to viewport') { currentResult.distanceToViewport = getNextResultValue(lines, i); continue; }
    if (normalize(line) === 'lat, lng') { currentResult.pinLatLng = getNextResultValue(lines, i); continue; }
  }
  if (currentResult) taskData.results.push(currentResult);

  return taskData;
};