export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none" strokeWidth="10" className="shrink-0">
      <rect width="64" height="64" rx="14" fill="var(--ink)" />
      <path d="M19.36 21.39A16.5 16.5 0 0 1 44.64 21.39" stroke="var(--status-todo)" />
      <path d="M47.50 26.36A16.5 16.5 0 0 1 34.87 48.25" stroke="var(--status-in-progress)" />
      <path d="M29.13 48.25A16.5 16.5 0 0 1 16.50 26.36" stroke="var(--status-done)" />
    </svg>
  );
}
