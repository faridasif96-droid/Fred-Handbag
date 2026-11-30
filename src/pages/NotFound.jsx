import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found — FRED HANDBAG';
  }, []);
  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--header-h))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        padding: 24,
        textAlign: 'center',
      }}
    >
      <h1 data-reveal style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 48 }}>Page not found</h1>
      <p style={{ margin: 0, color: 'var(--grey)', fontSize: 18 }}>The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/collection" className="pill pill--orange">
        Shop the collection
      </Link>
    </div>
  );
}
