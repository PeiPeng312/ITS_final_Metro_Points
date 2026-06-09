import OfferCard from '../components/OfferCard';
import RouteSummary from '../components/RouteSummary';
import TopBar from '../components/TopBar';

export default function RecommendationsPage({ state, onSelectOffer }) {
  const offers = state.recommendations || [];
  return (
    <div className="screen recommendations-screen">
      <TopBar title="沿線推薦優惠" subtitle="系統已依照你的路線與條件排序" />
      <RouteSummary route={state.route} points={state.userPoints} carbon="約省 NT$ 85" />

      <section className="notice-card">
        <b>目前最佳選擇</b>
        <p>{state.recommendationMessage || '建議優先選擇靠近目的站、剩餘數量較少且領取時間符合的商品。'}</p>
      </section>

      <section className="card-list roomy">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} onSelect={onSelectOffer} />
        ))}
      </section>
    </div>
  );
}
