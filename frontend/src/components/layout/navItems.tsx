import type { ReactNode } from 'react';

export interface NavItem {
  to: string;
  /** Irish label shown in the navigation */
  label: string;
  /** English meaning, for screen readers and tooltips */
  english: string;
  /** Extra paths that should also mark this item active */
  alsoActiveOn?: string[];
  icon: ReactNode;
}

const iconProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const navItems: NavItem[] = [
  {
    to: '/topici',
    label: 'Topicí',
    english: 'Topics',
    alsoActiveOn: ['/'],
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    to: '/aiseanna',
    label: 'Aiseanna',
    english: 'Lessons',
    icon: (
      <svg {...iconProps}>
        <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
        <path d="M4 19V5" />
        <path d="M9 7h6" />
      </svg>
    ),
  },
  {
    to: '/teagmhail',
    label: 'Teagmháil',
    english: 'Contact',
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];
