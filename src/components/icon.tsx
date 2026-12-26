import type { SVGProps } from 'react';

/** The Otask icon set: 24 px box, 2 px lines, round ends. Color follows the text next to it. */
const paths = {
  'add-member': <><circle cx="9.5" cy="8.5" r="3.5"/><path d="M3 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M18.5 7.5v6M15.5 10.5h6"/></>,
  alert: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V13M12 16.4v.1"/></>,
  back: <><path d="M14.5 5.5L8 12l6.5 6.5"/></>,
  calendar: <><rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/></>,
  check: <><path d="M4.5 12.5l5 5L19.5 7"/></>,
  'chevron-down': <><path d="M6 9.5l6 6 6-6"/></>,
  close: <><path d="M6 6l12 12M18 6L6 18"/></>,
  download: <><path d="M12 4.5V15M7.5 10.5L12 15l4.5-4.5M4.5 15.5v4h15v-4"/></>,
  edit: <><path d="M4.5 19.5l1-4.2L15.8 5a2.1 2.1 0 0 1 3 0l.2.2a2.1 2.1 0 0 1 0 3L8.7 18.5zM13.8 7l3.2 3.2"/></>,
  'eye-off': <><path d="M9.8 6c.7-.2 1.4-.3 2.2-.3 3.9 0 7.2 2.1 9.5 6.3-.8 1.5-1.8 2.7-2.9 3.7M6.2 7.7C4.8 8.7 3.5 10.2 2.5 12c2.3 4.2 5.6 6.3 9.5 6.3 1.6 0 3.1-.4 4.5-1.1M4.5 4.5l15 15"/></>,
  eye: <><path d="M2.5 12c2.3-4.2 5.6-6.3 9.5-6.3s7.2 2.1 9.5 6.3c-2.3 4.2-5.6 6.3-9.5 6.3S4.8 16.2 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></>,
  file: <><path d="M6 3.5h7.5l5 5v12H6zM13.5 3.5v5h5"/></>,
  folder: <><path d="M3.5 18.5V6a1.5 1.5 0 0 1 1.5-1.5h4.5l2 3H19A1.5 1.5 0 0 1 20.5 9v9.5A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5z"/></>,
  image: <><rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.5"/><path d="M4.5 17l4.5-4 3.5 3 3-2.5 4.2 3.7"/></>,
  info: <><circle cx="12" cy="12" r="8.5"/><path d="M12 11.5v5M12 7.7v.1"/></>,
  logout: <><path d="M10 4.5H5.5v15H10M14.5 8l4 4-4 4M18.5 12h-9"/></>,
  members: <><circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5.3a3.5 3.5 0 0 1 0 6.4M18.3 14.6c2 .8 3.2 2.7 3.2 5.4"/></>,
  more: <><path d="M12 5.5v.1M12 12v.1M12 18.5v.1" strokeWidth="3"/></>,
  paperclip: <><path d="M19 11.5l-7.2 7.2a4.6 4.6 0 0 1-6.5-6.5l7.6-7.6a3.1 3.1 0 0 1 4.4 4.4l-7.5 7.5a1.550 1.550 0 0 1-2.2-2.2l6.8-6.8"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  refresh: <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3l2.2 2.1M19.5 4v4.8h-4.8"/></>,
  'remove-member': <><circle cx="9.5" cy="8.5" r="3.5"/><path d="M3 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M15.5 10.5h6"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4l5.1 5.1"/></>,
  shield: <><path d="M12 3.5l7.5 3v5.2c0 4.3-3 7.5-7.5 8.8-4.5-1.3-7.5-4.5-7.5-8.8V6.5zM9 12l2.2 2.2L15.2 10"/></>,
  start: <><path d="M8 5.5v13L18.5 12z"/></>,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.5 11v5M13.5 11v5"/></>,
  undo: <><path d="M8.5 5l-4 4 4 4M4.5 9h9a5.5 5.5 0 0 1 0 11H9"/></>,
  upload: <><path d="M12 15V4.5M7.5 9L12 4.5 16.5 9M4.5 15.5v4h15v-4"/></>,
} as const;

export type IconName = keyof typeof paths;

/** Decorative by default. A button with only an icon needs its own aria-label. */
export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0" {...rest}>
      {paths[name]}
    </svg>
  );
}
