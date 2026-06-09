export default function OfferCard({ offer, onSelect, compact = false }) {
  const discount = Number(offer.original_price || 0) - Number(offer.discount_price || 0);
  return (
    <article className={`offer-card ${compact ? 'compact' : ''}`} onClick={() => onSelect?.(offer)}>
      <div className="offer-image" data-category={offer.category}>
        <span>{offer.category === '飲料' ? '☕' : offer.category === '甜點' ? '🍰' : offer.category === '餐盒' ? '🍱' : '🥖'}</span>
      </div>
      <div className="offer-body">
        <div className="offer-title-row">
          <h3>{offer.store_name}</h3>
          <b>NT$ {offer.discount_price}</b>
        </div>
        <p>{offer.item_name}</p>
        <div className="meta-row">
          <span>{offer.station_name}</span>
          <span>步行 {offer.distance_m}m</span>
          <span>剩 {offer.remaining} 份</span>
        </div>
        <div className="discount-row">
          <span>折 {discount} 元</span>
          <span>-{offer.metro_points} pt</span>
          {offer.score != null && <span>推薦 {offer.score}</span>}
        </div>
        {(offer.reasons?.length ?? 0) > 0 && (
          <div className="reason-list">
            {offer.reasons.slice(0, 3).map((reason) => (
              <span key={reason}>{reason}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
