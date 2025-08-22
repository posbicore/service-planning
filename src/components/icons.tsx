import type { SVGProps } from 'react';

export function ServiceViewIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 12l3 3 3-3" />
      <path d="M12 3l3 3 3-3" />
      <path d="M12 21l3-3-3-3" />
      <path d="M21 12l-3-3 3-3" />
      <path d="M6 15v-6" />
      <path d="M18 9v6" />
      <path d="M9 6h6" />
      <path d="M9 18h6" />
    </svg>
  );
}
