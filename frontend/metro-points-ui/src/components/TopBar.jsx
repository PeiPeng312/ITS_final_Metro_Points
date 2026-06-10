export default function TopBar({ title, subtitle, right, onBack }) {
  return (
    <header className="top-bar">
      {onBack ? (
        <button className="icon-button" onClick={onBack} aria-label="返回">
          ‹
        </button>
      ) : (
        <div className="icon-button placeholder" aria-hidden="true" />
      )}

      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="top-action">{right || '⌕'}</div>
    </header>
  );
}