export default function Loading() {
  return (
    <div className="page-shell state-page" role="status" aria-live="polite" aria-busy="true">
      <p className="eyebrow">LifeLens</p>
      <h1 tabIndex={-1} data-route-heading>Loading this page…</h1>
      <p>The requested LifeLens foundation content is being prepared.</p>
      <div className="loading-line" aria-hidden="true"><span /></div>
    </div>
  );
}
