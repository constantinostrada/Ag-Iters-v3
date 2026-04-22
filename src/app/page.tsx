import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Home',
};

export default function HomePage(): JSX.Element {
  const endpoints = [
    { method: 'GET',  path: '/api/posts',                   description: 'List all published posts' },
    { method: 'POST', path: '/api/posts',                   description: 'Create a new post (draft)' },
    { method: 'GET',  path: '/api/posts/:slug',             description: 'Get a post by slug' },
    { method: 'POST', path: '/api/posts/:slug/publish',     description: 'Publish a draft post' },
    { method: 'POST', path: '/api/users',                   description: 'Create a new user' },
    { method: 'GET',  path: '/api/users/:id',               description: 'Get a user by ID' },
  ] as const;

  return (
    <main style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: '3rem 1.5rem' }}>
      {/* Hero */}
      <section style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          🌾 Ag-Iters-V3
        </h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '1.1rem' }}>
          Production-ready Next.js + TypeScript · Clean Architecture
        </p>
      </section>

      {/* Architecture badge */}
      <section
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          padding: '1.5rem 2rem',
          marginBottom: '2.5rem',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>
          🏛️ Clean Architecture Layers
        </h2>
        <div style={{ display: 'grid', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
          {[
            { layer: 'domain/',         desc: 'Entities · Value Objects · Repository Interfaces · Domain Services' },
            { layer: 'application/',    desc: 'Use Cases · DTOs · Mappers · Port Interfaces' },
            { layer: 'infrastructure/', desc: 'Repositories · ID Generator · Composition Root' },
            { layer: 'interfaces/',     desc: 'HTTP Helpers · Next.js Route Handlers' },
          ].map(({ layer, desc }) => (
            <div key={layer} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--color-primary)', minWidth: '180px' }}>src/{layer}</span>
              <span style={{ color: 'var(--color-muted)' }}>{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* API reference */}
      <section
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          padding: '1.5rem 2rem',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>
          🔌 REST API Endpoints
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--color-muted)' }}>Method</th>
              <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--color-muted)' }}>Path</th>
              <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--color-muted)' }}>Description</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((ep) => (
              <tr key={ep.path + ep.method} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.5rem 0.75rem' }}>
                  <code
                    style={{
                      color: ep.method === 'GET' ? '#34d399' : '#fb923c',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {ep.method}
                  </code>
                </td>
                <td style={{ padding: '0.5rem 0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>
                  {ep.path}
                </td>
                <td style={{ padding: '0.5rem 0.75rem', color: 'var(--color-muted)' }}>
                  {ep.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
