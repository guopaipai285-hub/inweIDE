import React, { useEffect, useMemo, useState } from 'react';
import { GLOSSARY_MAP, GLOSSARY_TERMS_BY_LENGTH } from '../glossary';
import { useCourseHostBridge, useCoursePersistence } from './HostBridge';

interface GlossaryHintTextProps {
  text: string;
  className?: string;
}

type TextToken = { type: 'plain'; value: string } | { type: 'term'; value: string };

const UNLOCKED_STORAGE_KEY = 'fc-glossary-unlocked';

function tokenizeTextByGlossary(text: string): TextToken[] {
  if (!text) return [];

  const tokens: TextToken[] = [];
  let index = 0;
  let plainBuffer = '';

  while (index < text.length) {
    let matched: string | null = null;
    for (const term of GLOSSARY_TERMS_BY_LENGTH) {
      if (text.startsWith(term, index)) {
        matched = term;
        break;
      }
    }

    if (matched) {
      if (plainBuffer) {
        tokens.push({ type: 'plain', value: plainBuffer });
        plainBuffer = '';
      }
      tokens.push({ type: 'term', value: matched });
      index += matched.length;
      continue;
    }

    plainBuffer += text[index];
    index += 1;
  }

  if (plainBuffer) tokens.push({ type: 'plain', value: plainBuffer });
  return tokens;
}

export const GlossaryHintText: React.FC<GlossaryHintTextProps> = ({ text, className }) => {
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const [unlockedMap, setUnlockedMap] = useState<Record<string, boolean>>({});
  const { getItem, setItem } = useCoursePersistence();
  const bridge = useCourseHostBridge();
  const tokens = useMemo(() => tokenizeTextByGlossary(text), [text]);
  const firstHintTokenIndex = useMemo(
    () => tokens.findIndex((token) => token.type === 'term'),
    [tokens],
  );

  useEffect(() => {
    const raw = getItem(UNLOCKED_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        setUnlockedMap(parsed as Record<string, boolean>);
      }
    } catch {
      // ignore malformed storage
    }
  }, [getItem]);

  const handleToggleTerm = (term: string) => {
    setOpenTerm((prev) => (prev === term ? null : term));
    setUnlockedMap((prev) => {
      const next = { ...prev, [term]: true };
      setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(next), 'glossary-unlock');
      bridge.onUnlockTerm?.({ term });
      return next;
    });
  };

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.type === 'plain') {
          return <span key={`plain-${idx}`}>{token.value}</span>;
        }

        const info = GLOSSARY_MAP[token.value];
        if (!info) return <span key={`plain-fallback-${idx}`}>{token.value}</span>;
        const unlocked = unlockedMap[token.value];
        const showHint = idx === firstHintTokenIndex;

        return (
          <span key={`term-${idx}`} className="relative inline-flex items-center gap-1 align-middle">
            <span>{token.value}</span>
            {showHint ? (
              <button
                type="button"
                onClick={() => handleToggleTerm(token.value)}
                className="glossary-bulb inline-flex items-center justify-center w-4 h-4 text-[11px] leading-none"
                title={unlocked ? `已解锁：${token.value}` : `点击解锁：${token.value}`}
                aria-label={`查看术语定义：${token.value}`}
              >
                💡
              </button>
            ) : null}
            {openTerm === token.value ? (
              <span className="absolute left-0 top-[132%] z-40 w-[270px]">
                <span className="glossary-chat-bubble block">
                  <span className="glossary-chat-meta">术语助手</span>
                  <span className="block text-xs font-black text-steam-dark mb-1.5">{token.value}</span>
                  <span className="block text-xs font-semibold text-gray-700 leading-relaxed">{info.definition}</span>
                </span>
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
};
