import TopBar from '../components/TopBar';

function SliderField({ label, value, min, max, unit, onChange }) {
  return (
    <label className="slider-card">
      <div>
        <span>{label}</span>
        <b>{unit === 'NT$' ? `${unit} ${value}` : `${value}${unit}`}</b>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />

      <footer>
        <span>{unit === 'NT$' ? `${unit}${min}` : `${min}${unit}`}</span>
        <span>{unit === 'NT$' ? `${unit}${max}+` : `${max}${unit}`}</span>
      </footer>
    </label>
  );
}

export default function FilterPrefsPage({ state, setState, onSearch, onBack }) {
  return (
    <div className="screen filter-screen">
      <TopBar
        title="設定可接受範圍"
        subtitle="系統會用你的限制判斷優惠是否真的划算"
        onBack={onBack}
      />

      <section className="card filter-card">
        <label className="time-field">
          <span>出發時間</span>
          <input
            type="time"
            value={state.departureTime}
            onChange={(e) =>
              setState((prev) => ({ ...prev, departureTime: e.target.value }))
            }
          />
        </label>

        <SliderField
          label="商品預算"
          min={50}
          max={200}
          value={state.budget}
          unit="NT$"
          onChange={(value) => setState((prev) => ({ ...prev, budget: value }))}
        />

        <SliderField
          label="額外票價"
          min={0}
          max={100}
          value={state.extraFare}
          unit="NT$"
          onChange={(value) => setState((prev) => ({ ...prev, extraFare: value }))}
        />

        <SliderField
          label="步行距離"
          min={100}
          max={1500}
          value={state.maxWalk}
          unit="公尺內"
          onChange={(value) => setState((prev) => ({ ...prev, maxWalk: value }))}
        />

        <SliderField
          label="可用捷運點"
          min={0}
          max={300}
          value={state.userPoints}
          unit="點"
          onChange={(value) => setState((prev) => ({ ...prev, userPoints: value }))}
        />
      </section>

      <section className="insight-card">
        <h3>目前篩選邏輯</h3>
        <p>會優先推薦「沿線站點、點數足夠、領取時間符合、步行距離短、剩餘數量少」的商品。</p>
      </section>

      <button className="primary-button floating-button" onClick={onSearch}>
        套用條件並查看優惠
      </button>
    </div>
  );
}