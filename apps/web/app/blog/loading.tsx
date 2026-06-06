export default function BlogLoading() {
  return (
    <section className="blog-index" aria-label="Cargando blog">
      <div className="blog-index__inner">
        <div className="blog-skeleton blog-skeleton--header" />
        <div className="blog-index__grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="blog-skeleton-card" key={index}>
              <span />
              <strong />
              <p />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
