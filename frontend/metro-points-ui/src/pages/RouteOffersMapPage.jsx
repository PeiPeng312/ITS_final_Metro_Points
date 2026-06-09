import { useMemo, useState } from 'react';
import TdxMetroMap from '../components/TdxMetroMap';
import OfferCard from '../components/OfferCard';
import TopBar from '../components/TopBar';

const SORT_OPTIONS = [
  { key: 'distance', label: '最近' },
  { key: 'points',   label: '點數最省' },
  { key: 'remaining', label: '剩餘數量' },
];

function sortOffers(offers, sortBy) {
  const arr = [...offers];
  if (sortBy === 'distance')  return arr.sort((a, b) => (a.distance_m  ?? 999)  - (b.distance_m  ?? 999));
  if (sortBy === 'points')    return arr.sort((a, b) => (a.metro_points ?? 999)  - (b.metro_points ?? 999));
  if (sortBy === 'remaining') return arr.sort((a, b) => (a.remaining    ?? 0)    - (b.remaining    ?? 0));
  return arr;
}

export default function RouteOffersMapPage({ state, onSelectOffer }) {
  const [sortBy, setSortBy] = useState('distance');
  const offers = state.recommendations || [];
  const sortedOffers = useMemo(() => sortOffers(offers, sortBy), [offers, sortBy]);

  return (
    <div className="screen map-screen">
      <TopBar
        title={`${state.route?.stations?.[0] || '起點'}沿線優惠`}
        subtitle="步行距離內・可使用捷運點"
      />
      <TdxMetroMap route={state.route} mapData={state.mapData} offers={offers} onSelect={onSelectOffer} />

      <section className="segmented-control">
        {SORT_OPTIONS.map(({ key, label }) => (
          <button
            key={key}
            className={sortBy === key ? 'active' : ''}
            onClick={() => setSortBy(key)}
          >
            {label}
          </button>
        ))}
      </section>

      <section className="card-list">
        {sortedOffers.slice(0, 4).map((offer) => (
          <OfferCard key={offer.id} offer={offer} onSelect={onSelectOffer} compact />
        ))}
      </section>
    </div>
  );
}
