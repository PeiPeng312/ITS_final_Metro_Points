import StationSelect from '../components/StationSelect';
import TopBar from '../components/TopBar';
import RouteSummary from '../components/RouteSummary';

export default function RoutePlannerPage({ state, setState, stations, onSearch }) {
  return (
    <div className="screen route-planner">
      <TopBar title="規劃乘車與減廢路線" subtitle="先選擇本次搭乘的起點與目的地" />

      <section className="hero-card">
        <div>
          <span className="pill">MRT Points</span>
          <h2>順路買什麼？</h2>
          <p>輸入起點與目的地後，下一步再設定預算、步行距離與點數條件。</p>
        </div>

        <div className="hero-badge">
          減廢
          <br />
          生活圈
        </div>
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
          label="終點站"
          value={state.endStation}
          stations={stations}
          accent="#cb3d3d"
          onChange={(value) => setState((prev) => ({ ...prev, endStation: value }))}
        />

        <button className="primary-button" onClick={onSearch}>
          下一步：設定優惠條件
        </button>
      </section>

      <RouteSummary route={state.route} points={state.userPoints} />
    </div>
  );
}