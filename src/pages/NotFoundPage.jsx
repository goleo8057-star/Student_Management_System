export default function NotFoundPage() {
  return <main className="not-found-page">
    <section className="not-found-card">
      <div className="not-found-code">404</div>
      <span className="section-kicker">PAGE NOT FOUND</span>
      <h1>This page has left campus.</h1>
      <p>The page you requested does not exist or may have moved. Use one of the options below to continue.</p>
      <div className="not-found-actions">
        <button className="btn btn-primary" onClick={() => { window.history.pushState({}, '', '/'); window.location.reload() }}>Return to homepage</button>
        <button className="btn btn-light" onClick={() => window.history.length > 1 ? window.history.back() : (window.location.href = '/')}>Go back</button>
      </div>
    </section>
  </main>
}
