import type { ReactNode, HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  
  hoverable?: boolean;
  
  tinted?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export default function GlassCard({
  children,
  hoverable = false,
  tinted = false,
  padding = 'md',
  className,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'glass-panel rounded-lg',
        paddingMap[padding],
        hoverable && 'glass-panel-hover cursor-pointer',
        tinted && 'bg-[rgba(0,74,145,0.06)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
