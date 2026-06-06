export default function AdminBlogLoading() {
  return (
    <main className="blog-admin" aria-label="Cargando administrador">
      <div className="blog-admin__inner">
        <div className="blog-skeleton blog-skeleton--header" />
        <div className="blog-admin__layout">
          <div className="blog-skeleton-card" />
          <div className="blog-skeleton-card blog-skeleton-card--wide" />
        </div>
      </div>
    </main>
  );
}
