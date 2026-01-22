'use client';

import { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BentoGridProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  className?: string;
}

interface BentoCardProps extends ComponentPropsWithoutRef<'div'> {
  name: string;
  className?: string;
  background?: ReactNode;
  Icon?: React.ElementType;
  description: string;
  href?: string;
  cta?: string;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div
      className={cn(
        'grid w-full auto-rows-[18rem] grid-cols-3 gap-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  ...props
}: BentoCardProps) => (
  <div
    className={cn(
      'group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-2xl',
      // Glass morphism base - Ethos style
      'bg-gradient-to-br from-white/[0.05] to-white/[0.02]',
      'backdrop-blur-xl',
      // Border
      'border border-white/[0.06]',
      // Shadow layers for depth
      'shadow-[0_8px_32px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.03)]',
      // Hover transform
      'transition-all duration-500 ease-out',
      'hover:shadow-[0_16px_48px_rgba(0,82,255,0.1),inset_0_1px_0_rgba(255,255,255,0.05)]',
      'hover:border-[#0052FF]/20',
      'hover:-translate-y-1',
      className
    )}
    {...props}
  >
    {/* Animated gradient overlay on hover */}
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-[#0052FF]/[0.05] via-transparent to-transparent pointer-events-none" />

    {/* Shine effect on hover */}
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent skew-x-12" />
    </div>

    {/* Background content */}
    <div className="absolute inset-0 overflow-hidden">{background}</div>

    {/* Content area */}
    <div className="relative z-10 flex flex-col justify-end h-full p-6">
      <div className="transform-gpu transition-all duration-300 group-hover:-translate-y-2">
        {Icon && (
          <div className="mb-3 w-12 h-12 rounded-xl bg-gradient-to-br from-[#0052FF]/20 to-[#0052FF]/5 border border-[#0052FF]/20 flex items-center justify-center shadow-lg shadow-[#0052FF]/10 group-hover:shadow-[#0052FF]/20 transition-shadow duration-300">
            <Icon className="w-6 h-6 text-[#0052FF]" />
          </div>
        )}
        <h3 className="text-lg font-semibold text-[#C1C0B6] mb-1 tracking-tight">
          {name}
        </h3>
        <p className="text-sm text-[#C1C0B6]/50 leading-relaxed max-w-[90%]">
          {description}
        </p>
      </div>

      {/* CTA Button - appears on hover */}
      {href && cta && (
        <div className="absolute bottom-6 left-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-100">
          <a
            href={href}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0052FF] hover:text-[#0052FF]/80 transition-colors"
          >
            {cta}
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      )}
    </div>

    {/* Corner accent */}
    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#0052FF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-bl-full" />
  </div>
);

export { BentoCard, BentoGrid };
