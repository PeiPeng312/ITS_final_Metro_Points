import { useState } from 'react';
import TopBar from '../components/TopBar';
import { createMerchantOffer } from '../api/metroApi';

const emptyForm = {
  store_name: '站前烘焙坊',
  station_name: '中山站',
  item_name: '晚間手作麵包袋',
  category: '麵包',
  original_price: 120,
  discount_price: 63,
  metro_points: 50,
  pickup_start: '18:30',
  pickup_end: '21:30',
  remaining: 8,
  distance_m: 180,
  expire_level: 4
};

export default function MerchantOfferPage({ stations }) {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState('');

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    const payload = {
      ...form,
      original_price: Number(form.original_price),
      discount_price: Number(form.discount_price),
      metro_points: Number(form.metro_points),
      remaining: Number(form.remaining),
      distance_m: Number(form.distance_m),
      expire_level: Number(form.expire_level)
    };
    const res = await createMerchantOffer(payload);
    setStatus(res.localOnly ? '後端未連線，已先存到前端 localStorage' : '已成功上架到後端');
  };

  return (
    <div className="screen merchant-screen">
      <TopBar title="商家即時上架" subtitle="將即期商品轉成沿線推薦優惠" right="店" />
      <section className="card form-card">
        <label>店家名稱<input value={form.store_name} onChange={(e) => update('store_name', e.target.value)} /></label>
        <label>商品名稱<input value={form.item_name} onChange={(e) => update('item_name', e.target.value)} /></label>
        <label>鄰近捷運站
          <select value={form.station_name} onChange={(e) => update('station_name', e.target.value)}>
            {stations.map((station) => <option key={station.station_name}>{station.station_name}</option>)}
          </select>
        </label>
        <div className="two-col">
          <label>原價<input type="number" value={form.original_price} onChange={(e) => update('original_price', e.target.value)} /></label>
          <label>優惠價<input type="number" value={form.discount_price} onChange={(e) => update('discount_price', e.target.value)} /></label>
        </div>
        <div className="two-col">
          <label>折抵點數<input type="number" value={form.metro_points} onChange={(e) => update('metro_points', e.target.value)} /></label>
          <label>剩餘數量<input type="number" value={form.remaining} onChange={(e) => update('remaining', e.target.value)} /></label>
        </div>
        <div className="two-col">
          <label>開始領取<input value={form.pickup_start} onChange={(e) => update('pickup_start', e.target.value)} /></label>
          <label>結束領取<input value={form.pickup_end} onChange={(e) => update('pickup_end', e.target.value)} /></label>
        </div>
        <button className="primary-button" onClick={submit}>發布優惠</button>
        {status && <p className="status-text">{status}</p>}
      </section>
    </div>
  );
}
