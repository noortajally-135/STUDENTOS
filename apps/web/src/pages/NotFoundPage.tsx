import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="panel">
      <h1>Page not found</h1>
      <p className="muted">That route does not exist in this scaffold.</p>
      <Link className="btn btn-primary" to="/">
        Back home
      </Link>
    </section>
  );
}
