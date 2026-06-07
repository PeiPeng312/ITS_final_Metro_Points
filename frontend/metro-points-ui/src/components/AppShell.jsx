import BottomNav from './BottomNav';

export default function AppShell({ children, activeTab, onNavigate }) {
  return (
    <main className="app-shell">
      <section className="phone-frame">
        {children}
        <BottomNav activeTab={activeTab} onNavigate={onNavigate} />
      </section>
    </main>
  );
}
