import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  Send,
  Plus,
  Bot,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  Layers,
  Sparkles,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useContentStore } from '../store/contentStore';
import { useAuthStore } from '../store/authStore';
import { contentApi } from '../services/contentApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { DashboardContentSkeleton } from '../components/common/WorkspaceSkeleton';
import { PLATFORMS } from '../utils/platforms';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { items, isLoading, error, fetchItems, clearEditingItem } = useContentStore();
  const [adminPendingCount, setAdminPendingCount] = useState(null);

  useEffect(() => {
    fetchItems();
    if (user?.role === 'ADMIN') {
      contentApi
        .getPendingQueue({ limit: 1 })
        .then((res) => {
          const total =
            res?.meta?.total ??
            res?.pagination?.total ??
            (Array.isArray(res?.data) ? res.data.length : null);
          if (total !== null) {
            setAdminPendingCount(total);
          }
        })
        .catch(() => {});
    }
  }, [fetchItems, user?.role]);

  const totalCount = items.length;
  const draftCount = items.filter((i) => i.status === 'draft').length;
  const pendingCount =
    user?.role === 'ADMIN' && adminPendingCount !== null
      ? adminPendingCount
      : items.filter((i) => i.status === 'pending_review').length;
  const approvedCount = items.filter((i) => i.status === 'approved').length;
  const publishedCount = items.filter((i) => i.status === 'published').length;

  const statCards = [
    {
      title: 'Total Content',
      count: totalCount,
      subtitle: 'All repository items',
      icon: Layers,
      iconWrap: 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300',
    },
    {
      title: 'Drafts',
      count: draftCount,
      subtitle: 'In preparation',
      icon: FileText,
      iconWrap: 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300',
    },
    {
      title: 'Pending Review',
      count: pendingCount,
      subtitle: pendingCount > 0 ? `${pendingCount} awaiting approval` : 'Queue clear',
      icon: Clock,
      highlight: pendingCount > 0,
      iconWrap:
        pendingCount > 0
          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
          : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300',
    },
    {
      title: 'Approved',
      count: approvedCount,
      subtitle: 'Ready to publish',
      icon: CheckCircle2,
      iconWrap: 'bg-teal-tint text-teal-enterprise dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      title: 'Published',
      count: publishedCount,
      subtitle: 'Live on social channels',
      icon: Send,
      iconWrap: 'bg-brand-50 text-brand-500 dark:bg-brand-900/30 dark:text-brand-300',
    },
  ];

  const platformCounts = PLATFORMS.map((platform) => {
    const count = items.filter((item) =>
      item.platforms?.some((p) => p.toLowerCase() === platform.id.toLowerCase())
    ).length;
    return {
      ...platform,
      count,
      pct: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    };
  });

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'pending_review':
        return 'warning';
      case 'rejected':
        return 'danger';
      case 'published':
        return 'brand';
      default:
        return 'default';
    }
  };

  if (isLoading && items.length === 0) {
    return <DashboardContentSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <PageHeader
        title="Operations Overview"
        subtitle="Monitor content operations, approvals and social publishing activity."
        meta={
          user?.name ? (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">{user.name}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400">
                {user.role}
              </span>
            </span>
          ) : null
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchItems()}
              disabled={isLoading}
              title="Refresh records"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/ai-assistant')}
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-enterprise dark:text-teal-400" />
              <span>AI Co-Pilot</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                clearEditingItem();
                navigate('/studio');
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Post</span>
            </Button>
          </>
        }
      />

      {/* Error State Banner */}
      {error && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-xs text-rose-800 dark:text-rose-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span className="truncate">{error}</span>
          </div>
          <Button variant="outline" size="xs" onClick={() => fetchItems()}>
            Retry
          </Button>
        </div>
      )}

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card
              key={idx}
              className={`p-4 ${
                stat.highlight
                  ? 'border-amber-300/90 dark:border-amber-800/80 bg-amber-50/30 dark:bg-amber-950/10'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {stat.title}
                </span>
                <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${stat.iconWrap}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
                {stat.count}
              </div>
              <div
                className={`text-[11px] mt-1 ${
                  stat.highlight
                    ? 'text-amber-700 dark:text-amber-300 font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {stat.subtitle}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Content Activity Table */}
        <Card className="lg:col-span-8 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Recent Campaigns & Content</CardTitle>
              <CardDescription>
                Latest records across drafting, review, and publishing
              </CardDescription>
            </div>
            <Button variant="ghost" size="xs" onClick={() => navigate('/my-content')}>
              View Repository
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>

          {isLoading && items.length === 0 ? (
            <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
              <span className="text-xs">Loading repository records...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-14 px-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-navy-800 text-slate-400 mx-auto flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No content items yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                  Draft your first multi-platform campaign in Content Studio to begin.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  clearEditingItem();
                  navigate('/studio');
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                Create First Post
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-navy-900/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-5">Campaign & Title</th>
                    <th className="py-2.5 px-4">Channels</th>
                    <th className="py-2.5 px-4 hidden sm:table-cell">Updated</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {items.slice(0, 7).map((item) => {
                    const authorName = item.author?.name || item.createdBy?.name;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => {
                          useContentStore.getState().setEditingItem(item);
                          navigate('/studio');
                        }}
                        className="hover:bg-slate-50/80 dark:hover:bg-navy-800/50 cursor-pointer transition-colors group"
                      >
                        <td className="py-3 px-5 max-w-[260px]">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                            {item.title}
                          </div>
                          {authorName && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {authorName}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.platforms?.length > 0 ? (
                              item.platforms.map((platformId) => (
                                <PlatformIcon
                                  key={platformId}
                                  platform={platformId}
                                  size="sm"
                                />
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-400">—</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 hidden sm:table-cell whitespace-nowrap">
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                            {new Date(item.updatedAt || item.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                            v{item.contentVersion || 1}
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant={getStatusBadgeVariant(item.status)} size="sm">
                            {item.status?.replace('_', ' ')}
                          </Badge>
                        </td>

                        <td className="py-3 px-5 text-right">
                          <ArrowUpRight className="w-4 h-4 inline-block text-slate-300 dark:text-slate-600 group-hover:text-brand-500 transition-colors" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Right Column: Channel Coverage & Quick Workflows */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Channel Distribution</CardTitle>
              <CardDescription>Share of content across target platforms</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {platformCounts.map((p) => (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <PlatformIcon platform={p.id} size="sm" />
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                        {p.name}
                      </span>
                    </div>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums text-[11px] shrink-0">
                      {p.count} ({p.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-navy-900 overflow-hidden">
                    <div
                      className="h-full bg-postkaro-gradient rounded-full transition-all duration-300"
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Workflows</CardTitle>
              <CardDescription>Direct shortcuts to core tools</CardDescription>
            </CardHeader>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <button
                onClick={() => {
                  clearEditingItem();
                  navigate('/studio');
                }}
                className="w-full px-5 py-3 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-navy-tint dark:bg-navy-800 text-navy dark:text-brand-400 flex items-center justify-center shrink-0">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Content Studio
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Draft & attach CDN media
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
              </button>

              <button
                onClick={() => navigate('/ai-assistant')}
                className="w-full px-5 py-3 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-teal-tint dark:bg-emerald-950/50 text-teal-enterprise dark:text-teal-400 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      AI Co-Pilot
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Draft hooks & technical copy
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
              </button>

              <button
                onClick={() => navigate('/trends')}
                className="w-full px-5 py-3 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-brand-50 dark:bg-brand-900/30 text-brand-500 dark:text-brand-400 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Trend Discovery
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Research live industry topics
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
              </button>

              {user?.role === 'ADMIN' ? (
                <button
                  onClick={() => navigate('/admin-review')}
                  className="w-full px-5 py-3 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Approval Queue
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {pendingCount > 0 ? `${pendingCount} awaiting review` : 'All caught up'}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
                </button>
              ) : (
                <button
                  onClick={() => navigate('/my-content')}
                  className="w-full px-5 py-3 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <Layers className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        My Submissions
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Track status & feedback
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500" />
                </button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
