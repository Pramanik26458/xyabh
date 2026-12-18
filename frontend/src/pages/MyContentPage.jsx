import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  FileText,
  Send,
  Eye,
  Edit,
  Trash2,
  Calendar,
  AlertCircle,
  Plus,
  Loader2,
  Film,
} from 'lucide-react';
import { useContentStore } from '../store/contentStore';
import { useAuthStore } from '../store/authStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { PublishModal } from '../components/common/PublishModal';
import { PLATFORMS } from '../utils/platforms';

const STATUS_TABS = [
  { id: 'all', label: 'All Content' },
  { id: 'draft', label: 'Drafts' },
  { id: 'pending_review', label: 'Pending Review' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Changes Needed' },
  { id: 'published', label: 'Published' },
];

export const MyContentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const items = useContentStore((state) => state.items);
  const isLoading = useContentStore((state) => state.isLoading);
  const error = useContentStore((state) => state.error);
  const fetchItems = useContentStore((state) => state.fetchItems);
  const setEditingItem = useContentStore((state) => state.setEditingItem);
  const deleteContent = useContentStore((state) => state.deleteContent);

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState(location.state?.initialSearch || '');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('latest');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [publishingItem, setPublishingItem] = useState(null);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    if (location.state?.initialSearch !== undefined) {
      setSearchQuery(location.state.initialSearch);
    }
  }, [location.state?.initialSearch]);

  const filteredItems = useMemo(() => {
    const filtered = items.filter((item) => {
      const s = item.status?.toLowerCase();
      const matchesTab = activeTab === 'all' || s === activeTab.toLowerCase();
      const matchesSearch =
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        Object.values(item.platformData || {}).some(
          (p) =>
            p.caption?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.subject?.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesPlatform =
        platformFilter === 'all' || item.platforms?.includes(platformFilter);

      return matchesTab && matchesSearch && matchesPlatform;
    });

    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return sortOrder === 'oldest' ? dateA - dateB : dateB - dateA;
    });
  }, [items, activeTab, searchQuery, platformFilter, sortOrder]);

  const activePreviewItem =
    filteredItems.find((i) => i.id === selectedItemId) || filteredItems[0] || null;

  const getItemSnippet = (item) => {
    const firstPlat = item?.platforms?.[0];
    const data =
      (firstPlat && item?.platformData?.[firstPlat]) ||
      Object.values(item?.platformData || {})[0] ||
      {};
    return data.caption || data.subject || data.description || '';
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    navigate('/studio');
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'published':
        return <Badge variant="brand">Published</Badge>;
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending_review':
        return <Badge variant="warning">In Review</Badge>;
      case 'rejected':
        return <Badge variant="danger">Changes Needed</Badge>;
      case 'draft':
      default:
        return <Badge variant="default">Draft</Badge>;
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Page Header */}
      <PageHeader
        title="My Content"
        subtitle="Manage, track and review your social media posts."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingItem(null);
              navigate('/studio');
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Content
          </Button>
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

      {/* Status Filter Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.id === 'all'
              ? items.length
              : items.filter((i) => i.status === tab.id).length;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors shrink-0 flex items-center gap-2 ${
                isActive
                  ? 'border-navy dark:border-brand-500 text-navy dark:text-brand-300 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded tabular-nums font-semibold ${
                  isActive
                    ? 'bg-navy-tint text-navy dark:bg-brand-900/30 dark:text-brand-300'
                    : 'bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Platform Filter Bar */}
      <Card className="p-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by content title or caption..."
              className="w-full h-9 pl-9 pr-4 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              aria-label="Filter by platform"
              className="h-9 px-3 text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort content"
              className="h-9 px-3 text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="latest">Sort: Latest</option>
              <option value="oldest">Sort: Oldest</option>
            </select>

            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums px-1">
              {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      </Card>

      {/* Content List & Preview Split Workspace */}
      {isLoading && items.length === 0 ? (
        <Card className="py-16 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
          <span>Loading content repository...</span>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card className="text-center py-16 px-6">
          <FileText className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 mb-2.5" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No matching content found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search or filter criteria, or create a new post in Content Studio.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Content List Table */}
          <Card className="xl:col-span-8 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-navy-900/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">Content & Caption</th>
                    <th className="py-2.5 px-3">Platforms</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">Updated</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredItems.map((item) => {
                    const isSelected = activePreviewItem?.id === item.id;
                    const snippet = getItemSnippet(item);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-navy-tint/80 dark:bg-brand-900/20 border-l-[3px] border-l-navy dark:border-l-brand-500'
                            : 'hover:bg-slate-50/70 dark:hover:bg-navy-800/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 max-w-[260px]">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                            {item.title}
                          </div>
                          {snippet && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {snippet}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1 flex-wrap">
                            {item.platforms?.map((pid) => (
                              <PlatformIcon key={pid} platform={pid} size="sm" />
                            ))}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>

                        <td className="py-3.5 px-3 hidden sm:table-cell whitespace-nowrap">
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                            {new Date(item.updatedAt || item.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                            Created {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                        </td>

                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="iconSm"
                              onClick={() => setPreviewItem(item)}
                              title="View details"
                              aria-label={`View ${item.title}`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Button>

                            {(item.status === 'draft' || item.status === 'rejected') && (
                              <Button
                                variant="ghost"
                                size="iconSm"
                                onClick={() => handleEdit(item)}
                                title="Edit in Studio"
                                aria-label={`Edit ${item.title}`}
                                className="text-brand-600 dark:text-brand-400"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            )}

                            {item.status === 'approved' && (
                              <Button
                                variant="ghost"
                                size="iconSm"
                                onClick={() => setPublishingItem(item)}
                                title="Publish to connected accounts"
                                aria-label={`Publish ${item.title}`}
                                className="text-teal-enterprise dark:text-teal-400"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </Button>
                            )}

                            <Button
                              variant="ghost"
                              size="iconSm"
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
                                  deleteContent(item.id);
                                }
                              }}
                              title="Delete item"
                              aria-label={`Delete ${item.title}`}
                              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Right: Sticky Content Preview Panel */}
          {activePreviewItem && (
            <Card className="xl:col-span-4 xl:sticky xl:top-20">
              <CardHeader className="flex flex-row items-start justify-between gap-2 py-3.5">
                <div className="min-w-0">
                  <CardTitle className="truncate">{activePreviewItem.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-1 tabular-nums">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>
                      Updated {new Date(activePreviewItem.updatedAt || activePreviewItem.createdAt).toLocaleDateString()}
                    </span>
                  </CardDescription>
                </div>
                {getStatusBadge(activePreviewItem.status)}
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {/* Platforms */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activePreviewItem.platforms?.map((pid) => (
                    <PlatformIcon key={pid} platform={pid} size="sm" showLabel />
                  ))}
                </div>

                {/* Primary Media */}
                {activePreviewItem.media && activePreviewItem.media[0] && (
                  <div className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 aspect-video bg-slate-100 dark:bg-navy-950 flex items-center justify-center">
                    {activePreviewItem.media[0].type === 'image' ? (
                      <img
                        src={activePreviewItem.media[0].url}
                        alt={activePreviewItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-500 text-xs">
                        <Film className="w-5 h-5" />
                        <span>Video Asset</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Copy & Hashtags */}
                {(() => {
                  const firstPid = activePreviewItem.platforms?.[0];
                  const data =
                    (firstPid && activePreviewItem.platformData?.[firstPid]) ||
                    Object.values(activePreviewItem.platformData || {})[0] ||
                    {};
                  return (
                    <div className="space-y-2 text-xs">
                      {data.subject && (
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {data.subject}
                        </div>
                      )}
                      {data.caption && (
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-6">
                          {data.caption}
                        </p>
                      )}
                      {data.hashtags && (
                        <p className="font-mono text-[11px] text-brand-600 dark:text-brand-400 break-words">
                          {data.hashtags}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Approval Feedback */}
                {activePreviewItem.status === 'rejected' && activePreviewItem.rejectionReason && (
                  <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-300 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Reviewer Feedback</span>
                    </div>
                    <p className="leading-relaxed">{activePreviewItem.rejectionReason}</p>
                  </div>
                )}

                {/* Panel Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  {(activePreviewItem.status === 'draft' ||
                    activePreviewItem.status === 'rejected') && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleEdit(activePreviewItem)}
                      className="flex-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit Draft
                    </Button>
                  )}

                  {activePreviewItem.status === 'approved' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => setPublishingItem(activePreviewItem)}
                      className="flex-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Publish
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewItem(activePreviewItem)}
                    className="flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Full Preview
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Content Preview'}
        description={`Author: ${previewItem?.author?.name || 'Team Member'} · Status: ${previewItem?.status?.toUpperCase()}`}
        maxWidth="max-w-3xl"
      >
        {previewItem && (
          <div className="space-y-5">
            {previewItem.status === 'rejected' && previewItem.rejectionReason && (
              <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-300 text-xs space-y-1">
                <span className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  Admin Rejection Reason
                </span>
                <p>{previewItem.rejectionReason}</p>
              </div>
            )}

            {previewItem.media && previewItem.media.length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Attached Media ({previewItem.media.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {previewItem.media.map((med) => (
                    <div
                      key={med.id}
                      className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 aspect-video bg-slate-950 flex items-center justify-center"
                    >
                      {med.type === 'image' ? (
                        <img
                          src={med.url}
                          alt={med.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <video src={med.url} controls className="w-full h-full" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Channel-Specific Copy
              </h4>

              {previewItem.platforms?.map((pid) => {
                const plat = PLATFORMS.find((p) => p.id === pid);
                const data = previewItem.platformData?.[pid] || {};

                return (
                  <div
                    key={pid}
                    className="p-4 rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                        {plat?.name || pid}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                        {data.caption?.length || 0} chars
                      </span>
                    </div>

                    {data.subject && (
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Subject: {data.subject}
                      </div>
                    )}

                    {data.caption && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {data.caption}
                      </p>
                    )}

                    {data.description && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-semibold text-slate-400">
                          Description
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap mt-0.5">
                          {data.description}
                        </p>
                      </div>
                    )}

                    {data.hashtags && (
                      <div className="text-[11px] font-mono text-brand-600 dark:text-brand-400">
                        {data.hashtags}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              {(previewItem.status === 'draft' || previewItem.status === 'rejected') && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setPreviewItem(null);
                    handleEdit(previewItem);
                  }}
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit in Studio
                </Button>
              )}

              {previewItem.status === 'approved' && user?.role === 'ADMIN' && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => {
                    setPublishingItem(previewItem);
                    setPreviewItem(null);
                  }}
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish
                </Button>
              )}

              <Button variant="outline" size="sm" onClick={() => setPreviewItem(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <PublishModal
        isOpen={Boolean(publishingItem)}
        onClose={() => setPublishingItem(null)}
        contentItem={publishingItem}
        onSuccess={() => {
          fetchItems();
        }}
      />
    </div>
  );
};
