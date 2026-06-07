export default function StationSelect({ label, value, stations, onChange, accent }) {
  return (
    <label className="field-card">
      <span className="field-label" style={{ '--dot': accent }}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {stations.map((station) => (
          <option key={station.station_key || station.station_name} value={station.station_name}>
            {station.station_name}
          </option>
        ))}
      </select>
    </label>
  );
}
