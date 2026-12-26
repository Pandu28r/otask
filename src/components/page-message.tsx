import type { ReactNode } from 'react';

/** Illustration, title, text, and one way out. For empty, not found, and failed pages. */
export function PageMessage({ image, title, text, children }: { image: string; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 px-3 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG, nothing to optimize */}
      <img src={`/illustrations/${image}.svg`} alt="" width={200} height={140} />
      <h1 className="text-[22px] font-extrabold">{title}</h1>
      <p className="max-w-sm text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}
