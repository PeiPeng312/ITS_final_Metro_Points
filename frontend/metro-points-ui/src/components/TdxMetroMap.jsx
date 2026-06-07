function normalizeStationName(name = '') {
  return String(name).replace(/捷運/g, '').replace(/站$/g, '').trim();
}

function getLineColor(lineId = '') {
  const id = String(lineId || '').toUpperCase();
  if (id.startsWith('R')) return '#e23a51';
  if (id.startsWith('G')) return '#18a058';
  if (id.startsWith('BL')) return '#1377b9';
  if (id.startsWith('BR')) return '#b77a28';
  if (id.startsWith('O')) return '#f28c28';
  if (id.startsWith('Y')) return '#f2b629';
  return '#0f7a62';
}

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function pickStationCoords(station) {
  const lat = toNumber(station?.lat ?? station?.PositionLat ?? station?.position_lat);
  const lon = toNumber(station?.lon ?? station?.PositionLon ?? station?.position_lon);
  return lat && lon ? { lat, lon } : null;
}

function buildFallbackStations(route) {
  const names = route?.stations?.length ? route.stations : ['中山站', '台北車站', '西門站', '市政府站'];
  return names.map((station_name, index) => ({
    station_name,
    station_key: normalizeStationName(station_name),
    x: 42 + index * Math.max(42, 252 / Math.max(names.length - 1, 1)),
    y: 118 + (index % 2 === 0 ? -20 : 20)
  }));
}

function projectStations(stations) {
  const withCoords = stations
    .map((station) => ({ ...station, coords: pickStationCoords(station) }))
    .filter((station) => station.coords);

  if (withCoords.length < 2) return [];

  const lats = withCoords.map((station) => station.coords.lat);
  const lons = withCoords.map((station) => station.coords.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const latSpan = Math.max(maxLat - minLat, 0.002);
  const lonSpan = Math.max(maxLon - minLon, 0.002);
  const pad = 34;
  const width = 330;
  const height = 214;

  return withCoords.map((station) => ({
    ...station,
    station_key: station.station_key || normalizeStationName(station.station_name),
    x: pad + ((station.coords.lon - minLon) / lonSpan) * (width - pad * 2),
    y: pad + ((maxLat - station.coords.lat) / latSpan) * (height - pad * 2)
  }));
}

function makeOfferMarkers(offers, projectedStations) {
  const stationMap = new Map(
    projectedStations.map((station) => [normalizeStationName(station.station_name || station.station_key), station])
  );

  return (offers || []).slice(0, 6).map((offer, index) => {
    const station = stationMap.get(normalizeStationName(offer.station_name)) || projectedStations[index % projectedStations.length];
    const offsetX = index % 2 === 0 ? 16 : -18;
    const offsetY = index % 3 === 0 ? -18 : 18;
    return {
      ...offer,
      x: Math.min(310, Math.max(18, (station?.x || 160) + offsetX)),
      y: Math.min(196, Math.max(20, (station?.y || 105) + offsetY))
    };
  });
}

export default function TdxMetroMap({ route, mapData, offers, onSelect }) {
  const rawStations = mapData?.path_stations?.length ? mapData.path_stations : [];
  const projected = projectStations(rawStations);
  const stations = projected.length >= 2 ? projected : buildFallbackStations(route);
  const lineColor = getLineColor(route?.line_id);
  const polylinePoints = stations.map((station) => `${station.x},${station.y}`).join(' ');
  const markers = makeOfferMarkers(offers, stations);
  const isRealTdx = projected.length >= 2;

  return (
    <section className="tdx-map-card card">
      <div className="tdx-map-header">
        <div>
          <b>{route?.line_name || (route?.transfer_required ? '多線轉乘' : '捷運沿線')}</b>
          <span>{isRealTdx ? 'TDX 站點座標產生' : 'Demo 座標模式'}</span>
        </div>
        <em>{route?.transfer_required ? '需轉乘' : '順路推薦'}</em>
      </div>

      <svg className="tdx-metro-svg" viewBox="0 0 330 214" role="img" aria-label="TDX 捷運路線圖">
        <defs>
          <filter id="mapShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="7" stdDeviation="5" floodOpacity="0.14" />
          </filter>
        </defs>

        <path d="M15 192 C92 172 122 185 178 159 S279 121 316 42" className="map-bg-path green" />
        <path d="M30 55 C100 70 132 33 178 64 S252 128 308 99" className="map-bg-path orange" />
        <path d="M28 135 C85 106 128 117 188 91 S268 87 312 142" className="map-bg-path blue" />

        <polyline points={polylinePoints} className="tdx-route-line route-glow" stroke={lineColor} />
        <polyline points={polylinePoints} className="tdx-route-line" stroke={lineColor} />

        {stations.map((station, index) => (
          <g key={`${station.station_name}-${index}`} className="tdx-station-node" filter="url(#mapShadow)">
            <circle cx={station.x} cy={station.y} r={index === 0 || index === stations.length - 1 ? 8 : 6} />
            <text x={station.x} y={station.y - 13}>{station.station_name}</text>
          </g>
        ))}

        {markers.map((offer, index) => (
          <g
            key={offer.id || index}
            className="offer-map-marker"
            transform={`translate(${offer.x} ${offer.y})`}
            onClick={() => onSelect?.(offer)}
          >
            <circle r="11" />
            <text y="4">{offer.category === '飲料' ? '☕' : offer.category === '餐盒' ? '🍱' : '🥐'}</text>
          </g>
        ))}
      </svg>

      <div className="tdx-map-legend">
        <span><i style={{ background: lineColor }} />目前規劃路線</span>
        <span><i className="offer-dot" />假資料商家優惠</span>
      </div>
    </section>
  );
}
