import React from 'react';
import { cn } from '../../utils/cn';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#397A67]/45 dark:focus-visible:ring-[#D5F36A]/45 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#171A22] disabled:opacity-55 disabled:cursor-not-allowed select-none';

    const variants = {
      primary:
        'bg-[#102C2A] hover:bg-[#183D3A] text-[#F6F5EF] dark:bg-[#D5F36A] dark:hover:bg-[#C6E854] dark:text-[#171A22] font-semibold shadow-surface border border-[#102C2A]/20 dark:border-[#D5F36A]/30 focus-visible:ring-[#397A67] dark:focus-visible:ring-[#D5F36A]',
      gradient:
        'bg-postkaro-gradient hover:bg-postkaro-gradient-hover text-[#F6F5EF] font-semibold shadow-surface border border-[#102C2A]/25 focus-visible:ring-[#D5F36A]',
      secondary:
        'bg-[#EFEDE4] hover:bg-[#E5E8DE] text-[#202725] dark:bg-[#202633] dark:hover:bg-[#2A3242] dark:text-[#F4F6F8] border border-[#E5E8DE] dark:border-[#303A49] focus-visible:ring-[#397A67]/40 dark:focus-visible:ring-[#D5F36A]/40',
      outline:
        'bg-white dark:bg-[#242B38] hover:bg-[#F6F5EF] dark:hover:bg-[#202633] text-[#202725] dark:text-[#F4F6F8] border border-[#E5E8DE] dark:border-[#303A49] shadow-surface focus-visible:ring-[#397A67]/40 dark:focus-visible:ring-[#D5F36A]/40',
      ghost:
        'bg-transparent hover:bg-[#EFEDE4] dark:hover:bg-[#202633] text-[#65736D] hover:text-[#202725] dark:text-[#A6B0BE] dark:hover:text-[#F4F6F8] focus-visible:ring-[#397A67]/40 dark:focus-visible:ring-[#D5F36A]/40',
      danger:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-surface focus-visible:ring-rose-500 border border-rose-700/20',
      dangerOutline:
        'bg-white dark:bg-transparent hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-900/70 focus-visible:ring-rose-400',
      success:
        'bg-[#397A67] hover:bg-[#2B6151] text-white dark:bg-[#75C69A] dark:hover:bg-[#63B588] dark:text-[#171A22] font-semibold shadow-surface focus-visible:ring-[#397A67] border border-[#2B6151]/20',
      brandLight:
        'bg-[#F2F7F4] hover:bg-[#E0EDE6] text-[#102C2A] dark:bg-[#D5F36A]/15 dark:hover:bg-[#D5F36A]/25 dark:text-[#D5F36A] border border-[#397A67]/30 dark:border-[#D5F36A]/35 focus-visible:ring-[#397A67]/40 dark:focus-visible:ring-[#D5F36A]/40',
    };

    const sizes = {
      xs: 'px-2.5 py-1 text-xs gap-1.5 h-7',
      sm: 'px-3 py-1.5 text-xs font-medium gap-1.5 h-8',
      md: 'px-4 py-2 text-sm gap-2 h-9',
      lg: 'px-5 py-2.5 text-sm font-semibold gap-2 h-10',
      icon: 'p-2 w-9 h-9',
      iconSm: 'p-1.5 w-7 h-7',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
