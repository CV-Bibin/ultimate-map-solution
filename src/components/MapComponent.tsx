import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Rectangle, LayersControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// 1. GENERATOR: TryRating-style Result Pin (Colored circle with white text number)
const createResultPin = (color: string, number: number | string) => {
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); width: max-content; pointer-events: none;">
        <div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.4); pointer-events: auto; border: 2px solid white;">
          ${number}
        </div>
      </div>
    `,
    iconSize: [0, 0],    
    iconAnchor: [0, 0]  
  });
};

// 2. GENERATOR: TryRating-style User Pin (Blue circle with profile icon and text container)
const createUserPin = () => {
  const userSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: white;"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, 0); width: max-content;">
        <div style="background-color: #007bff; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.4); border: 2px solid white;">
          ${userSvg}
        </div>
        <div style="margin-top: 4px; background-color: white; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 700; color: #333; box-shadow: 0 1px 2px rgba(0,0,0,0.3);">
          User
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 14]
  });
};

// 3. GENERATOR: TryRating-style Viewport Center (Smartphone wireframe graphic)
const createPhonePin = () => {
  const phoneSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`;
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <div style="display: flex; align-items: center; justify-content: center; transform: translate(-50%, -50%);">
        ${phoneSvg}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
};

// 4. GENERATOR: Real-World Ola Maps Ground Truth Pin (Distinct Dark Green Rounded Square with Inner Point)
const createOlaPin = () => {
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); pointer-events: none;">
        <div style="background-color: #064e3b; width: 20px; height: 20px; border-radius: 4px; border: 2px solid #34d399; box-shadow: 0 2px 4px rgba(0,0,0,0.5); pointer-events: auto; display: flex; align-items: center; justify-content: center;">
           <div style="background-color: white; width: 6px; height: 6px; border-radius: 50%;"></div>
        </div>
      </div>
    `,
    iconSize: [0, 0],    
    iconAnchor: [0, 0]  
  });
};

// --- HELPER COMPONENT TO MOVE CAMERA ---
const MapController = ({ focusTarget, focusTrigger, userCenter, vpCenterParsed, bounds, results }: any) => {
  const map = useMap();
  
  useEffect(() => {
    if (!focusTarget) return;

    try {
      if (focusTarget === 'user' && userCenter) {
        map.flyTo(userCenter, 14, { duration: 1 });
      } else if (focusTarget === 'viewport' && vpCenterParsed) {
        if (bounds) map.fitBounds(bounds, { padding: [20, 20], maxZoom: 14 });
        else map.flyTo(vpCenterParsed, 14);
      } else if (focusTarget === 'all') {
        const group = new L.LatLngBounds([]);
        if (userCenter) group.extend(userCenter);
        if (bounds) group.extend(bounds);
        else if (vpCenterParsed) group.extend(vpCenterParsed);
        
        results.forEach((res: any) => {
          if (!res.pinLatLng) return;
          const pts = res.pinLatLng.split(',');
          if (pts.length >= 2) group.extend([parseFloat(pts[0]), parseFloat(pts[1])]);
        });
        
        if (group.isValid()) map.fitBounds(group, { padding: [40, 40] });
      }
    } catch (e) {
      console.error("Map bounds error", e);
    }
  }, [focusTarget, focusTrigger, userCenter, vpCenterParsed, bounds, results, map]);

  return null;
};

interface MapProps {
  userLatLng: string;
  results: any[];
  resultColors: string[];
  viewportCenter: string;
  vpWidthOffset: number;
  vpHeightOffset: number;
  mapFocusTarget: 'viewport' | 'user' | 'all' | null;
  mapFocusTrigger: number;
  olaResults?: any[]; // Added olaResults data model array
}

const MapComponent: React.FC<MapProps> = ({ 
  userLatLng, 
  results, 
  resultColors, 
  viewportCenter, 
  vpWidthOffset, 
  vpHeightOffset, 
  mapFocusTarget, 
  mapFocusTrigger,
  olaResults 
}) => {
  
  const parseCoords = (coordString: string): [number, number] | null => {
    if (!coordString) return null;
    const parts = coordString.split(',');
    if (parts.length >= 2 && !isNaN(parseFloat(parts[0])) && !isNaN(parseFloat(parts[1]))) {
      return [parseFloat(parts[0]), parseFloat(parts[1])];
    }
    return null;
  };

  const userCenter = parseCoords(userLatLng);
  const vpCenterParsed = parseCoords(viewportCenter);
  const defaultCenter = userCenter || [20.5937, 78.9629];

  const bounds = vpCenterParsed ? [
    [vpCenterParsed[0] - vpHeightOffset, vpCenterParsed[1] - vpWidthOffset], 
    [vpCenterParsed[0] + vpHeightOffset, vpCenterParsed[1] + vpWidthOffset]  
  ] as L.LatLngBoundsExpression : null;

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <MapContainer 
        key={(viewportCenter || '') + userLatLng}
        center={vpCenterParsed || defaultCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <MapController 
          focusTarget={mapFocusTarget} 
          focusTrigger={mapFocusTrigger}
          userCenter={userCenter} 
          vpCenterParsed={vpCenterParsed} 
          bounds={bounds} 
          results={results} 
        />

        <LayersControl position="topright">
          {/* DEFAULT CHECKED: Standard Vector Map */}
          <LayersControl.BaseLayer checked name="Standard Map">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
          </LayersControl.BaseLayer>

          {/* SATELLITE MAP */}
          <LayersControl.BaseLayer name="Satellite Map">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; Esri &mdash; Source: Esri'
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        {viewportCenter && bounds && (
          <Rectangle bounds={bounds} pathOptions={{ color: '#a855f7', weight: 2, fillOpacity: 0.2 }} />
        )}

        {viewportCenter && vpCenterParsed && (
          <Marker position={vpCenterParsed} icon={createPhonePin()} />
        )}
        
        {userCenter && (
          <Marker position={userCenter} icon={createUserPin()}>
            <Popup>
              <div className="text-center">
                <div className="font-bold text-sm text-stone-800 border-b pb-1 mb-1">User Coordinates</div>
                <div className="font-mono text-xs text-stone-600">{userLatLng}</div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Dynamic POI Scraped Result Pins (TryRating Core Loop) */}
        {results && results.map((res, index) => {
          const pinCoords = parseCoords(res.pinLatLng);
          if (pinCoords) {
            return (
              <Marker key={index} position={pinCoords} icon={createResultPin(resultColors[index % resultColors.length], res.number.replace('.', ''))}>
                <Popup className="result-popup">
                  <div className="text-center font-bold text-[13px] text-stone-800 whitespace-pre-wrap leading-tight px-1 py-0.5">
                    {res.title}
                  </div>
                </Popup>
              </Marker>
            );
          }
          return null;
        })}

        {/* REAL WORLD GROUND TRUTH PINS (Ola Maps Integration Overlay) */}
        {olaResults && olaResults.map((olaPlace, index) => {
          // Robust fallback architecture across dynamic variant structural schemas
          const lat = olaPlace.geometry?.location?.lat || olaPlace.lat;
          const lng = olaPlace.geometry?.location?.lng || olaPlace.lng;
          const name = olaPlace.name || olaPlace.description || 'Unknown Place';
          const address = olaPlace.formatted_address || olaPlace.address || '';

          if (lat && lng) {
            return (
              <Marker key={`ola-${index}`} position={[parseFloat(lat), parseFloat(lng)]} icon={createOlaPin()}>
                <Popup className="ola-popup">
                  <div className="text-center min-w-[150px]">
                    <div className="font-black text-[11px] tracking-wider text-[#064e3b] bg-[#ecfdf5] border-b border-[#34d399] py-1 mb-2 uppercase rounded-t">
                      📍 Real World Truth
                    </div>
                    <div className="font-bold text-sm text-stone-900 leading-tight mb-1">{name}</div>
                    <div className="text-xs text-stone-500">{address}</div>
                  </div>
                </Popup>
              </Marker>
            );
          }
          return null;
        })}
      </MapContainer>
    </div>
  );
};

export default MapComponent;