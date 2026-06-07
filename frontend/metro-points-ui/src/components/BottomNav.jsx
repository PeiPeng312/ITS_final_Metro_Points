const tabs = [
  { key: 'plan', label: '規劃', icon: '◇' },
  { key: 'map', label: '地圖', icon: '◎' },
  { key: 'offers', label: '優惠', icon: '▣' },
  { key: 'merchant', label: '商家', icon: '＋' }
];

export default function BottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={activeTab === tab.key ? 'active' : ''}
          onClick={() => onNavigate(tab.key)}
        >
          <span>{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
