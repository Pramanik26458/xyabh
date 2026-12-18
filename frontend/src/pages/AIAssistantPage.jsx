import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Send,
  Bot,
  User,
  Copy,
  Check,
  PenTool,
  RotateCcw,
  Lightbulb,
  Loader2,
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FormattedText, stripMarkdownForSocial } from '../components/common/FormattedText';

export const AIAssistantPage = () => {
  const navigate = useNavigate();
  const { messages, suggestedPrompts, isLoading, sendMessage, clearChat } = useChatStore();
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText;
    setInputText('');
    sendMessage(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendToStudio = (msg) => {
    const cleaned = stripMarkdownForSocial(msg.text);
    navigate('/studio', {
      state: {
        fromAssistant: {
          title: msg.generatedContent?.title || 'PostKaro Strategic Post',
          platforms: msg.generatedContent?.platforms || ['linkedin'],
          content: cleaned.caption,
          hashtags: cleaned.hashtags,
        },
      },
    });
  };

  const isInitialConversation = messages.length <= 1;

  return (
    <div className="h-[calc(100vh-5.75rem)] min-h-[620px] flex flex-col space-y-3">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#E5E8DE] dark:border-[#303A49] shrink-0">
        <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
          <h1 className="text-base sm:text-lg font-display font-bold text-[#202725] dark:text-[#F4F6F8] tracking-tight">
            AI Assistant
          </h1>
          <span className="text-xs text-[#65736D] dark:text-[#A6B0BE] truncate">
            Your AI-powered social media content assistant.
          </span>
        </div>

        <Button
          variant="outline"
          size="xs"
          onClick={clearChat}
          disabled={isLoading}
          title="Start a new chat"
          className="shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>New Chat</span>
        </Button>
      </div>

      {/* Single-Panel Chat Workspace */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {/* Transcript */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-teal-tint dark:bg-emerald-950/50 text-teal-enterprise dark:text-teal-400 border border-teal-enterprise/20 dark:border-emerald-800/60 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                  Start a new conversation
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1">
                  Ask the assistant to draft posts, refine messaging, or generate hashtags, then copy or send directly to Content Studio.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isAI = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-4xl ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                >
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isAI
                        ? 'bg-[#F2F7F4] dark:bg-[#75C69A]/15 text-[#397A67] dark:text-[#75C69A] border border-[#397A67]/20 dark:border-[#75C69A]/30'
                        : 'bg-[#102C2A] dark:bg-[#D5F36A] text-[#F6F5EF] dark:text-[#171A22]'
                    }`}
                  >
                    {isAI ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  <div className="space-y-1.5 min-w-0 max-w-[92%]">
                    <div
                      className={`rounded-xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                        isAI
                          ? 'bg-[#F6F5EF] dark:bg-[#202633] text-[#202725] dark:text-[#F4F6F8] border border-[#E5E8DE] dark:border-[#303A49]'
                          : 'bg-[#102C2A] dark:bg-[#D5F36A] text-[#F6F5EF] dark:text-[#171A22] shadow-surface'
                      }`}
                    >
                      <FormattedText text={msg.text} variant={isAI ? 'default' : 'user'} />
                    </div>

                    <div
                      className={`flex items-center flex-wrap gap-2 text-[11px] text-[#65736D] dark:text-[#7D8999] ${
                        isAI ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      <span className="tabular-nums">{msg.timestamp}</span>

                      {isAI && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.text, msg.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#E5E8DE] dark:border-[#303A49] bg-white dark:bg-[#202633] text-[#65736D] dark:text-[#A6B0BE] hover:text-[#202725] dark:hover:text-[#F4F6F8] hover:border-[#397A67]/40 transition-colors font-medium"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#397A67] dark:text-[#75C69A]" />
                                <span className="text-[#397A67] dark:text-[#75C69A]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendToStudio(msg)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#397A67]/30 dark:border-[#D5F36A]/35 bg-[#F2F7F4] dark:bg-[#D5F36A]/15 text-[#102C2A] dark:text-[#D5F36A] hover:bg-[#E0EDE6] dark:hover:bg-[#D5F36A]/25 transition-colors font-medium"
                          >
                            <PenTool className="w-3 h-3" />
                            <span>Send to Studio</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Suggested Prompt Cards on New Conversation */}
          {isInitialConversation && !isLoading && suggestedPrompts.length > 0 && (
            <div className="max-w-3xl pt-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>Suggested Prompts</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInputText(prompt)}
                    className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/60 hover:border-brand-400 dark:hover:border-brand-700 hover:bg-slate-50/80 dark:hover:bg-navy-800/60 transition-colors text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex gap-3 max-w-3xl mr-auto">
              <div className="w-7 h-7 rounded-md bg-teal-tint dark:bg-emerald-950/50 text-teal-enterprise dark:text-teal-400 border border-teal-enterprise/20 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-slate-50 dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-enterprise dark:text-teal-400" />
                <span className="font-medium">Generating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Compact Prompt Strip when conversation is active */}
        {!isInitialConversation && suggestedPrompts.length > 0 && (
          <div className="px-4 py-2 bg-[#F6F5EF]/70 dark:bg-[#202633] border-t border-[#E5E8DE] dark:border-[#303A49] shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-[11px] font-semibold text-[#65736D] dark:text-[#A6B0BE] flex items-center gap-1 shrink-0">
                <Lightbulb className="w-3.5 h-3.5 text-[#E9A66B]" />
                Prompts:
              </span>
              {suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputText(prompt)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] text-[#65736D] dark:text-[#A6B0BE] hover:border-[#397A67] hover:text-[#102C2A] dark:hover:border-[#D5F36A] dark:hover:text-[#D5F36A] shrink-0 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="p-2.5 sm:p-3 bg-white dark:bg-[#242B38] border-t border-[#E5E8DE] dark:border-[#303A49] shrink-0"
        >
          <div className="rounded-lg border border-[#E5E8DE] dark:border-[#303A49] bg-white dark:bg-[#202633] focus-within:ring-2 focus-within:ring-[#397A67]/25 dark:focus-within:ring-[#D5F36A]/25 focus-within:border-[#397A67] dark:focus-within:border-[#D5F36A] transition-colors p-2 space-y-1.5">
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Ask AI Assistant to draft, improve, rewrite, or generate hashtags..."
              className="w-full px-1 py-0.5 text-xs sm:text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none resize-none max-h-32 disabled:opacity-60"
            />

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Press <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700">Enter</kbd> to send · <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-slate-700">Shift + Enter</kbd> for new line
              </span>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isLoading}
                disabled={!inputText.trim() || isLoading}
                className="shrink-0"
              >
                {!isLoading && <Send className="w-3.5 h-3.5" />}
                <span>{isLoading ? 'Sending...' : 'Send'}</span>
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
};
