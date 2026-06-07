import TdxMetroMap from '../components/TdxMetroMap';
import OfferCard from '../components/OfferCard';
import TopBar from '../components/TopBar';

export default function RouteOffersMapPage({ state, onSelectOffer }) {
  const offers = state.recommendations || [];
  return (
    <div className="screen map-screen">
      <TopBar title={`${state.route?.stations?.[0] || '中山站'}沿線優惠`} subtitle="步行 5 分鐘內・可使用捷運點" />
      <TdxMetroMap route={state.route} mapData={state.mapData} offers={offers} onSelect={onSelectOffer} />

      <section className="segmented-control">
        <button className="active">最近</button>
        <button>點數最省</button>
        <button>剩餘數量</button>
      </section>

      <section className="card-list">
        {offers.slice(0, 4).map((offer) => (
          <OfferCard key={offer.id} offer={offer} onSelect={onSelectOffer} compact />
        ))}
      </section>
    </div>
  );
}
