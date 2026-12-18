import React from 'react';

const renderInlineMarkdown = (line, variant = 'default') => {
  const isInverted = variant === 'user';
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|#[A-Za-z0-9_]+)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${match.index}-${token}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong
          key={key}
          className={
            isInverted
              ? 'font-semibold text-white dark:text-[#171A22]'
              : 'font-semibold text-[#102C2A] dark:text-[#F4F6F8]'
          }
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key}
          className={
            isInverted
              ? 'font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/15'
              : 'font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#EFEDE4] dark:bg-[#171A22] text-[#102C2A] dark:text-[#D5F36A] border border-[#E5E8DE] dark:border-[#303A49]'
          }
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('#')) {
      parts.push(
        <span
          key={key}
          className={
            isInverted
              ? 'font-medium underline decoration-current/40'
              : 'font-medium text-[#397A67] dark:text-[#D5F36A]'
          }
        >
          {token}
        </span>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : line;
};

/**
 * Renders Markdown-formatted AI/social copy cleanly without raw asterisks.
 */
export const FormattedText = ({ text, variant = 'default', className = '' }) => {
  if (!text) return null;
  const isInverted = variant === 'user';
  const lines = String(text).split('\n');

  return (
    <div className={`space-y-1.5 break-words ${className}`}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trimEnd();
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        if (/^---+$/.test(trimmed)) {
          return (
            <hr
              key={idx}
              className="my-2 border-[#E5E8DE] dark:border-[#303A49]"
            />
          );
        }

        const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
        if (headingMatch) {
          const level = headingMatch[1].length;
          return (
            <div
              key={idx}
              className={`font-display font-bold tracking-tight ${
                level === 1 ? 'text-sm sm:text-base pt-1' : 'text-xs sm:text-sm pt-0.5'
              } ${
                isInverted
                  ? 'text-white dark:text-[#171A22]'
                  : 'text-[#102C2A] dark:text-[#F4F6F8]'
              }`}
            >
              {renderInlineMarkdown(headingMatch[2], variant)}
            </div>
          );
        }

        const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span
                className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                  isInverted
                    ? 'bg-current opacity-80'
                    : 'bg-[#397A67] dark:bg-[#D5F36A]'
                }`}
              />
              <span className="flex-1">
                {renderInlineMarkdown(bulletMatch[1], variant)}
              </span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span
                className={`font-mono text-[11px] font-semibold mt-0.5 shrink-0 ${
                  isInverted ? 'opacity-85' : 'text-[#397A67] dark:text-[#D5F36A]'
                }`}
              >
                {numMatch[1]}.
              </span>
              <span className="flex-1">
                {renderInlineMarkdown(numMatch[2], variant)}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed">
            {renderInlineMarkdown(line, variant)}
          </p>
        );
      })}
    </div>
  );
};

/**
 * Strips raw Markdown syntax and AI meta-notes into clean, publish-ready social copy.
 */
export const stripMarkdownForSocial = (rawText = '') => {
  let text = String(rawText || '').replace(/\r\n/g, '\n');
  let extractedHashtags = '';

  // Extract trailing Suggested Hashtags section if present
  const hashtagBlockMatch = text.match(
    /(?:\n|^)\s*(?:\*\*|#{1,3}\s*)?Suggested Hashtags(?:\*\*)?:?\s*\n([^\n]*(?:\n#[^\n]*)*)/i
  );
  if (hashtagBlockMatch) {
    const tags = hashtagBlockMatch[1].match(/#[A-Za-z0-9_]+/g);
    if (tags?.length) {
      extractedHashtags = tags.join(' ');
    }
    text = text.replace(hashtagBlockMatch[0], '');
  }

  // Remove AI review footer notes and horizontal rules
  text = text
    .replace(/^\s*\*?Please review and send this draft to the studio.*$/gim, '')
    .replace(/^\s*---+\s*$/gm, '')
    .replace(/^\s*(?:\*\*)?(?:Instagram Caption|LinkedIn Post|Facebook Post|YouTube Description)(?:\*\*)?\s*$/gim, '');

  // Strip inline markdown tokens while keeping readable text
  text = text
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    caption: text,
    hashtags: extractedHashtags,
  };
};
