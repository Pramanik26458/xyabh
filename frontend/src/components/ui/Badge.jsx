import React from 'react';
import { cn } from '../../utils/cn';

export const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className,
  ...props
}) => {
  const variants = {
    default:
      'bg-[#EFEDE4] text-[#202725] border-[#E5E8DE] dark:bg-[#202633] dark:text-[#A6B0BE] dark:border-[#303A49]',
    brand:
      'bg-[#F2F7F4] text-[#102C2A] border-[#397A67]/30 dark:bg-[#D5F36A]/15 dark:text-[#D5F36A] dark:border-[#D5F36A]/35',
    success:
      'bg-[#E0EDE6] text-[#1F4B3F] border-[#397A67]/30 dark:bg-[#75C69A]/15 dark:text-[#75C69A] dark:border-[#75C69A]/35',
    warning:
      'bg-[#E9A66B]/20 text-[#8A4E1B] border-[#E9A66B]/50 dark:bg-[#E9A66B]/15 dark:text-[#E9A66B] dark:border-[#E9A66B]/35',
    danger:
      'bg-rose-50 text-rose-700 border-rose-300/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900/70',
    info:
      'bg-sky-50 text-sky-700 border-sky-300/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900/70',
    purple:
      'bg-[#F2F7F4] text-[#397A67] border-[#397A67]/30 dark:bg-[#202633] dark:text-[#A6B0BE] dark:border-[#303A49]',
  };

  const sizes = {
    sm: 'text-[11px] px-1.5 py-0.5 font-medium',
    md: 'text-[11px] px-2 py-0.5 font-semibold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border tracking-tight',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
