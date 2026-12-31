/**
 * 生成页通用内容面板与双栏工作区。
 */
export function GeneratorWorkspace({ children, className = '' }) {
  return (
    <section className={`gen-workspace${className ? ` ${className}` : ''}`}>
      {children}
    </section>
  );
}

export function GeneratorPanel({
  title,
  description,
  extra,
  className = '',
  children,
}) {
  return (
    <div className={`gen-panel${className ? ` ${className}` : ''}`}>
      <div className="gen-panel__head">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {extra}
      </div>
      {children}
    </div>
  );
}
