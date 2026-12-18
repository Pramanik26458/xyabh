import React from 'react';

const SkeletonBlock = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-md bg-slate-200/80 dark:bg-white/[0.06] ${className}`}
  />
);

export const DashboardContentSkeleton = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading workspace content">
    {/* Page Header Skeleton */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="space-y-2">
        <SkeletonBlock className="h-7 w-52" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-8 w-24" />
        <SkeletonBlock className="h-8 w-28" />
        <SkeletonBlock className="h-8 w-28" />
      </div>
    </div>

    {/* 5 KPI Cards Skeleton */}
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-lg bg-white dark:bg-navy-850 border border-slate-200/90 dark:border-white/[0.08] space-y-3"
        >
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-3.5 w-20" />
            <SkeletonBlock className="h-7 w-7 rounded-md" />
          </div>
          <SkeletonBlock className="h-7 w-12" />
          <SkeletonBlock className="h-3 w-24" />
        </div>
      ))}
    </div>

    {/* Main 2-Column Content & Channels Skeleton */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-lg bg-white dark:bg-navy-850 border border-slate-200/90 dark:border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="space-y-1.5">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-3 w-48" />
          </div>
          <SkeletonBlock className="h-7 w-20" />
        </div>

        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 py-2.5 border-b last:border-b-0 border-slate-100 dark:border-white/[0.05]"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <SkeletonBlock className="h-9 w-9 rounded-lg shrink-0" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBlock className="h-4 w-3/5" />
                <SkeletonBlock className="h-3 w-2/5" />
              </div>
            </div>
            <SkeletonBlock className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-white dark:bg-navy-850 border border-slate-200/90 dark:border-white/[0.08] p-5 space-y-4">
        <div className="space-y-1.5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <SkeletonBlock className="h-4 w-36" />
          <SkeletonBlock className="h-3 w-44" />
        </div>

        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-3.5 w-10" />
            </div>
            <SkeletonBlock className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const WorkspaceSkeleton = () => (
  <div
    className="min-h-screen bg-[#F6F5EF] dark:bg-[#171A22] flex overflow-hidden"
    aria-busy="true"
    aria-label="Loading PostKaro workspace"
  >
    {/* Sidebar Skeleton (Desktop) */}
    <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white dark:bg-[#1E2430] border-r border-[#E5E8DE] dark:border-[#303A49]">
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[#E5E8DE] dark:border-[#303A49]">
        <SkeletonBlock className="w-8 h-8 rounded-md" />
        <div className="space-y-1.5">
          <SkeletonBlock className="h-3.5 w-24" />
          <SkeletonBlock className="h-2.5 w-20" />
        </div>
      </div>
      <div className="p-3 space-y-2.5 flex-1">
        {Array.from({ length: 6 }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-9 w-full rounded-md" />
        ))}
      </div>
    </aside>

    {/* Main Shell Skeleton */}
    <div className="flex-1 flex flex-col min-w-0">
      <header className="h-14 bg-white/90 dark:bg-navy-900/90 border-b border-slate-200/90 dark:border-white/[0.07] px-4 sm:px-6 flex items-center justify-between">
        <SkeletonBlock className="h-8 w-56" />
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="h-8 w-8 rounded-md" />
          <SkeletonBlock className="h-8 w-8 rounded-md" />
          <SkeletonBlock className="h-7 w-7 rounded-full" />
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
        <DashboardContentSkeleton />
      </main>
    </div>
  </div>
);
