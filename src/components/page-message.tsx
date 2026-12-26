import type { ReactNode } from 'react';

/** Illustration, title, text, and one way out. For empty, not found, and failed pages. */
export function PageMessage({ image, title, text, heading: Heading = 'h1', children }: { image: string; title: string; text: ReactNode; /** Use h2 when the page already has its own h1. */ heading?: 'h1' | 'h2'; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 px-3 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG, nothing to optimize */}
      <img src={`/illustrations/${image}.svg`} alt="" loading="lazy" width={240} height={176} />
      <Heading className="text-[22px] font-extrabold">{title}</Heading>
      <p className="max-w-sm text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}
