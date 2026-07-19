import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell state-page not-found-page">
      <p className="state-code" aria-hidden="true">404</p>
      <p className="eyebrow">Page not found</p>
      <h1 tabIndex={-1} data-route-heading>This path is not part of LifeLens.</h1>
      <p>
        The address may be incorrect, or the content may not have passed its release checks. Only
        completed routes are available—unfinished placeholders are not exposed.
      </p>
      <Link className="button button-primary" href="/">Return to learning map</Link>
    </div>
  );
}
