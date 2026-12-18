import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Geometric P-based PostKaro brand mark.
 */
export const PostKaroMark = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0', className)}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="postkaro-mark-grad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#102C2A" />
        <stop offset="55%" stopColor="#397A67" />
        <stop offset="100%" stopColor="#D5F36A" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#postkaro-mark-grad)" />
    <path
      d="M20 47V17H34.5C41.4036 17 46 21.3726 46 27.5C46 33.6274 41.4036 38 34.5 38H27V47H20ZM27 32H33.8C37.1137 32 39.3 30.15 39.3 27.5C39.3 24.85 37.1137 23 33.8 23H27V32Z"
      fill="#F6F5EF"
    />
    <circle cx="45.5" cy="45.5" r="4.2" fill="#D5F36A" />
  </svg>
);

/**
 * Full PostKaro lockup: geometric P mark + clean wordmark.
 */
export const PostKaroLogo = ({
  showWordmark = true,
  showTagline = false,
  size = 'md',
  className,
}) => {
  const markSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 min-w-0 select-none', className)}>
      <PostKaroMark className={markSizes[size] || markSizes.md} />
      {showWordmark && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-display font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8] leading-none',
                textSizes[size] || textSizes.md
              )}
            >
              Post<span className="text-[#397A67] dark:text-[#D5F36A]">Karo</span>
            </span>
          </div>
          {showTagline && (
            <span className="text-[10px] text-[#65736D] dark:text-[#A6B0BE] font-medium mt-0.5 leading-none truncate">
              Create. Schedule. Publish.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
