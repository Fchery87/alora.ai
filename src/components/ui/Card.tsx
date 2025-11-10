import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'calm';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  touchTarget?: 'sm' | 'md' | 'lg' | 'xl' | 'huge';
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      glow = false,
      touchTarget = 'md',
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'relative overflow-hidden transition-all duration-300';
    
    const variantClasses = {
      default: 'bg-bg-elevated/50 border border-border/20',
      elevated: 'bg-bg-elevated/80 border border-border/30 shadow-lg',
      glass: 'bg-bg-glass backdrop-blur-lg border border-border/10',
      calm: 'bg-calm-card border border-border/20 shadow-lg'
    };
    
    const paddingClasses = {
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8'
    };
    
    const touchTargetClasses = {
      sm: 'touch-target-sm',
      md: 'touch-target',
      lg: 'touch-target-lg',
      xl: 'touch-target-xl',
      huge: 'touch-target-huge'
    };

    const glowClasses = glow ? 'glow' : '';

    return (
      <div
        className={cn(
          baseClasses,
          variantClasses[variant],
          paddingClasses[padding],
          touchTargetClasses[touchTarget],
          glowClasses,
          'rounded-2xl',
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export { Card };
export type { CardProps };