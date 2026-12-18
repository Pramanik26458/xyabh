import React, { useState, useEffect } from 'react';
import { contentApi } from '../../services/contentApi';
import {
  X,
  Share2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const PublishModal = ({ isOpen, onClose, contentItem, onSuccess }) => {
  const [channels, setChannels] = useState([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [channelError, setChannelError] = useState(null);

  const [mode, setMode] = useState('shareNow'); // 'shareNow' | 'customScheduled'
  const [scheduledFor, setScheduledFor] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);

  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState(null);
  const [publishError, setPublishError] = useState(null);

  useEffect(() => {
    if (isOpen && contentItem) {
      setMode('shareNow');
      setScheduledFor('');
      setPublishResult(null);
      setPublishError(null);
      loadChannels();
    }
  }, [isOpen, contentItem]);

  const loadChannels = async () => {
    setLoadingChannels(true);
    setChannelError(null);
    try {
      const res = await contentApi.getBufferChannels();
      const channelList = res.data || res || [];
      const normalizedChannels = Array.isArray(channelList) ? channelList : [];
      setChannels(normalizedChannels);

      const connectedServices = new Set(
        normalizedChannels
          .filter((c) => !c.isDisconnected && c.service)
          .map((c) => String(c.service).toUpperCase())
      );
      const rawPlatforms =
        contentItem.platforms ||
        (contentItem.platformContents || []).map((p) => p.platform) ||
        [];
      const validPlatforms = rawPlatforms
        .map((p) => String(p).toUpperCase())
        .filter((p) => connectedServices.has(p));
      setSelectedPlatforms(validPlatforms);
    } catch (err) {
      setChannelError(err.userMessage || 'Failed to fetch connected channels');
    } finally {
      setLoadingChannels(false);
    }
  };

  const handleTogglePlatform = (platform) => {
    if (selectedPlatforms.includes(platform)) {
      setSelectedPlatforms(selectedPlatforms.filter((p) => p !== platform));
    } else {
      setSelectedPlatforms([...selectedPlatforms, platform]);
    }
  };

  const handlePublish = async () => {
    const connectedServices = new Set(
      channels
        .filter((c) => !c.isDisconnected && c.service)
        .map((c) => String(c.service).toUpperCase())
    );
    const activePlatforms = selectedPlatforms.filter((p) => connectedServices.has(p));

    if (activePlatforms.length === 0) {
      setPublishError('Please select at least one connected platform to publish to.');
      return;
    }

    if (mode === 'customScheduled') {
      if (!scheduledFor) {
        setPublishError('Please specify a valid schedule date and time.');
        return;
      }
      const parsedDate = new Date(scheduledFor);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
        setPublishError('Scheduled date and time must be in the future.');
        return;
      }
    }

    setPublishing(true);
    setPublishError(null);
    setPublishResult(null);

    try {
      const res = await contentApi.publishViaBuffer({
        contentItemId: contentItem.id,
        mode,
        scheduledFor:
          mode === 'customScheduled' ? new Date(scheduledFor).toISOString() : undefined,
        selectedPlatforms: activePlatforms,
      });

      const data = res.data || res;
      setPublishResult(data);
      if (onSuccess && data.publishedCount > 0) {
        onSuccess(data);
      }
    } catch (err) {
      setPublishError(err.userMessage || err.message || 'Publishing failed. Please try again.');
    } finally {
      setPublishing(false);
    }
  };

  if (!isOpen || !contentItem) return null;

  const fbChannel = channels.find((c) => c.service === 'facebook');
  const igChannel = channels.find((c) => c.service === 'instagram');
  const liChannel = channels.find((c) => c.service === 'linkedin');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity"
        onClick={() => !publishing && onClose()}
      />

      <div className="relative z-10 bg-white dark:bg-navy-850 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-modal flex flex-col animate-surface-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-navy-900/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 border border-brand-200/80 dark:border-brand-800/60 flex items-center justify-center text-brand-600 dark:text-brand-400">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                Publish to Social Channels
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dispatch approved content via verified Buffer & direct channel integrations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={publishing}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Content Summary */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-navy-900/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Campaign Item
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {contentItem.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
              {contentItem.brief || 'No summary brief available.'}
            </p>
          </div>

          {/* Results Banner */}
          {publishResult && (() => {
            const allFailed = publishResult.publishedCount === 0 && publishResult.failedCount > 0;
            const partialSuccess = publishResult.publishedCount > 0 && publishResult.failedCount > 0;
            const isScheduledMode = publishResult.mode === 'customScheduled';

            const bannerTone = allFailed
              ? 'bg-rose-50/90 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/70 text-rose-900 dark:text-rose-200'
              : partialSuccess
              ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/70 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70 text-emerald-900 dark:text-emerald-200';

            const borderDivider = allFailed
              ? 'border-rose-200/70 dark:border-rose-800/60'
              : partialSuccess
              ? 'border-amber-200/70 dark:border-amber-800/60'
              : 'border-emerald-200/70 dark:border-emerald-800/60';

            const headingText = allFailed
              ? isScheduledMode
                ? 'Scheduling Failed'
                : 'Publishing Failed'
              : partialSuccess
              ? isScheduledMode
                ? 'Partially Scheduled'
                : 'Partially Published'
              : isScheduledMode
              ? 'Scheduled Successfully'
              : 'Publishing Completed';

            return (
              <div className={`p-4 rounded-lg border ${bannerTone}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    {allFailed ? (
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    ) : partialSuccess ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span>{headingText}</span>
                  </div>
                  <span className="text-xs font-medium tabular-nums">
                    {publishResult.publishedCount} succeeded · {publishResult.failedCount} failed
                  </span>
                </div>
                <div className={`mt-3 pt-2.5 border-t ${borderDivider} space-y-1.5`}>
                  {publishResult.results?.map((r, i) => (
                    <div key={i} className="text-xs flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {r.platform}: {r.channelName}
                      </span>
                      <Badge
                        variant={
                          !r.success ? 'danger' : r.status === 'SCHEDULED' ? 'brand' : 'success'
                        }
                        size="sm"
                      >
                        {!r.success
                          ? `FAILED: ${r.error}`
                          : r.status === 'SCHEDULED'
                          ? 'SCHEDULED'
                          : 'PUBLISHED'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Error Banner */}
          {publishError && (
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold">Execution Error</p>
                <p className="mt-0.5 text-rose-700 dark:text-rose-300">{publishError}</p>
              </div>
            </div>
          )}

          {/* Target Channels */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2.5">
              Target Channels & Platforms
            </label>

            {loadingChannels ? (
              <div className="flex items-center justify-center p-8 text-slate-400 gap-2 border border-slate-200/80 dark:border-slate-800 rounded-lg">
                <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                <span className="text-xs">Verifying connected channels...</span>
              </div>
            ) : channelError ? (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 text-amber-800 dark:text-amber-300 text-xs rounded-lg flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{channelError}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* FACEBOOK */}
                <div
                  onClick={() => fbChannel && handleTogglePlatform('FACEBOOK')}
                  className={`p-3 rounded-lg border transition-colors flex items-center justify-between ${
                    !fbChannel
                      ? 'opacity-50 bg-slate-50 dark:bg-navy-900/40 border-slate-200/70 dark:border-slate-800 cursor-not-allowed'
                      : selectedPlatforms.includes('FACEBOOK')
                      ? 'bg-brand-50/70 dark:bg-brand-900/20 border-brand-400 dark:border-brand-700 cursor-pointer'
                      : 'bg-white dark:bg-navy-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs text-slate-900 dark:text-white">
                        Facebook Page
                      </span>
                      <Badge variant={fbChannel ? 'success' : 'danger'} size="sm">
                        {fbChannel ? 'Connected' : 'Not in Buffer'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {fbChannel ? fbChannel.name : 'Connect in Buffer dashboard'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes('FACEBOOK') && Boolean(fbChannel)}
                    disabled={!fbChannel}
                    readOnly
                    className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-0"
                  />
                </div>

                {/* INSTAGRAM */}
                <div
                  onClick={() => igChannel && handleTogglePlatform('INSTAGRAM')}
                  className={`p-3 rounded-lg border transition-colors flex items-center justify-between ${
                    !igChannel
                      ? 'opacity-50 bg-slate-50 dark:bg-navy-900/40 border-slate-200/70 dark:border-slate-800 cursor-not-allowed'
                      : selectedPlatforms.includes('INSTAGRAM')
                      ? 'bg-brand-50/70 dark:bg-brand-900/20 border-brand-400 dark:border-brand-700 cursor-pointer'
                      : 'bg-white dark:bg-navy-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs text-slate-900 dark:text-white">
                        Instagram Profile
                      </span>
                      <Badge variant={igChannel ? 'success' : 'danger'} size="sm">
                        {igChannel ? 'Connected' : 'Not in Buffer'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {igChannel ? igChannel.name : 'Connect in Buffer dashboard'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes('INSTAGRAM') && Boolean(igChannel)}
                    disabled={!igChannel}
                    readOnly
                    className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-0"
                  />
                </div>

                {/* LINKEDIN */}
                <div
                  onClick={() => liChannel && handleTogglePlatform('LINKEDIN')}
                  className={`p-3 rounded-lg border transition-colors flex items-center justify-between ${
                    !liChannel
                      ? 'opacity-50 bg-slate-50 dark:bg-navy-900/40 border-slate-200/70 dark:border-slate-800 cursor-not-allowed'
                      : selectedPlatforms.includes('LINKEDIN')
                      ? 'bg-brand-50/70 dark:bg-brand-900/20 border-brand-400 dark:border-brand-700 cursor-pointer'
                      : 'bg-white dark:bg-navy-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs text-slate-900 dark:text-white">
                        LinkedIn Profile
                      </span>
                      <Badge variant={liChannel ? 'success' : 'warning'} size="sm">
                        {liChannel ? 'Connected' : 'Not Configured'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {liChannel ? liChannel.name : 'Not connected in platform'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes('LINKEDIN') && Boolean(liChannel)}
                    disabled={!liChannel}
                    readOnly
                    className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-0"
                  />
                </div>

                {/* YOUTUBE (Truthful Unconnected) */}
                <div className="p-3 rounded-lg border bg-slate-50 dark:bg-navy-900/40 border-slate-200/70 dark:border-slate-800 opacity-50 flex items-center justify-between cursor-not-allowed">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs text-slate-700 dark:text-slate-300">
                        YouTube
                      </span>
                      <Badge variant="default" size="sm">
                        Unavailable
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">
                      Requires direct Google OAuth channel
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    disabled
                    checked={false}
                    readOnly
                    className="rounded opacity-40"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Publishing Schedule */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2.5">
              Publishing Schedule
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('shareNow')}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  mode === 'shareNow'
                    ? 'bg-brand-50/80 dark:bg-brand-900/25 border-brand-400 dark:border-brand-700 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-navy-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Share2 className="w-3.5 h-3.5 text-brand-500" />
                  <span>Publish Now</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Post immediately to selected social channels
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('customScheduled')}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  mode === 'customScheduled'
                    ? 'bg-brand-50/80 dark:bg-brand-900/25 border-brand-400 dark:border-brand-700 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-navy-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-brand-500" />
                  <span>Schedule Later</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Queue with a specific publication date & time
                </p>
              </button>
            </div>

            {mode === 'customScheduled' && (
              <div className="mt-3">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1.5">
                  Select Date and Time (Local)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000 + 60000)
                    .toISOString()
                    .slice(0, 16)}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full h-9 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50/70 dark:bg-navy-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose} disabled={publishing}>
            {publishResult ? 'Close' : 'Cancel'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handlePublish}
            isLoading={publishing}
            disabled={publishing || selectedPlatforms.length === 0}
          >
            {publishing
              ? 'Publishing...'
              : mode === 'shareNow'
              ? 'Confirm & Publish'
              : 'Schedule via Buffer'}
          </Button>
        </div>
      </div>
    </div>
  );
};
