import TopBar from '../components/TopBar';

export default function RedeemSuccessPage({ offer, onBack }) {
  const selected = offer;
  return (
    <div className="screen success-screen">
      <TopBar title="兌換成功" subtitle="請於時間內到店出示 QR Code" onBack={onBack} right="↗" />
      <section className="success-hero">
        <div className="check-circle">✓</div>
        <h2>兌換成功</h2>
        <p>請於 {selected.pickup_start} 前往 {selected.store_name} 領取</p>
      </section>

      <section className="qr-card card">
        <div className="qr-code" aria-label="QR Code">
          {Array.from({ length: 64 }).map((_, i) => <span key={i} className={(i * 7 + 3) % 5 === 0 ? 'on' : ''}></span>)}
        </div>
        <h3>{selected.store_name}・{selected.item_name}</h3>
        <p>{selected.station_name} 附近・距離約 {selected.distance_m}m</p>
      </section>

      <section className="receipt-card">
        <div><span>原始價格</span><b>NT${selected.original_price}</b></div>
        <div><span>點數折抵</span><b>-{selected.metro_points} 點</b></div>
        <div><span>實付金額</span><b>NT${selected.discount_price}</b></div>
        <div><span>剩餘點數</span><b>1,230 點</b></div>
      </section>

      <button className="primary-button floating-button" onClick={onBack}>回到推薦列表</button>
    </div>
  );
}
