import StationSelect from '../components/StationSelect';
import TopBar from '../components/TopBar';
import RouteSummary from '../components/RouteSummary';

export default function RoutePlannerPage({ state, setState, stations, onSearch }) {
  return (
    <div className="screen route-planner">
      <TopBar title="規劃乘車與減廢路線" subtitle="讓順路多一點省錢與減少浪費" />

      <section className="hero-card">
        <div>
          <span className="pill">MRT Points</span>
          <h2>今天順路領什麼？</h2>
          <p>輸入起點、目的地與可接受條件，系統會找出沿線可領取的減廢優惠。</p>
        </div>
        <div className="hero-badge">減廢<br />生活圈</div>
      </section>

      <section className="card planner-card">
        <StationSelect
          label="起點站"
          value={state.startStation}
          stations={stations}
          accent="#16826a"
          onChange={(value) => setState((prev) => ({ ...prev, startStation: value }))}
        />
        <StationSelect
          label="中途建議停靠站（可選）"
          value={state.stopStation}
          stations={stations}
          accent="#b78335"
          onChange={(value) => setState((prev) => ({ ...prev, stopStation: value }))}
        />
        <StationSelect
          label="終點站"
          value={state.endStation}
          stations={stations}
          accent="#cb3d3d"
          onChange={(value) => setState((prev) => ({ ...prev, endStation: value }))}
        />

        <div className="two-col">
          <label>
            預計出發時間
            <input
              type="time"
              value={state.departureTime}
              onChange={(e) => setState((prev) => ({ ...prev, departureTime: e.target.value }))}
            />
          </label>
          <label>
            接受繞路時間
            <select
              value={state.extraTime}
              onChange={(e) => setState((prev) => ({ ...prev, extraTime: Number(e.target.value) }))}
            >
              <option value={5}>5 分鐘</option>
              <option value={10}>10 分鐘</option>
              <option value={15}>15 分鐘</option>
            </select>
          </label>
          <label>
            步行距離上限
            <select
              value={state.maxWalk}
              onChange={(e) => setState((prev) => ({ ...prev, maxWalk: Number(e.target.value) }))}
            >
              <option value={200}>200m</option>
              <option value={500}>500m</option>
              <option value={800}>800m</option>
            </select>
          </label>
        </div>

        <button className="primary-button" onClick={onSearch}>開始搜尋符合條件的優惠</button>
      </section>

      <RouteSummary route={state.route} points={state.userPoints} />
    </div>
  );
}
