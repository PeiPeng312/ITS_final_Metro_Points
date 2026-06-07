export default function FakeMetroMap({ route, offers, onSelect }) {
  const stations = route?.stations?.length ? route.stations : ['中山站', '台北車站', '西門站'];
  return (
    <section className="metro-map card">
      <div className="map-lines">
        <div className="line red"></div>
        <div className="line green"></div>
        <div className="line yellow"></div>
        {stations.slice(0, 4).map((station, index) => (
          <button
            key={station}
            className={`station-pin pin-${index + 1}`}
            onClick={() => onSelect?.(offers[index % offers.length])}
          >
            <span>{index + 1}</span>
            {station}
          </button>
        ))}
      </div>
    </section>
  );
}
