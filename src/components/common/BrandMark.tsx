interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4L28 24H4L16 4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 12C13 15.5 11.5 19.5 12 24H20C20.5 19.5 19 15.5 16 12Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path d="M9 27H23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
