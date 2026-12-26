import { useImperativeHandle, useLayoutEffect, useRef, type ChangeEvent, type ComponentProps } from 'react';

/**
 * On a slow connection people type before the page's JavaScript is ready. React does not notice that text:
 * the field looks filled in, but the form sees it as empty. This hands the text over as if it was typed now.
 * Returns the ref for the input.
 */
export function useEarlyText({ ref, value, onChange }: Pick<ComponentProps<'input'>, 'ref' | 'value' | 'onChange'>) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);

  useLayoutEffect(() => {
    const field = input.current!;
    const typed = field.value;
    if (value === undefined || typed === String(value)) return;
    // Right after the first paint, when the rest of the page is ready too
    const timer = setTimeout(() => {
      field.value = typed;
      onChange?.({ target: field, currentTarget: field } as ChangeEvent<HTMLInputElement>);
    });
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the moment React takes over matters
  }, []);

  return input;
}
