import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  Calendar,
  RefreshCw,
  FileText,
  Film,
} from 'lucide-react';
import { useContentStore } from '../store/contentStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { PLATFORMS } from '../utils/platforms';

export const AdminReviewPage = () => {
  const navigate = useNavigate();
  const items = useContentStore((state) => state.items);
  const isLoading = useContentStore((state) => state.isLoading);
  const fetchItems = useContentStore((state) => state.fetchItems);
  const approveContent = useContentStore((state) => state.approveContent);
  const rejectContent = useContentStore((state) => state.rejectContent);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const pendingItems = items.filter((i) => i.status?.toLowerCase() === 'pending_review');
  const approvedCount = items.filter((i) => i.status?.toLowerCase() === 'approved').length;
  const rejectedCount = items.filter((i) => i.status?.toLowerCase() === 'rejected').length;
  const publishedCount = items.filter((i) => i.status?.toLowerCase() === 'published').length;

  const [activeQueueItemId, setActiveQueueItemId] = useState(null);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectionFeedback, setRejectionFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleApprove = async (id, title, expectedVersion) => {
    if (processingId) return;
    setProcessingId(id);
    try {
      await approveContent(id, expectedVersion);
      if (selectedItem?.id === id) setSelectedItem(null);
      showToast('success', `Approved "${title}". Ready for publishing.`);
      await fetchItems();
    } catch (err) {
      showToast('warning', err.userMessage || err.message || 'Failed to approve content.');
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (item) => {
    setRejectingItem(item);
    setRejectionFeedback('');
    setFeedbackError('');
  };

  const handleConfirmReject = async () => {
    if (!rejectionFeedback.trim()) {
      setFeedbackError('Please provide constructive rejection feedback for the author.');
      return;
    }
    if (processingId) return;
    setProcessingId(rejectingItem.id);

    try {
      await rejectContent(
        rejectingItem.id,
        rejectionFeedback.trim(),
        rejectingItem.contentVersion
      );
      const title = rejectingItem.title;
      setRejectingItem(null);
      if (selectedItem?.id === rejectingItem.id) setSelectedItem(null);
      showToast('warning', `Rejected "${title}" and sent feedback to author.`);
      await fetchItems();
    } catch (err) {
      setFeedbackError(err.userMessage || err.message || 'Failed to reject content.');
    } finally {
      setProcessingId(null);
    }
  };

  const activeQueueItem =
    pendingItems.find((i) => i.id === activeQueueItemId) || pendingItems[0] || null;

  const currentPreviewPid =
    activeQueueItem?.platforms?.includes(activePreviewPlatform)
      ? activePreviewPlatform
      : activeQueueItem?.platforms?.[0] || null;

  return (
    <div className="space-y-5 pb-12">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-surface-md border text-xs font-medium animate-surface-in ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <PageHeader
        title="Admin Review"
        subtitle="Review, approve and manage submitted social media content."
        meta={
          <Badge variant={pendingItems.length > 0 ? 'warning' : 'success'} size="md">
            <Clock className="w-3.5 h-3.5" />
            <span className="tabular-nums">{pendingItems.length} Pending Review</span>
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchItems()}
            disabled={isLoading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Queue</span>
          </Button>
        }
      />

      {/* Review Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card
          className={`p-4 ${
            pendingItems.length > 0
              ? 'border-amber-300/90 dark:border-amber-800/80 bg-amber-50/30 dark:bg-amber-950/10'
              : ''
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pending Reviews
            </span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {pendingItems.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Awaiting governance sign-off
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Approved
            </span>
            <CheckCircle className="w-4 h-4 text-teal-enterprise dark:text-teal-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {approvedCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Ready for publishing
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Changes Requested
            </span>
            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {rejectedCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Returned for revision
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Published
            </span>
            <ShieldCheck className="w-4 h-4 text-brand-500 dark:text-brand-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {publishedCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Live across channels
          </div>
        </Card>
      </div>

      {/* Queue Split-View Workspace */}
      {pendingItems.length === 0 ? (
        <Card className="text-center py-16 px-6">
          <ShieldCheck className="w-10 h-10 mx-auto text-teal-enterprise dark:text-teal-400 mb-3" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Approval Queue is Clear
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
            All submitted campaigns have been reviewed. New submissions from Content Studio will appear here.
          </p>
          <div className="mt-5">
            <Button variant="outline" size="sm" onClick={() => navigate('/my-content')}>
              Browse Content Repository
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Review Queue Table */}
          <Card className="xl:col-span-7 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2 py-3">
              <div>
                <CardTitle>Review Queue</CardTitle>
                <CardDescription>Submissions awaiting administrator approval</CardDescription>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {pendingItems.length} pending
              </span>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-navy-900/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">Content & Author</th>
                    <th className="py-2.5 px-3">Platforms</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">Submitted</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {pendingItems.map((item) => {
                    const isSelected = activeQueueItem?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setActiveQueueItemId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-navy-tint/80 dark:bg-brand-900/20 border-l-[3px] border-l-navy dark:border-l-brand-500'
                            : 'hover:bg-slate-50/70 dark:hover:bg-navy-800/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 max-w-[240px]">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                            {item.title}
                          </div>
                          {item.author?.name && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {item.author.name}
                              {item.author.role ? ` · ${item.author.role}` : ''}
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

                        <td className="py-3.5 px-3 hidden sm:table-cell whitespace-nowrap">
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                            v{item.contentVersion || 1}
                          </div>
                        </td>

                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => setSelectedItem(item)}
                              title="Inspect full submission"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span className="hidden md:inline">Inspect</span>
                            </Button>

                            <Button
                              variant="dangerOutline"
                              size="xs"
                              onClick={() => openRejectModal(item)}
                              disabled={processingId === item.id}
                              title="Request changes"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>

                            <Button
                              variant="success"
                              size="xs"
                              onClick={() =>
                                handleApprove(item.id, item.title, item.contentVersion)
                              }
                              disabled={processingId === item.id}
                              isLoading={processingId === item.id}
                              title="Approve content"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span className="hidden md:inline">Approve</span>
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

          {/* Right: Sticky Content Review Panel */}
          {activeQueueItem && (
            <Card className="xl:col-span-5 xl:sticky xl:top-20">
              <CardHeader className="space-y-2 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">{activeQueueItem.title}</CardTitle>
                  <Badge variant="warning" size="sm" className="shrink-0">
                    Pending Review
                  </Badge>
                </div>

                <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeQueueItem.author?.name && (
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {activeQueueItem.author.name}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3" />
                    {new Date(activeQueueItem.createdAt).toLocaleDateString()}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    v{activeQueueItem.contentVersion || 1}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {/* Platform Switcher */}
                {activeQueueItem.platforms?.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {activeQueueItem.platforms.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setActivePreviewPlatform(pid)}
                        className={`rounded-md transition-all ${
                          currentPreviewPid === pid
                            ? 'ring-2 ring-navy dark:ring-brand-500 ring-offset-1 dark:ring-offset-navy-850'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <PlatformIcon platform={pid} size="sm" showLabel />
                      </button>
                    ))}
                  </div>
                )}

                {/* Primary Media Preview */}
                {activeQueueItem.media && activeQueueItem.media[0] && (
                  <div className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 aspect-video bg-slate-100 dark:bg-navy-950 flex items-center justify-center">
                    {activeQueueItem.media[0].type === 'image' ? (
                      <img
                        src={activeQueueItem.media[0].url}
                        alt={activeQueueItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : activeQueueItem.media[0].type === 'video' ? (
                      <div className="flex flex-col items-center gap-1 text-slate-500 text-xs">
                        <Film className="w-5 h-5" />
                        <span>Video Asset</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-500 text-xs">
                        <FileText className="w-5 h-5" />
                        <span>Media Asset</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Active Platform Copy */}
                {currentPreviewPid && (() => {
                  const data = activeQueueItem.platformData?.[currentPreviewPid] || {};
                  return (
                    <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-navy-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                      {data.subject && (
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {data.subject}
                        </div>
                      )}
                      {data.caption && (
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {data.caption}
                        </p>
                      )}
                      {data.description && (
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap pt-2 border-t border-slate-200/70 dark:border-slate-800">
                          {data.description}
                        </p>
                      )}
                      {data.hashtags && (
                        <div className="font-mono text-[11px] text-brand-600 dark:text-brand-400 break-words">
                          {data.hashtags}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Panel Governance Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <Button
                    variant="dangerOutline"
                    size="sm"
                    onClick={() => openRejectModal(activeQueueItem)}
                    disabled={processingId === activeQueueItem.id}
                    className="flex-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Request Changes
                  </Button>

                  <Button
                    variant="success"
                    size="sm"
                    onClick={() =>
                      handleApprove(
                        activeQueueItem.id,
                        activeQueueItem.title,
                        activeQueueItem.contentVersion
                      )
                    }
                    disabled={processingId === activeQueueItem.id}
                    isLoading={processingId === activeQueueItem.id}
                    className="flex-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve Content
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title || 'Review Content'}
        description={`Author: ${selectedItem?.author?.name} (${selectedItem?.author?.role}) · Created: ${
          selectedItem?.createdAt ? new Date(selectedItem.createdAt).toLocaleString() : ''
        }`}
        maxWidth="max-w-3xl"
      >
        {selectedItem && (
          <div className="space-y-5">
            {selectedItem.media && selectedItem.media.length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Uploaded Media Preview
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedItem.media.map((med) => (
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
                Channel-Specific Copy for Review
              </h4>

              {selectedItem.platforms?.map((pid) => {
                const plat = PLATFORMS.find((p) => p.id === pid);
                const data = selectedItem.platformData?.[pid] || {};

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
                        {data.caption?.length || 0} / {plat?.maxChars} chars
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => setSelectedItem(null)}>
                Close
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="dangerOutline"
                  size="sm"
                  onClick={() => openRejectModal(selectedItem)}
                  disabled={processingId === selectedItem.id}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Reject with Feedback
                </Button>

                <Button
                  variant="success"
                  size="sm"
                  onClick={() =>
                    handleApprove(
                      selectedItem.id,
                      selectedItem.title,
                      selectedItem.contentVersion
                    )
                  }
                  disabled={processingId === selectedItem.id}
                  isLoading={processingId === selectedItem.id}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  Approve for Publication
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={!!rejectingItem}
        onClose={() => setRejectingItem(null)}
        title="Reject Content with Feedback"
        description={`Provide actionable guidance to ${
          rejectingItem?.author?.name || 'the author'
        } for revision.`}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Rejection Feedback & Required Revisions <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={rejectionFeedback}
              onChange={(e) => {
                setRejectionFeedback(e.target.value);
                if (feedbackError) setFeedbackError('');
              }}
              placeholder="e.g. Please incorporate specific benchmarks and refine the LinkedIn hashtags."
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            {feedbackError && (
              <p className="text-[11px] text-rose-500 mt-1">{feedbackError}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" onClick={() => setRejectingItem(null)}>
              Cancel
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmReject}
              disabled={!!processingId}
              isLoading={processingId === rejectingItem?.id}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
