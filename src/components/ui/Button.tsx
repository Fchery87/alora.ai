import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'huge';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  touchTarget?: 'sm' | 'md' | 'lg' | 'xl' | 'huge';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      icon,
      iconPosition = 'left',
      touchTarget = 'md',
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'relative inline-flex items-center justify-center font-medium transition-all duration-200 focus-ring-enhanced';
    
    const variantClasses = {
      primary: 'bg-aqua-calm hover:bg-aqua-calm/90 text-white shadow-button hover:shadow-buttonActive',
      secondary: 'bg-bg-interactive hover:bg-bg-interactive/80 text-text-primary border border-border/30 hover:border-border/50',
      ghost: 'bg-transparent hover:bg-bg-interactive/20 text-text-primary hover:text-text-secondary',
      danger: 'bg-rose-blush hover:bg-rose-blush/90 text-white shadow-button hover:shadow-buttonActive'
    };
    
    const sizeClasses = {
      sm: 'px-3 py-2 text-sm rounded-md',
      md: 'px-4 py-3 text-base rounded-lg',
      lg: 'px-6 py-4 text-lg rounded-xl',
      xl: 'px-8 py-6 text-xl rounded-2xl',
      huge: 'px-12 py-8 text-2xl rounded-2xl'
    };
    
    const touchTargetClasses = {
      sm: 'touch-target-sm',
      md: 'touch-target',
      lg: 'touch-target-lg',
      xl: 'touch-target-xl',
      huge: 'touch-target-huge'
    };

    const widthClasses = fullWidth ? 'w-full' : '';

    const disabledClasses = disabled || loading 
      ? 'opacity-50 cursor-not-allowed' 
      : 'hover:scale-105 active:scale-95 cursor-pointer';

    const loadingClasses = loading ? 'pointer-events-none' : '';

    return (
      <button
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          touchTargetClasses[touchTarget],
          widthClasses,
          disabledClasses,
          loadingClasses,
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {/* Loading spinner */}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-white/30 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        
        {/* Button content */}
        <div className="flex items-center gap-2">
          {/* Left icon */}
          {icon && iconPosition === 'left' && (
            <span className="flex-shrink-0">{icon}</span>
          )}
          
          {/* Button text */}
          <span className={loading ? 'opacity-0' : ''}>
            {children}
          </span>
          
          {/* Right icon */}
          {icon && iconPosition === 'right' && (
            <span className="flex-shrink-0">{icon}</span>
          )}
        </div>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps };