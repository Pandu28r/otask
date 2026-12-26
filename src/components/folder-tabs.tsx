/**
 * Tabs on one folder: task status on phones, Masuk and Daftar.
 * Only the open tab has the folder shape (the ear). It slides in 180 ms with plain CSS:
 * the styles are under "Several tabs on one folder" in folder.css.
 *
 * Masuk and Daftar are two routes, so render this in app/(auth)/layout.tsx.
 * A layout stays mounted while its pages change; inside the pages the ear would jump.
 */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

type Tab = {
  id: string;
  name: string;
  /** Width in cqw (percent of the row) or px. All tabs use the same unit. */
  width: number;
  count?: number;
  /** Color of the small square on a closed status tab. */
  mark?: string;
  /** Set for tabs that are routes. */
  href?: string;
};

type Props = {
  label: string;
  tabs: Tab[];
  open: string;
  unit: 'cqw' | 'px';
  color: string;
  textColor?: string;
  onPick?: (id: string) => void;
  children: ReactNode;
  bodyStyle?: CSSProperties;
};

export function FolderTabs({ label, tabs, open, unit, color, textColor = 'var(--ink)', onPick, children, bodyStyle }: Props) {
  const at = Math.max(0, tabs.findIndex((t) => t.id === open));
  const x = tabs.slice(0, at).reduce((sum, t) => sum + t.width, 0);
  // The body corner under the first or last tab is square, so ear and body join.
  const left = at === 0 ? '0px' : '12px';
  const right = unit === 'cqw' && at === tabs.length - 1 ? '0px' : '12px';
  const words = (t: Tab) => (
    <>
      <span>{t.name}</span>
      {t.count !== undefined && <span style={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{t.count}</span>}
    </>
  );

  return (
    <div>
      <div role="group" aria-label={label} className="folder-tabs">
        {tabs.map((t) => {
          const style = { width: `${t.width}${unit}` };
          const inside = (
            <>
              {t.mark && <i data-mark="" style={{ flex: 'none', width: 12, height: 12, borderRadius: 3, background: t.mark }} />}
              {words(t)}
            </>
          );
          return t.href ? (
            <Link key={t.id} href={t.href} aria-current={t.id === open ? 'page' : undefined} style={style}>{inside}</Link>
          ) : (
            <button key={t.id} type="button" data-tab={t.id} aria-pressed={t.id === open} onClick={() => onPick?.(t.id)} style={style}>{inside}</button>
          );
        })}
        {/* Screen readers use the real tabs above, not this copy. */}
        <div className="ear" aria-hidden="true" style={{ width: `${tabs[at].width}${unit}`, transform: `translateX(${x}${unit})`, background: color, color: textColor }}>
          <div className="ear-window">
            <div className="ear-labels" style={{ transform: `translateX(${-x}${unit})` }}>
              {tabs.map((t) => <span key={t.id} style={{ width: `${t.width}${unit}` }}>{words(t)}</span>)}
            </div>
          </div>
        </div>
      </div>
      <div className="ear-body" style={{ padding: 12, ...bodyStyle, borderRadius: `${left} ${right} 12px 12px`, background: color }}>{children}</div>
    </div>
  );
}
