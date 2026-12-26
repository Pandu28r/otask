/**
 * Full-page loader. Use it as app/loading.tsx: it shows while the signed-in layout
 * checks the session, when we do not know yet which page will appear.
 * Pages with a known shape keep their own loading.tsx with a skeleton.
 *
 * Styles: "Logo loader" in motion.css. Never put it next to status colors.
 */
export function LogoLoader({ text = 'Membuka Otask…' }: { text?: string }) {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', background: 'var(--background)' }}>
      <div role="status" className="logo-loader">
        <svg aria-hidden="true" width="88" height="88" viewBox="0 0 64 64" fill="none" strokeWidth="10">
          <rect width="64" height="64" rx="14" fill="var(--ink)" />
          <path d="M19.36 21.39A16.5 16.5 0 0 1 44.64 21.39" stroke="var(--status-todo)" />
          <path d="M47.50 26.36A16.5 16.5 0 0 1 34.87 48.25" stroke="var(--status-in-progress)" />
          <path d="M29.13 48.25A16.5 16.5 0 0 1 16.50 26.36" stroke="var(--status-done)" />
        </svg>
        <span style={{ fontSize: 16, color: 'var(--ink-muted)' }}>{text}</span>
      </div>
    </div>
  );
}
