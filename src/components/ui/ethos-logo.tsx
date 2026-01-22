'use client';

import { cn } from '@/lib/utils';

interface EthosLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function EthosLogo({ className, showText = true, size = 'md' }: EthosLogoProps) {
  const sizes = {
    sm: { icon: 'w-5 h-5', text: 'text-sm', gap: 'gap-1.5' },
    md: { icon: 'w-6 h-6', text: 'text-base', gap: 'gap-2' },
    lg: { icon: 'w-8 h-8', text: 'text-lg', gap: 'gap-2.5' },
  };

  return (
    <div className={cn('flex items-center', sizes[size].gap, className)}>
      {/* Ethos E Icon */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={sizes[size].icon}
      >
        <rect x="4" y="4" width="5" height="4" fill="currentColor" />
        <rect x="4" y="10" width="5" height="4" fill="currentColor" />
        <rect x="4" y="16" width="5" height="4" fill="currentColor" />
        <rect x="11" y="4" width="5" height="4" fill="currentColor" />
        <rect x="11" y="10" width="5" height="4" fill="currentColor" />
        <rect x="11" y="16" width="5" height="4" fill="currentColor" />
      </svg>

      {showText && (
        <span className={cn('font-semibold tracking-tight', sizes[size].text)}>
          Ethos
        </span>
      )}
    </div>
  );
}

export function EthosIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-6 h-6', className)}
    >
      <rect x="4" y="4" width="5" height="4" fill="currentColor" />
      <rect x="4" y="10" width="5" height="4" fill="currentColor" />
      <rect x="4" y="16" width="5" height="4" fill="currentColor" />
      <rect x="11" y="4" width="5" height="4" fill="currentColor" />
      <rect x="11" y="10" width="5" height="4" fill="currentColor" />
      <rect x="11" y="16" width="5" height="4" fill="currentColor" />
    </svg>
  );
}

// Score indicator icons
export function ReviewPositiveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-6 h-6', className)}>
      <rect width="128" height="128" rx="12" fill="currentColor" fillOpacity="0.1" />
      <rect x="28.38" y="37.83" width="18" height="18" fill="#127F31" />
      <path d="M64.38 37.83H82.38V55.83H64.38V37.83Z" fill="#127F31" />
      <path d="M55.38 55.83C55.38 59.38 54.68 62.89 53.33 66.16C51.97 69.44 49.98 72.42 47.47 74.92C44.97 77.43 41.99 79.42 38.71 80.78C35.44 82.13 31.93 82.83 28.38 82.83" stroke="#127F31" strokeWidth="18" />
      <path d="M91.38 55.83C91.38 59.38 90.68 62.89 89.33 66.16C87.97 69.44 85.98 72.42 83.47 74.92C80.97 77.43 77.99 79.42 74.71 80.78C71.44 82.13 67.93 82.83 64.38 82.83" stroke="#127F31" strokeWidth="18" />
    </svg>
  );
}

export function ReviewNeutralIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-6 h-6', className)}>
      <rect width="128" height="128" rx="12" fill="currentColor" fillOpacity="0.1" />
      <rect x="28.38" y="37.83" width="18" height="18" fill="#40443F" />
      <path d="M64.38 37.83H82.38V55.83H64.38V37.83Z" fill="#40443F" />
      <path d="M55.38 55.83C55.38 59.38 54.68 62.89 53.33 66.16C51.97 69.44 49.98 72.42 47.47 74.92C44.97 77.43 41.99 79.42 38.71 80.78C35.44 82.13 31.93 82.83 28.38 82.83" stroke="#40443F" strokeWidth="18" />
      <path d="M91.38 55.83C91.38 59.38 90.68 62.89 89.33 66.16C87.97 69.44 85.98 72.42 83.47 74.92C80.97 77.43 77.99 79.42 74.71 80.78C71.44 82.13 67.93 82.83 64.38 82.83" stroke="#40443F" strokeWidth="18" />
    </svg>
  );
}

export function ReviewNegativeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-6 h-6', className)}>
      <rect width="128" height="128" rx="12" fill="currentColor" fillOpacity="0.1" />
      <rect x="28.38" y="37.83" width="18" height="18" fill="#B72B38" />
      <path d="M64.38 37.83H82.38V55.83H64.38V37.83Z" fill="#B72B38" />
      <path d="M55.38 55.83C55.38 59.38 54.68 62.89 53.33 66.16C51.97 69.44 49.98 72.42 47.47 74.92C44.97 77.43 41.99 79.42 38.71 80.78C35.44 82.13 31.93 82.83 28.38 82.83" stroke="#B72B38" strokeWidth="18" />
      <path d="M91.38 55.83C91.38 59.38 90.68 62.89 89.33 66.16C87.97 69.44 85.98 72.42 83.47 74.92C80.97 77.43 77.99 79.42 74.71 80.78C71.44 82.13 67.93 82.83 64.38 82.83" stroke="#B72B38" strokeWidth="18" />
    </svg>
  );
}

export function VouchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-6 h-6', className)}>
      <rect width="128" height="128" rx="12" fill="currentColor" fillOpacity="0.1" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M64 20C75.0457 20 84 28.9543 84 40V50H44V40C44 28.9543 52.9543 20 64 20ZM38 56V88L64 100L90 88V56H38ZM52 68V84L64 90L76 84V68H52Z"
        fill="#1F21B6"
      />
    </svg>
  );
}
