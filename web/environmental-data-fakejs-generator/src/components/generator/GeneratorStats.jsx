/**
 * 统计指标卡片组与单项卡片。
 */
export function StatGrid({ children, className = '' }) {
  return (
    <section className={`gen-stats${className ? ` ${className}` : ''}`}>
      {children}
    </section>
  );
}

export function StatCard({ label, value, unit, sub, tone = 'default' }) {
  const toneClass = tone === 'danger' || tone === 'warn' ? ` gen-stat--${tone}` : '';
  const displayValue = typeof value === 'number' ? value.toLocaleString() : value;

  return (
    <div className={`gen-stat${toneClass}`}>
      <span className="gen-stat__label">{label}</span>
      <strong className="gen-stat__value">
        {displayValue}
        {unit && <em>{unit}</em>}
      </strong>
      {sub && <span className="gen-stat__sub">{sub}</span>}
    </div>
  );
}
