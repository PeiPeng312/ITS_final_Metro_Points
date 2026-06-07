import TopBar from '../components/TopBar';

export default function ProductDetailPage({ state, offer, onRedeem, onBack }) {
  const selected = offer || state.recommendations?.[0];
  const discount = Number(selected.original_price || 0) - Number(selected.discount_price || 0);
  const realCost = Number(selected.discount_price || 0) + Number(state.extraFare || 0) - Number(discount || 0);

  return (
    <div className="screen detail-screen">
      <TopBar title={selected.store_name} subtitle={selected.station_name} onBack={onBack} right="♡" />
      <section className="detail-photo">
        <span>{selected.category === '飲料' ? '☕' : selected.category === '甜點' ? '🍰' : selected.category === '餐盒' ? '🍱' : '🥖'}</span>
      </section>

      <section className="detail-content card">
        <span className="pill warning">今日出清</span>
        <h2>{selected.item_name}</h2>
        <p>{selected.store_name}・距離 {selected.station_name} 約 {selected.distance_m}m・剩餘 {selected.remaining} 份</p>
        <div className="price-row">
          <span>原價 NT$ {selected.original_price}</span>
          <b>折抵後 NT$ {selected.discount_price}</b>
        </div>
        <div className="reason-list">
          {(selected.reasons || []).slice(0, 4).map((reason) => <span key={reason}>{reason}</span>)}
        </div>
      </section>

      <section className="bottom-sheet">
        <div className="cost-line"><span>商品優惠價</span><b>NT$ {selected.discount_price}</b></div>
        <div className="cost-line"><span>點數折抵 ({selected.metro_points} 點)</span><b>- NT$ {selected.metro_points}</b></div>
        <div className="cost-line"><span>捷運額外票價</span><b>+ NT$ {state.extraFare}</b></div>
        <div className="cost-total"><span>預估總成本</span><strong>NT$ {Math.max(0, realCost)}</strong></div>
        <div className="mini-metrics">
          <span>步行距離 {selected.distance_m}m</span>
          <span>領取 {selected.pickup_start}-{selected.pickup_end}</span>
        </div>
        <button className="primary-button" onClick={onRedeem}>確認兌換</button>
      </section>
    </div>
  );
}
