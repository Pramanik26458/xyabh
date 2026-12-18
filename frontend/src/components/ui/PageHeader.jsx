import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Shared page header with Plus Jakarta Sans title, subtitle,
 * optional context metadata, and right-aligned action slot.
 */
export const PageHeader = ({
  title,
  subtitle,
  meta,
  actions,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E8DE] dark:border-[#303A49]',
        className
      )}
    >
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-display font-bold text-[#202725] dark:text-[#F4F6F8] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#65736D] dark:text-[#A6B0BE] mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {(meta || actions) && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {meta}
          {actions}
        </div>
      )}
    </div>
  );
};
