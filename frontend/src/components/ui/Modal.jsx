import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-2xl',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#102C2A]/55 dark:bg-[#0D1017]/75 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className={cn(
          'relative w-full bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] rounded-xl shadow-modal z-10 overflow-hidden flex flex-col max-h-[90vh] animate-surface-in',
          maxWidth
        )}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E8DE] dark:border-[#303A49] flex items-center justify-between shrink-0 bg-[#F6F5EF]/60 dark:bg-[#202633]">
          <div>
            <h2 className="text-base font-display font-semibold text-[#202725] dark:text-[#F4F6F8] tracking-tight">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-[#65736D] dark:text-[#A6B0BE] mt-0.5">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#65736D] dark:text-[#A6B0BE] hover:text-[#202725] dark:hover:text-[#F4F6F8] hover:bg-[#EFEDE4] dark:hover:bg-[#242B38] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};
