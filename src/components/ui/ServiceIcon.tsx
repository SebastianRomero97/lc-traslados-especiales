import type { ReactNode } from 'react';

const paths: Record<string, ReactNode> = {
  person: (
    <>
      <circle cx="12" cy="9" r="3.2" />
      <path d="M5.5 19.5c.9-3.3 3.4-5.2 6.5-5.2s5.6 1.9 6.5 5.2" />
      <path d="M6.2 6.8a7.5 7.5 0 0 1 11.6 0" />
    </>
  ),
  van: (
    <>
      <rect x="3" y="6" width="18" height="11" rx="2" />
      <path d="M3 11h18M8 6v5M13 6v5" />
      <circle cx="7.5" cy="17.5" r="1.6" />
      <circle cx="16.5" cy="17.5" r="1.6" />
    </>
  ),
  pin: (
    <>
      <path d="M5 19 19 5" />
      <path d="M14 5h5v5" />
      <circle cx="6.5" cy="17.5" r="2" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="17" r="2" />
      <circle cx="18" cy="7" r="2" />
      <path d="M7.6 15.8 10 13.5M12 11.5l1.5-1.4M15.5 8.5l1-1" />
    </>
  ),
};

export function ServiceIcon({ name }: { name: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.person}
    </svg>
  );
}
