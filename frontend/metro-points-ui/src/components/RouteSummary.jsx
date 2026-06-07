export default function RouteSummary({ route, points, carbon = '2.4 kg CO2' }) {
  const stations = route?.stations || [];
  return (
    <section className="route-summary card dark-card">
      <div>
        <span className="eyebrow">順路推薦路線</span>
        <h2>{stations[0] || '起點'} → {stations[stations.length - 1] || '目的地'}</h2>
      </div>
      <div className="route-chips">
        <span>{route?.line_name || '多線轉乘'}</span>
        <span>{route?.transfer_required ? '需轉乘' : '免轉乘'}</span>
      </div>
      <p>{stations.join(' › ') || '輸入起訖站後顯示沿線站點'}</p>
      <footer>
        <strong>{carbon}</strong>
        <span>目前可用 {points} 點</span>
      </footer>
    </section>
  );
}
