import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Save,
  Send,
  Wand2,
  RefreshCw,
  Hash,
  AlertCircle,
  CheckCircle,
  Layers,
  ArrowRight,
  Info,
  CheckSquare,
  Square,
  ExternalLink,
  Globe,
  FileText,
  Film,
} from 'lucide-react';
import { useContentStore } from '../store/contentStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { MediaUploader } from '../components/common/MediaUploader';
import { PLATFORMS } from '../utils/platforms';
import { aiService } from '../services/aiService';
import { aiApi } from '../services/aiApi';
import { PostKaroMark } from '../components/common/PostKaroLogo';
import { FormattedText, stripMarkdownForSocial } from '../components/common/FormattedText';

export const ContentStudioPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentEditingItem = useContentStore((state) => state.currentEditingItem);
  const saveDraft = useContentStore((state) => state.saveDraft);
  const submitForReview = useContentStore((state) => state.submitForReview);

  // Form State
  const [contentId, setContentId] = useState(null);
  const [title, setTitle] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['linkedin', 'instagram']);
  const [activePlatformTab, setActivePlatformTab] = useState('linkedin');
  const [media, setMedia] = useState([]);
  
  // Platform specific data store: { [platformId]: { caption, description, subject, hashtags } }
  const [platformData, setPlatformData] = useState({});

  // AI loading indicators per action
  const [aiLoading, setAiLoading] = useState({
    generate: false,
    rewrite: false,
    improve: false,
    hashtags: false,
  });

  // AI Multi-Platform Generator state
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiForm, setAiForm] = useState({
    topic: '',
    campaignObjective: 'Brand Authority & Engagement',
    targetAudience: 'Enterprise Tech Leaders & Engineers',
    tone: 'professional',
    useResearch: false,
    additionalInstructions: '',
  });
  const [aiGeneratingAll, setAiGeneratingAll] = useState(false);
  const [researchFindings, setResearchFindings] = useState(null);

  const handleOpenAiModal = () => {
    setAiForm((prev) => ({
      ...prev,
      topic: title.trim() || prev.topic,
    }));
    setIsAiModalOpen(true);
  };

  const handleRunAiGeneration = async () => {
    if (!aiForm.topic.trim()) {
      showNotification('warning', 'Please provide a topic or theme to guide AI generation.');
      return;
    }
    setAiGeneratingAll(true);
    try {
      const response = await aiApi.generateContent({
        topic: aiForm.topic.trim(),
        campaignObjective: aiForm.campaignObjective,
        targetAudience: aiForm.targetAudience,
        tone: aiForm.tone,
        platforms: selectedPlatforms.map((p) => p.toUpperCase()),
        useResearch: aiForm.useResearch,
        additionalInstructions: aiForm.additionalInstructions,
      });

      const data = response.data;
      if (data) {
        if (!title.trim() && data.title) {
          setTitle(data.title);
        }
        if (data.research && data.research.used) {
          setResearchFindings(data.research);
        }
        if (data.platformData) {
          setPlatformData((prev) => ({
            ...prev,
            ...data.platformData,
          }));
        }
        setIsAiModalOpen(false);
        showNotification(
          'success',
          `Generated multi-platform content across ${selectedPlatforms.length} platform(s)!`
        );
      }
    } catch (err) {
      showNotification('error', 'AI generation encountered an error.');
    } finally {
      setAiGeneratingAll(false);
    }
  };

  // Feedback notifications
  const [notification, setNotification] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize or load editing item or state passed via navigation
  useEffect(() => {
    if (location.state?.fromAssistant) {
      const fromAI = location.state.fromAssistant;
      setTitle(fromAI.title || 'AI Generated Campaign');
      const plats = fromAI.platforms?.length ? fromAI.platforms : ['linkedin'];
      setSelectedPlatforms(plats);
      setActivePlatformTab(plats[0]);
      
      const cleaned = stripMarkdownForSocial(fromAI.content || '');
      const initialPlatformData = {};
      plats.forEach((p) => {
        initialPlatformData[p] = {
          caption: cleaned.caption,
          hashtags: fromAI.hashtags || cleaned.hashtags || '#PostKaro #SocialMedia #CreatorWorkflow',
          description: '',
          subject: fromAI.title || '',
        };
      });
      setPlatformData(initialPlatformData);
      return;
    }

    if (currentEditingItem) {
      setContentId(currentEditingItem.id);
      setTitle(currentEditingItem.title || '');
      const plats = currentEditingItem.platforms || ['linkedin'];
      setSelectedPlatforms(plats);
      setActivePlatformTab(plats[0] || 'linkedin');
      setMedia(currentEditingItem.media || []);
      setPlatformData(currentEditingItem.platformData || {});
    } else {
      // Default initial state for a new draft (no ID until saved in PostgreSQL)
      setContentId(null);
      setTitle('');
      setSelectedPlatforms(['linkedin', 'instagram']);
      setActivePlatformTab('linkedin');
      setMedia([]);
      setPlatformData({
        linkedin: {
          caption: '',
          hashtags: PLATFORMS.find((p) => p.id === 'linkedin')?.defaultHashtags || '',
          description: '',
          subject: '',
        },
        instagram: {
          caption: '',
          hashtags: PLATFORMS.find((p) => p.id === 'instagram')?.defaultHashtags || '',
          description: '',
          subject: '',
        },
      });
    }
  }, [currentEditingItem, location.state]);

  // Update active platform tab if current tab is deselected
  useEffect(() => {
    if (selectedPlatforms.length > 0 && !selectedPlatforms.includes(activePlatformTab)) {
      setActivePlatformTab(selectedPlatforms[0]);
    }
  }, [selectedPlatforms, activePlatformTab]);

  // Platform selection toggling
  const togglePlatform = (platformId) => {
    if (selectedPlatforms.includes(platformId)) {
      if (selectedPlatforms.length === 1) {
        showNotification('warning', 'At least one platform must remain selected.');
        return;
      }
      setSelectedPlatforms(selectedPlatforms.filter((id) => id !== platformId));
    } else {
      setSelectedPlatforms([...selectedPlatforms, platformId]);
      // Ensure platformData has default structure
      if (!platformData[platformId]) {
        const platDef = PLATFORMS.find((p) => p.id === platformId);
        setPlatformData((prev) => ({
          ...prev,
          [platformId]: {
            caption: '',
            hashtags: platDef?.defaultHashtags || '',
            description: '',
            subject: '',
          },
        }));
      }
      setActivePlatformTab(platformId);
    }
  };

  const handleSelectAllPlatforms = () => {
    if (selectedPlatforms.length === PLATFORMS.length) {
      // Keep only default
      setSelectedPlatforms(['linkedin']);
      setActivePlatformTab('linkedin');
    } else {
      const allIds = PLATFORMS.map((p) => p.id);
      setSelectedPlatforms(allIds);
      // Ensure data exists for all
      const updated = { ...platformData };
      allIds.forEach((id) => {
        if (!updated[id]) {
          const platDef = PLATFORMS.find((p) => p.id === id);
          updated[id] = {
            caption: '',
            hashtags: platDef?.defaultHashtags || '',
            description: '',
            subject: '',
          };
        }
      });
      setPlatformData(updated);
    }
  };

  // Helper for current platform fields
  const currentPlatformInfo = PLATFORMS.find((p) => p.id === activePlatformTab) || PLATFORMS[0];
  const currentData = platformData[activePlatformTab] || {
    caption: '',
    description: '',
    subject: '',
    hashtags: '',
  };

  const handleFieldChange = (field, value) => {
    setPlatformData((prev) => ({
      ...prev,
      [activePlatformTab]: {
        ...(prev[activePlatformTab] || {}),
        [field]: value,
      },
    }));
  };

  // AI Assistant helpers
  const handleAIGenerateCaption = async () => {
    if (!title.trim()) {
      showNotification('warning', 'Please enter a Campaign Title first to guide AI generation.');
      return;
    }
    setAiLoading((prev) => ({ ...prev, generate: true }));
    try {
      const generated = await aiService.generateCaption({
        title,
        platform: activePlatformTab,
      });
      handleFieldChange('caption', generated);
      showNotification('success', `AI caption generated for ${currentPlatformInfo.name}!`);
    } finally {
      setAiLoading((prev) => ({ ...prev, generate: false }));
    }
  };

  const handleAIRewrite = async () => {
    if (!currentData.caption?.trim()) {
      showNotification('warning', 'Please write or generate a caption first before rewriting.');
      return;
    }
    setAiLoading((prev) => ({ ...prev, rewrite: true }));
    try {
      const rewritten = await aiService.rewriteCaption({
        caption: currentData.caption,
      });
      handleFieldChange('caption', rewritten);
      showNotification('success', 'Caption rewritten for maximum clarity and engagement.');
    } finally {
      setAiLoading((prev) => ({ ...prev, rewrite: false }));
    }
  };

  const handleAIImprove = async () => {
    if (!currentData.caption?.trim()) {
      showNotification('warning', 'Please write or generate a caption first to improve.');
      return;
    }
    setAiLoading((prev) => ({ ...prev, improve: true }));
    try {
      const improved = await aiService.improveCaption({
        caption: currentData.caption,
      });
      handleFieldChange('caption', improved);
      showNotification('success', 'Applied enterprise hook and structured takeaways.');
    } finally {
      setAiLoading((prev) => ({ ...prev, improve: false }));
    }
  };

  const handleAIGenerateHashtags = async () => {
    setAiLoading((prev) => ({ ...prev, hashtags: true }));
    try {
      const tags = await aiService.generateHashtags({
        title: title || 'PostKaro Social Campaign',
        platform: activePlatformTab,
      });
      handleFieldChange('hashtags', tags);
      showNotification('success', 'Targeted enterprise hashtags generated!');
    } finally {
      setAiLoading((prev) => ({ ...prev, hashtags: false }));
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!title.trim()) {
      errors.title = 'Content title is required';
    }
    if (selectedPlatforms.length === 0) {
      errors.platforms = 'Please select at least one platform';
    }

    // Check if at least one selected platform has a caption or subject
    const hasAnyContent = selectedPlatforms.some((pid) => {
      const p = platformData[pid];
      return p && (p.caption?.trim() || p.subject?.trim() || p.description?.trim());
    });

    if (!hasAnyContent) {
      errors.content = 'Please enter captions or copy for your selected platforms';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submission actions
  const handleSaveDraft = async () => {
    if (isSaving || isSubmitting) return;
    if (!title.trim()) {
      setFormErrors({ title: 'Please provide a title before saving draft' });
      return;
    }
    const item = {
      id: contentId || undefined,
      title: title.trim(),
      platforms: selectedPlatforms,
      media,
      platformData,
    };
    setIsSaving(true);
    try {
      const saved = await saveDraft(item);
      if (saved?.id) setContentId(saved.id);
      showNotification('success', 'Draft successfully saved to PostgreSQL!');
    } catch (err) {
      showNotification('warning', err.userMessage || 'Failed to save draft.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (isSubmitting || isSaving) return;
    if (!validateForm()) {
      showNotification('warning', 'Please resolve the highlighted validation errors.');
      return;
    }
    const item = {
      id: contentId || undefined,
      title: title.trim(),
      platforms: selectedPlatforms,
      media,
      platformData,
    };
    setIsSubmitting(true);
    try {
      const saved = await saveDraft(item);
      const targetId = saved?.id || contentId;
      if (!targetId) {
        throw new Error('Failed to obtain saved content ID');
      }
      setContentId(targetId);
      await submitForReview(targetId);
      showNotification('success', 'Submitted for Admin Review! Redirecting to content dashboard...');
      setTimeout(() => {
        navigate('/content');
      }, 1200);
    } catch (err) {
      showNotification('warning', err.userMessage || err.message || 'Failed to submit for review.');
      setIsSubmitting(false);
    }
  };

  const statusBadgeVariant = (() => {
    switch (currentEditingItem?.status?.toLowerCase()) {
      case 'approved':
      case 'published':
        return 'success';
      case 'pending_review':
        return 'warning';
      case 'rejected':
      case 'failed':
        return 'danger';
      default:
        return 'default';
    }
  })();

  const statusLabel = currentEditingItem?.status
    ? currentEditingItem.status.replace('_', ' ')
    : 'Draft';

  const primaryPreviewMedia = media[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-surface-md border text-xs font-medium animate-surface-in ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200'
              : notification.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header & Actions */}
      <PageHeader
        title="Content Studio"
        subtitle="Create and manage social media content, newsletter copy, and CDN media assets."
        meta={
          <div className="hidden md:flex items-center gap-2">
            <Badge variant={statusBadgeVariant} size="sm" className="capitalize">
              {statusLabel}
            </Badge>
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
              v{currentEditingItem?.contentVersion || 1}
            </span>
          </div>
        }
        actions={
          <>
            <Button variant="brandLight" size="sm" onClick={handleOpenAiModal}>
              <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" />
              AI Auto-Generate
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              disabled={isSaving || isSubmitting}
              isLoading={isSaving}
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Save Draft'}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleSubmitForReview}
              disabled={isSubmitting || isSaving}
              isLoading={isSubmitting}
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </>
        }
      />

      {/* Rejection Alert */}
      {currentEditingItem?.status === 'rejected' && currentEditingItem.rejectionReason && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-rose-800 dark:text-rose-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Admin Rejection Feedback</span>
          </div>
          <p className="text-rose-700 dark:text-rose-300 pl-6">
            "{currentEditingItem.rejectionReason}"
          </p>
        </div>
      )}

      {/* Balanced Two-Column Studio Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Authoring & Media */}
        <div className="xl:col-span-7 space-y-6 min-w-0">
          {/* Campaign Details & Platform Selector */}
          <Card>
            <CardContent className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Campaign / Post Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: null }));
                  }}
                  placeholder="e.g. Scalable Microservices Architecture for Enterprise Pipelines"
                  className={`w-full h-10 px-3.5 text-sm bg-white dark:bg-navy-900 border rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors ${
                    formErrors.title ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                />
                {formErrors.title && (
                  <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1">{formErrors.title}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Platforms <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleSelectAllPlatforms}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 hover:underline flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 rounded px-1"
                  >
                    {selectedPlatforms.length === PLATFORMS.length ? (
                      <>
                        <CheckSquare className="w-3.5 h-3.5" /> Deselect All
                      </>
                    ) : (
                      <>
                        <Square className="w-3.5 h-3.5" /> Select All ({PLATFORMS.length})
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PLATFORMS.map((platform) => {
                    const isSelected = selectedPlatforms.includes(platform.id);
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => togglePlatform(platform.id)}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-md border text-left text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#397A67]/30 dark:focus-visible:ring-[#D5F36A]/30 ${
                          isSelected
                            ? 'border-[#397A67]/60 dark:border-[#D5F36A]/60 bg-[#F2F7F4] dark:bg-[#D5F36A]/10 text-[#102C2A] dark:text-[#D5F36A] font-semibold shadow-surface'
                            : 'border-[#E5E8DE] dark:border-[#303A49] bg-white dark:bg-[#202633] text-[#202725] dark:text-[#A6B0BE] font-medium hover:border-[#397A67]/40 hover:bg-[#F6F5EF] dark:hover:border-[#D5F36A]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PlatformIcon platform={platform.id} size="sm" />
                          <span className="truncate">{platform.name}</span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                            isSelected
                              ? 'bg-postkaro-gradient border-[#102C2A]/40 text-white'
                              : 'bg-white dark:bg-[#1E2430] border-[#E5E8DE] dark:border-[#303A49]'
                          }`}
                        >
                          {isSelected && <CheckCircle className="w-3 h-3 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {formErrors.platforms && (
                  <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1">{formErrors.platforms}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Platform-Specific Copy Editor */}
          <Card>
            <CardHeader className="border-b-0 pb-0">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle>Channel Copy Editor</CardTitle>
                  <CardDescription>
                    Customize captions, subject lines, and tags per selected channel
                  </CardDescription>
                </div>
                {formErrors.content && (
                  <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.content}
                  </span>
                )}
              </div>

              {/* Platform Tabs */}
              <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 mt-4 overflow-x-auto">
                {selectedPlatforms.map((pid) => {
                  const p = PLATFORMS.find((item) => item.id === pid);
                  if (!p) return null;
                  const isActive = activePlatformTab === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setActivePlatformTab(pid)}
                      className={`px-3.5 py-2.5 text-xs border-b-2 transition-colors shrink-0 flex items-center gap-2 rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#655CC9]/30 ${
                        isActive
                          ? 'border-[#084CAF] dark:border-[#655CC9] bg-[#EEF2FF]/70 dark:bg-[#655CC9]/15 text-[#084CAF] dark:text-indigo-200 font-semibold'
                          : 'border-transparent text-slate-600 dark:text-slate-400 font-medium hover:text-slate-900 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-navy-800/40'
                      }`}
                    >
                      <PlatformIcon platform={pid} size="sm" />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            {/* Visually Secondary AI Assistant Toolbar */}
            <div className="px-5 py-2.5 bg-slate-50 dark:bg-navy-900/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" />
                <span>AI Content Assistant</span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="brandLight"
                  size="xs"
                  onClick={handleOpenAiModal}
                  title="Generate tailored copy across all selected platforms"
                >
                  <Sparkles className="w-3 h-3 text-[#0F766E] dark:text-teal-400" />
                  Generate All
                </Button>

                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleAIGenerateCaption}
                  isLoading={aiLoading.generate}
                  className="hover:border-brand-400 hover:bg-[#EFF4F9]/60 hover:text-[#0F2744]"
                >
                  <Sparkles className="w-3 h-3 text-brand-500" />
                  Generate Copy
                </Button>

                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleAIRewrite}
                  isLoading={aiLoading.rewrite}
                  className="hover:border-brand-400 hover:bg-[#EFF4F9]/60 hover:text-[#0F2744]"
                >
                  <RefreshCw className="w-3 h-3 text-slate-600 dark:text-slate-400" />
                  Rewrite
                </Button>

                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleAIImprove}
                  isLoading={aiLoading.improve}
                  className="hover:border-brand-400 hover:bg-[#EFF4F9]/60 hover:text-[#0F2744]"
                >
                  <Wand2 className="w-3 h-3 text-[#0F766E] dark:text-teal-400" />
                  Improve
                </Button>

                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleAIGenerateHashtags}
                  isLoading={aiLoading.hashtags}
                  className="hover:border-brand-400 hover:bg-[#EFF4F9]/60 hover:text-[#0F2744]"
                >
                  <Hash className="w-3 h-3 text-brand-500" />
                  Hashtags
                </Button>
              </div>
            </div>

            <CardContent className="pt-5 space-y-4">
              {researchFindings && researchFindings.used && (
                <div className="p-3.5 rounded-lg bg-brand-50/60 dark:bg-brand-900/20 border border-brand-200/80 dark:border-brand-800/60 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      Live Research Insights (Tavily)
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Query: "{researchFindings.query}"
                    </span>
                  </div>
                  {researchFindings.summary && (
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {researchFindings.summary}
                    </p>
                  )}
                  {researchFindings.sources && researchFindings.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-brand-200/50 dark:border-brand-800/50">
                      <span className="text-[11px] font-medium text-slate-500">Sources:</span>
                      {researchFindings.sources.slice(0, 3).map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5 truncate max-w-[200px]"
                        >
                          <span>{s.title}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="p-3 rounded-md bg-slate-50 dark:bg-navy-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span>{currentPlatformInfo.tip}</span>
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums shrink-0">
                  Max {currentPlatformInfo.maxChars.toLocaleString()} chars
                </span>
              </div>

              {currentPlatformInfo.hasSubject && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {currentPlatformInfo.subjectLabel || 'Subject / Headline'}
                  </label>
                  <input
                    type="text"
                    value={currentData.subject || ''}
                    onChange={(e) => handleFieldChange('subject', e.target.value)}
                    placeholder="Enter subject line or article headline..."
                    className="w-full h-9 px-3 text-sm bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {currentPlatformInfo.name} Caption
                  </label>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      (currentData.caption?.length || 0) > currentPlatformInfo.maxChars
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {currentData.caption?.length || 0} / {currentPlatformInfo.maxChars} chars
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={currentData.caption || ''}
                  onChange={(e) => {
                    handleFieldChange('caption', e.target.value);
                    if (formErrors.content) setFormErrors((prev) => ({ ...prev, content: null }));
                  }}
                  placeholder={`Write caption for ${currentPlatformInfo.name}...`}
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 leading-relaxed transition-colors"
                />
              </div>

              {currentPlatformInfo.hasDescription && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {currentPlatformInfo.descriptionLabel || 'Detailed Description'}
                  </label>
                  <textarea
                    rows={5}
                    value={currentData.description || ''}
                    onChange={(e) => {
                      handleFieldChange('description', e.target.value);
                      if (formErrors.content) setFormErrors((prev) => ({ ...prev, content: null }));
                    }}
                    placeholder={`Detailed content for ${currentPlatformInfo.name}...`}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 leading-relaxed transition-colors"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    Hashtags & SEO Tags
                  </label>
                  <button
                    type="button"
                    onClick={handleAIGenerateHashtags}
                    className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 rounded px-1"
                  >
                    Auto-generate
                  </button>
                </div>
                <input
                  type="text"
                  value={currentData.hashtags || ''}
                  onChange={(e) => handleFieldChange('hashtags', e.target.value)}
                  placeholder="#PostKaro #SocialMedia #ContentCreation"
                  className="w-full h-9 px-3 bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono text-xs transition-colors"
                />
              </div>
            </CardContent>

            <CardFooter>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {selectedPlatforms.length} platform(s) configured
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSaveDraft}
                  disabled={isSaving || isSubmitting}
                  isLoading={isSaving}
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? 'Saving...' : 'Save Draft'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitForReview}
                  disabled={isSubmitting || isSaving}
                  isLoading={isSubmitting}
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                </Button>
              </div>
            </CardFooter>
          </Card>

          {/* Media Assets */}
          <Card>
            <CardHeader>
              <CardTitle>Media Assets</CardTitle>
              <CardDescription>
                Attach images or video assets hosted on Cloudinary CDN
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MediaUploader media={media} onMediaChange={setMedia} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Preview & Content Information */}
        <div className="xl:col-span-5 space-y-6 xl:sticky xl:top-20 min-w-0">
          {/* Live Preview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>Live Preview</CardTitle>
                <CardDescription>Channel rendering preview</CardDescription>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {selectedPlatforms.map((pid) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setActivePlatformTab(pid)}
                    className={`rounded-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
                      activePlatformTab === pid
                        ? 'ring-2 ring-[#0F2744] dark:ring-brand-500 ring-offset-1 dark:ring-offset-navy-850'
                        : 'hover:ring-1 hover:ring-slate-300 dark:hover:ring-slate-600'
                    }`}
                    title={`Preview ${pid}`}
                  >
                    <PlatformIcon platform={pid} size="sm" />
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="space-y-3.5">
              {/* Post Frame */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/60 p-4 space-y-3 shadow-surface">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PostKaroMark className="w-8 h-8" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#202725] dark:text-[#F4F6F8] truncate">
                        PostKaro
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {currentPlatformInfo.name} · Preview
                      </div>
                    </div>
                  </div>
                  <PlatformIcon platform={activePlatformTab} size="sm" />
                </div>

                {currentPlatformInfo.hasSubject && currentData.subject && (
                  <h4 className="text-sm font-display font-semibold text-slate-900 dark:text-white leading-snug">
                    {currentData.subject}
                  </h4>
                )}

                <div className="text-xs text-[#202725] dark:text-[#F4F6F8] leading-relaxed">
                  {currentData.caption?.trim() ? (
                    <FormattedText text={currentData.caption} />
                  ) : (
                    <span className="text-[#65736D] dark:text-[#A6B0BE] italic">
                      Start writing your {currentPlatformInfo.name} copy to see a live preview here...
                    </span>
                  )}
                </div>

                {currentPlatformInfo.hasDescription && currentData.description?.trim() && (
                  <div className="text-xs text-[#65736D] dark:text-[#A6B0BE] leading-relaxed pt-2 border-t border-[#E5E8DE] dark:border-[#303A49]">
                    <FormattedText text={currentData.description} />
                  </div>
                )}

                {currentData.hashtags?.trim() && (
                  <div className="text-xs font-medium text-[#397A67] dark:text-[#D5F36A] break-words">
                    {currentData.hashtags}
                  </div>
                )}

                {primaryPreviewMedia && (
                  <div className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-navy-950 aspect-video flex items-center justify-center">
                    {primaryPreviewMedia.type === 'image' ? (
                      <img
                        src={primaryPreviewMedia.secureUrl || primaryPreviewMedia.url}
                        alt={primaryPreviewMedia.name}
                        className="w-full h-full object-cover"
                      />
                    ) : primaryPreviewMedia.type === 'video' ? (
                      <div className="flex flex-col items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                        <Film className="w-6 h-6" />
                        <span className="truncate max-w-[220px]">{primaryPreviewMedia.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                        <FileText className="w-6 h-6" />
                        <span className="truncate max-w-[220px]">{primaryPreviewMedia.name}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Content Information */}
          <Card>
            <CardHeader>
              <CardTitle>Content Information</CardTitle>
              <CardDescription>Record metadata & active configuration</CardDescription>
            </CardHeader>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              <div className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Title</span>
                <span className="font-medium text-slate-900 dark:text-white truncate text-right">
                  {title.trim() || 'Untitled Draft'}
                </span>
              </div>

              <div className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Platforms</span>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {selectedPlatforms.map((pid) => (
                    <PlatformIcon key={pid} platform={pid} size="sm" />
                  ))}
                </div>
              </div>

              <div className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Status</span>
                <Badge variant={statusBadgeVariant} size="sm" className="capitalize">
                  {statusLabel}
                </Badge>
              </div>

              <div className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Last Saved</span>
                <span className="text-slate-700 dark:text-slate-300 tabular-nums text-right">
                  {currentEditingItem?.updatedAt
                    ? `${new Date(currentEditingItem.updatedAt).toLocaleDateString()} · v${currentEditingItem.contentVersion || 1}`
                    : 'Not saved yet'}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* AI Multi-Platform Generator Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => !aiGeneratingAll && setIsAiModalOpen(false)}
        title="AI Multi-Platform Content Generator"
        description="Generate tailored enterprise copy across all selected channels simultaneously."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Topic or Theme <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={aiForm.topic}
              onChange={(e) => setAiForm({ ...aiForm, topic: e.target.value })}
              placeholder="e.g. Distributed Consensus in Cloud-Native Microservices"
              className="w-full h-9 px-3 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Content Tone
              </label>
              <select
                value={aiForm.tone}
                onChange={(e) => setAiForm({ ...aiForm, tone: e.target.value })}
                className="w-full h-9 px-3 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="professional">Professional & Technical</option>
                <option value="thought_leader">Executive Thought Leader</option>
                <option value="casual">Engaging & Community</option>
                <option value="technical">Deep Technical Architecture</option>
                <option value="inspiring">Visionary & Inspiring</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Campaign Objective
              </label>
              <input
                type="text"
                value={aiForm.campaignObjective}
                onChange={(e) => setAiForm({ ...aiForm, campaignObjective: e.target.value })}
                placeholder="e.g. Brand Authority, Lead Generation"
                className="w-full h-9 px-3 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Audience
            </label>
            <input
              type="text"
              value={aiForm.targetAudience}
              onChange={(e) => setAiForm({ ...aiForm, targetAudience: e.target.value })}
              placeholder="e.g. Enterprise CTOs, Engineering VPs, Solutions Architects"
              className="w-full h-9 px-3 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="p-3 rounded-md bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <div>
                <span className="font-semibold text-slate-900 dark:text-white block">
                  Enable Real-Time Web Research
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ground copy in latest benchmarks via Tavily Search API.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={aiForm.useResearch}
              onChange={(e) => setAiForm({ ...aiForm, useResearch: e.target.checked })}
              className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Additional Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={aiForm.additionalInstructions}
              onChange={(e) => setAiForm({ ...aiForm, additionalInstructions: e.target.value })}
              placeholder="e.g. Emphasize zero-trust and cite latency reduction metrics..."
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-slate-500 text-[11px]">
              Generating for <strong className="text-slate-700 dark:text-slate-300">{selectedPlatforms.length}</strong> platform(s): {selectedPlatforms.join(', ')}
            </span>
            <div className="flex items-center gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAiModalOpen(false)}
                disabled={aiGeneratingAll}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRunAiGeneration}
                isLoading={aiGeneratingAll}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate All Platforms
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};