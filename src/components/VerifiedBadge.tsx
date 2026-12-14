import React from 'react';

interface VerifiedBadgeProps {
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASS: Record<'xs' | 'sm' | 'md', string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
};

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  size = 'sm',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none ${SIZE_CLASS[size]} ${className}`}
      title="Verified Account"
      aria-label="Verified account"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_1px_1px_rgba(24,119,242,0.22)]"
        aria-hidden="true"
      >
        <path
          d="M12 2L14.47 4.02L17.64 3.69L18.78 6.66L21.66 7.98L21.15 11.12L23 13.66L20.89 16.05L21.11 19.23L18.1 20.26L16.68 23.09L13.56 22.46L11 24L8.55 21.8L5.38 22.13L4.24 19.16L1.36 17.84L1.87 14.7L0.02 12.16L2.13 9.77L1.91 6.59L4.92 5.56L6.34 2.73L9.46 3.36L12 2Z"
          fill="#1877F2"
        />
        <path
          d="M9.8 16.4L6.5 13.1L7.9 11.7L9.8 13.6L15.6 7.8L17 9.2L9.8 16.4Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
};
