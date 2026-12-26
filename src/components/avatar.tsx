/** First letter on one of four dark colors. Decorative: the name always stands next to it. */
export function Avatar({ name, size = 26 }: { name: string; size?: number }) {
  const letter = (name.trim()[0] ?? '?').toUpperCase();
  const color = ((letter.codePointAt(0)! + 3) % 4) + 1; // A, B, C, D take colors 1 to 4
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, fontSize: Math.round(size * 0.43), background: `var(--avatar-${color})` }}>
      {letter}
    </span>
  );
}
