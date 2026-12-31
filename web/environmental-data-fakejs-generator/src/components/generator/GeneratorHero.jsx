/**
 * 生成页顶部说明区：徽标、主标题与描述文案。
 */
export function GeneratorHero({ badge, title, description }) {
  return (
    <section className="gen-hero">
      {badge && (
        <span className="gen-hero__badge">
          <span className="gen-hero__dot" />
          {badge}
        </span>
      )}
      {title && <h1>{title}</h1>}
      {description && <p>{description}</p>}
    </section>
  );
}
