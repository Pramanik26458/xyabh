import React from 'react';
import { cn } from '../../utils/cn';

export const Card = ({ className, children, hoverEffect = false, ...props }) => (
  <div
    className={cn(
      'bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] rounded-xl overflow-hidden shadow-surface dark:shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset,0_10px_28px_-12px_rgba(10,14,22,0.55)]',
      hoverEffect && 'transition-all duration-150 hover:border-[#397A67]/45 dark:hover:border-[#D5F36A]/40 hover:shadow-surface-md',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ className, children, ...props }) => (
  <div
    className={cn(
      'px-5 py-3.5 border-b border-[#E5E8DE] dark:border-[#303A49]',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }) => (
  <h3
    className={cn(
      'text-sm font-display font-semibold text-[#202725] dark:text-[#F4F6F8] tracking-tight',
      className
    )}
    {...props}
  >
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...props }) => (
  <p
    className={cn('text-xs text-[#65736D] dark:text-[#A6B0BE] mt-0.5', className)}
    {...props}
  >
    {children}
  </p>
);

export const CardContent = ({ className, children, ...props }) => (
  <div className={cn('p-5', className)} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...props }) => (
  <div
    className={cn(
      'px-5 py-3 bg-[#F6F5EF]/70 dark:bg-[#202633] border-t border-[#E5E8DE] dark:border-[#303A49] flex items-center justify-between',
      className
    )}
    {...props}
  >
    {children}
  </div>
);
