import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  TrendingUp,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Info,
  Globe,
  AlertCircle,
  X,
} from 'lucide-react';
import { MOCK_TRENDS } from '../services/mockData';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { aiApi } from '../services/aiApi';

const INDUSTRIES = [
  'All Industries',
  'Artificial Intelligence',
  'Cybersecurity',
  'Cloud & Infrastructure',
  'Software Engineering',
  'Data & Analytics',
];

const RELEVANCE_OPTIONS = ['All Priorities', 'High Priority', 'Medium Priority'];

export const TrendDiscoveryPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');
  const [selectedRelevance, setSelectedRelevance] = useState('All Priorities');
  const [expandedTrendId, setExpandedTrendId] = useState(null);

  const [liveResearchQuery, setLiveResearchQuery] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [liveResearchResult, setLiveResearchResult] = useState(null);
  const [liveIdeas, setLiveIdeas] = useState([]);
  const [researchError, setResearchError] = useState(null);

  const handleLiveResearch = async (e) => {
    e?.preventDefault();
    const query = (liveResearchQuery || searchQuery).trim();
    if (!query) return;

    setIsResearching(true);
    setResearchError(null);
    try {
      const [resResult, ideasResult] = await Promise.allSettled([
        aiApi.conductResearch({ query, maxResults: 3 }),
        aiApi.generateIdeas({ topic: query, count: 3 }),
      ]);

      let hasAnySuccess = false;
      if (resResult.status === 'fulfilled' && resResult.value?.data) {
        setLiveResearchResult(resResult.value.data);
        hasAnySuccess = true;
      }
      if (ideasResult.status === 'fulfilled' && ideasResult.value?.data?.ideas) {
        setLiveIdeas(ideasResult.value.data.ideas);
        hasAnySuccess = true;
      }
      if (!hasAnySuccess) {
        setResearchError('Unable to fetch live research results. Please verify backend connectivity and try again.');
      }
    } catch (err) {
      console.warn('Live research failed:', err);
      setResearchError(err?.userMessage || err?.message || 'Live research request failed.');
    } finally {
      setIsResearching(false);
    }
  };

  const filteredTrends = useMemo(() => {
    return MOCK_TRENDS.filter((trend) => {
      const matchesSearch =
        trend.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trend.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trend.keyTags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesIndustry =
        selectedIndustry === 'All Industries' || trend.industry === selectedIndustry;

      const matchesRelevance =
        selectedRelevance === 'All Priorities' || trend.relevance === selectedRelevance;

      return matchesSearch && matchesIndustry && matchesRelevance;
    });
  }, [searchQuery, selectedIndustry, selectedRelevance]);

  const toggleExpand = (id) => {
    setExpandedTrendId(expandedTrendId === id ? null : id);
  };

  const handleUseIdea = (ideaTitle, trend) => {
    navigate('/studio', {
      state: {
        fromAssistant: {
          title: ideaTitle,
          platforms: ['linkedin', 'website_newsletter'],
          content: `In response to recent shifts in ${trend.industry} regarding ${trend.topic}, modern teams must reconsider their strategic roadmap.\n\nKey takeaways from PostKaro:\n- Prioritize resiliency and high-trust standards.\n- Automate routine operational pipelines.\n- Continuously measure impact and audience momentum.`,
        },
      },
    });
  };

  const selectedTrend =
    filteredTrends.find((t) => t.id === expandedTrendId) || filteredTrends[0] || null;

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedIndustry !== 'All Industries' ||
    selectedRelevance !== 'All Priorities';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedIndustry('All Industries');
    setSelectedRelevance('All Priorities');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <PageHeader
        title="Trend Discovery"
        subtitle="Discover relevant topics, monitor curated sample signals, and run live AI research."
        meta={
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] text-[11px] font-medium text-[#65736D] dark:text-[#A6B0BE]">
            <Info className="w-3.5 h-3.5 text-[#397A67] dark:text-[#D5F36A]" />
            <span>Sample Feed + Live Web Research</span>
          </span>
        }
      />

      {/* Live AI Research Panel */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-[#F2F7F4] dark:bg-[#75C69A]/15 border border-[#397A67]/20 dark:border-[#75C69A]/30 flex items-center justify-center text-[#397A67] dark:text-[#75C69A] shrink-0 mt-0.5">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xs sm:text-sm font-semibold text-[#202725] dark:text-[#F4F6F8]">
                  Live AI Market Research
                </h2>
                <Badge variant="success" size="sm">
                  Tavily Live Search
                </Badge>
              </div>
              <p className="text-xs text-[#65736D] dark:text-[#A6B0BE] mt-0.5">
                Query real-time web signals and generate campaign angles directly into Content Studio.
              </p>
            </div>
          </div>

          <form onSubmit={handleLiveResearch} className="flex items-center gap-2 w-full lg:w-auto">
            <input
              type="text"
              value={liveResearchQuery}
              onChange={(e) => setLiveResearchQuery(e.target.value)}
              placeholder="Enter a topic or keyword to research..."
              className="flex-1 lg:w-72 h-9 px-3 text-xs bg-[#F6F5EF] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] rounded-md text-[#202725] dark:text-[#F4F6F8] placeholder-[#65736D] dark:placeholder-[#7D8999] focus:outline-none focus:ring-2 focus:ring-[#397A67]/25 dark:focus:ring-[#D5F36A]/25 focus:border-[#397A67] dark:focus:border-[#D5F36A]"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isResearching}
              disabled={!(liveResearchQuery || searchQuery).trim() || isResearching}
              className="shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isResearching ? 'Researching...' : 'Research Topic'}</span>
            </Button>
          </form>
        </div>

        {researchError && (
          <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{researchError}</span>
          </div>
        )}

        {(liveResearchResult || liveIdeas.length > 0) && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="success" size="sm">
                Live AI Research Output
              </Badge>
              {liveResearchResult?.query && (
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  Query: "{liveResearchResult.query}"
                </span>
              )}
            </div>

            {liveResearchResult?.summary && (
              <p className="text-[#202725] dark:text-[#A6B0BE] bg-[#F6F5EF] dark:bg-[#202633] p-3.5 rounded-md border border-[#E5E8DE] dark:border-[#303A49] leading-relaxed">
                {liveResearchResult.summary}
              </p>
            )}

            {liveIdeas.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {liveIdeas.map((idea, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-md bg-white dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h4 className="font-semibold text-[#202725] dark:text-[#F4F6F8] text-xs leading-snug">
                        {idea.title}
                      </h4>
                      <p className="text-[11px] text-[#65736D] dark:text-[#A6B0BE] mt-1 line-clamp-2 leading-relaxed">
                        {idea.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/studio', {
                          state: {
                            fromAssistant: {
                              title: idea.title,
                              platforms: idea.recommendedPlatforms?.map((p) => p.toLowerCase()) || [
                                'linkedin',
                              ],
                              content: idea.description,
                            },
                          },
                        })
                      }
                      className="text-[11px] font-semibold text-[#397A67] dark:text-[#D5F36A] flex items-center gap-1 hover:underline self-start"
                    >
                      <span>Draft in Studio</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Search & Filter Bar */}
      <Card className="p-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#65736D] dark:text-[#7D8999]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sample topics, keywords, or hashtags..."
              className="w-full h-9 pl-9 pr-4 text-xs bg-[#F6F5EF] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] rounded-md text-[#202725] dark:text-[#F4F6F8] placeholder-[#65736D] dark:placeholder-[#7D8999] focus:outline-none focus:ring-2 focus:ring-[#397A67]/25 dark:focus:ring-[#D5F36A]/25 focus:border-[#397A67] dark:focus:border-[#D5F36A]"
            />
          </div>

          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              aria-label="Filter by industry"
              className="h-9 px-3 text-xs bg-white dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] rounded-md text-[#202725] dark:text-[#F4F6F8] focus:outline-none focus:ring-2 focus:ring-[#397A67]/25 dark:focus:ring-[#D5F36A]/25 font-medium"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>

            <select
              value={selectedRelevance}
              onChange={(e) => setSelectedRelevance(e.target.value)}
              aria-label="Filter by priority"
              className="h-9 px-3 text-xs bg-white dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] rounded-md text-[#202725] dark:text-[#F4F6F8] focus:outline-none focus:ring-2 focus:ring-[#397A67]/25 dark:focus:ring-[#D5F36A]/25 font-medium"
            >
              {RELEVANCE_OPTIONS.map((rel) => (
                <option key={rel} value={rel}>
                  {rel}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Split-View Trend Workspace */}
      {filteredTrends.length === 0 ? (
        <Card className="text-center py-14 px-6">
          <TrendingUp className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 mb-2.5" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No matching sample trends found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Adjust your search criteria or reset industry and priority filters.
          </p>
          {hasActiveFilters && (
            <div className="mt-4">
              <Button variant="outline" size="sm" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Curated Sample Topics Table */}
          <Card className="lg:col-span-7 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2 py-3">
              <div className="flex items-center gap-2">
                <CardTitle>Trending Topics</CardTitle>
                <Badge variant="default" size="sm">
                  Sample Data
                </Badge>
              </div>
              <span className="text-[11px] text-[#65736D] dark:text-[#7D8999] tabular-nums">
                {filteredTrends.length} of {MOCK_TRENDS.length} topics
              </span>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F5EF] dark:bg-[#202633] border-b border-[#E5E8DE] dark:border-[#303A49] text-[11px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#A6B0BE]">
                    <th className="py-2.5 px-4">Topic</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">Industry</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8DE] dark:divide-[#303A49]">
                  {filteredTrends.map((trend) => {
                    const isSelected = selectedTrend?.id === trend.id;
                    return (
                      <tr
                        key={trend.id}
                        onClick={() => toggleExpand(trend.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#F2F7F4] dark:bg-[#D5F36A]/[0.08] border-l-[3px] border-l-[#102C2A] dark:border-l-[#D5F36A]'
                            : 'hover:bg-[#F6F5EF]/80 dark:hover:bg-[#202633]/80'
                        }`}
                      >
                        <td className="py-3 px-4 max-w-[260px]">
                          <div className="text-xs font-semibold text-[#202725] dark:text-[#F4F6F8] line-clamp-1">
                            {trend.topic}
                          </div>
                          <div className="text-[11px] text-[#65736D] dark:text-[#A6B0BE] line-clamp-1 mt-0.5">
                            {trend.summary}
                          </div>
                        </td>

                        <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
                          <Badge variant="default" size="sm">
                            {trend.industry}
                          </Badge>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <Badge
                            variant={trend.relevance === 'High Priority' ? 'warning' : 'default'}
                            size="sm"
                          >
                            {trend.relevance}
                          </Badge>
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span className="text-xs font-semibold font-mono tabular-nums text-[#397A67] dark:text-[#75C69A]">
                            {trend.relevanceScore}/100
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Right: Expanded Topic Details Panel */}
          {selectedTrend && (
            <Card className="lg:col-span-5 lg:sticky lg:top-20">
              <CardHeader className="space-y-2 py-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="default" size="sm">
                      {selectedTrend.industry}
                    </Badge>
                    <Badge
                      variant={selectedTrend.relevance === 'High Priority' ? 'warning' : 'default'}
                      size="sm"
                    >
                      {selectedTrend.relevance}
                    </Badge>
                    <Badge variant="success" size="sm">
                      <TrendingUp className="w-3 h-3" />
                      {selectedTrend.growth}
                    </Badge>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums font-semibold text-[#65736D] dark:text-[#7D8999]">
                    Score: {selectedTrend.relevanceScore}/100
                  </span>
                </div>

                <div>
                  <CardTitle className="text-base leading-snug">{selectedTrend.topic}</CardTitle>
                  <p className="text-xs text-[#65736D] dark:text-[#A6B0BE] mt-1.5 leading-relaxed">
                    {selectedTrend.summary}
                  </p>
                </div>

                <a
                  href={selectedTrend.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-[#397A67] dark:text-[#D5F36A] hover:underline inline-flex items-center gap-1"
                >
                  <span>Source: {selectedTrend.source}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </CardHeader>

              <CardContent className="space-y-4 p-4">
                {/* Suggested Campaign Angles */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#7D8999] flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-[#E9A66B]" />
                      Suggested Content Angles
                    </span>
                  </div>
                  <div className="space-y-2">
                    {selectedTrend.suggestedIdeas.map((idea, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-md bg-[#F6F5EF]/80 dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] flex items-center justify-between gap-2.5"
                      >
                        <span className="text-xs font-medium text-[#202725] dark:text-[#F4F6F8] leading-snug">
                          {idea}
                        </span>
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleUseIdea(idea, selectedTrend)}
                          className="shrink-0"
                        >
                          <span>Use</span>
                          <ArrowRight className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords & Hashtags */}
                <div className="pt-3 border-t border-[#E5E8DE] dark:border-[#303A49]">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#7D8999] block mb-2">
                    Relevant Keywords & Hashtags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTrend.keyTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EFEDE4] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] text-[#65736D] dark:text-[#A6B0BE]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E8DE] dark:border-[#303A49] flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleUseIdea(selectedTrend.suggestedIdeas[0], selectedTrend)}
                    className="w-full sm:w-auto"
                  >
                    <span>Draft Campaign in Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
