import React, { useEffect, useMemo, useState } from 'react';
import { LessonPromptBuilder } from '../types';
import { HostLink } from './HostLink';
import { useCoursePersistence } from './HostBridge';

interface SegmentPromptBuilderProps {
  builder: LessonPromptBuilder;
}

interface UploadedResult {
  id: string;
  name: string;
  dataUrl: string;
}

export const SegmentPromptBuilder: React.FC<SegmentPromptBuilderProps> = ({ builder }) => {
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [copied, setCopied] = useState(false);
  const [results, setResults] = useState<UploadedResult[]>([]);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const raw = getItem(builder.storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.selected) {
        setSelected(parsed.selected as Record<string, string[]>);
      }
    } catch {
      // ignore malformed storage
    }
  }, [builder.storageKey, getItem]);

  useEffect(() => {
    setItem(builder.storageKey, JSON.stringify({ selected }), 'prompt-builder-selection');
  }, [selected, builder.storageKey, setItem]);

  const generatedPrompt = useMemo(() => {
    const lines = builder.groups
      .map((group) => {
        const values = selected[group.id] ?? [];
        return values.length > 0 ? `${group.label}：${values.join('，')}` : '';
      })
      .filter(Boolean);

    if (lines.length === 0) return '';

    return [
      '请帮我生成校园改造效果图，要求真实、可实施。',
      ...lines,
      '画面清晰，白天自然光，突出学生实际使用体验。',
    ].join('\n');
  }, [builder.groups, selected]);

  const toggleOption = (groupId: string, option: string, multiple?: boolean) => {
    setSelected((prev) => {
      const current = prev[groupId] ?? [];
      if (multiple) {
        const next = current.includes(option) ? current.filter((item) => item !== option) : [...current, option];
        return { ...prev, [groupId]: next };
      }
      const next = current[0] === option ? [] : [option];
      return { ...prev, [groupId]: next };
    });
  };

  const handleCopy = async () => {
    if (!generatedPrompt) return;
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const handleUploadResults: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    event.currentTarget.value = '';
    const { compressImage } = await import('../../utils/imageCompression');
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await compressImage(file);
        setResults((prev) => [
          ...prev,
          { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name, dataUrl },
        ]);
      } catch {
        console.error('图片压缩失败:', file.name);
      }
    }
  };

  const removeResult = (id: string) => {
    setResults((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-3">
      <div className="text-sm font-black text-steam-dark">{builder.title}</div>
      {builder.note ? <p className="text-xs text-gray-600 font-medium">{builder.note}</p> : null}

      <div className="space-y-3">
        {builder.groups.map((group) => (
          <div key={group.id} className="space-y-1.5">
            <div className="text-xs font-black text-gray-600">{group.label}</div>
            <div className="flex flex-wrap gap-2">
              {group.options.map((option) => {
                const active = (selected[group.id] ?? []).includes(option);
                return (
                  <button
                    key={`${group.id}-${option}`}
                    type="button"
                    onClick={() => toggleOption(group.id, option, group.multiple)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-bold transition-colors ${
                      active
                        ? 'border-steam-blue bg-steam-blue/10 text-steam-dark'
                        : 'border-gray-200 text-gray-600 hover:border-steam-blue/40'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-gray-200 bg-paper-bg/70 p-3">
        <div className="text-xs font-black text-gray-600 mb-1.5">自动生成的提示词组合</div>
        <textarea
          readOnly
          value={generatedPrompt || '先勾选上面的选项，这里会自动生成提示词。'}
          className="w-full min-h-[166px] text-xs p-2 rounded border border-gray-200 bg-white"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!generatedPrompt}
            className={`text-xs font-black rounded-lg py-2 ${
              generatedPrompt ? 'bg-steam-dark text-white' : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {copied ? '已复制' : '一键复制'}
          </button>
          <HostLink
            href={builder.ideUrl ?? 'http://127.0.0.1:5173/'}
            kind="ide"
            className="text-xs font-black rounded-lg py-2 bg-steam-blue text-white text-center inline-flex items-center justify-center gap-1"
          >
            <span className="material-icons-round text-sm">open_in_new</span>
            去 IDE 跑图
          </HostLink>
          <label className="text-xs font-black rounded-lg py-2 bg-steam-yellow text-steam-dark text-center inline-flex items-center justify-center gap-1 cursor-pointer">
            <span className="material-icons-round text-sm">upload</span>
            上传结果图
            <input type="file" accept="image/*" multiple className="sr-only" onChange={handleUploadResults} />
          </label>
        </div>
      </div>

      {results.length > 0 ? (
        <div className="space-y-2">
          <div className="text-xs font-black text-gray-600">已上传结果图</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {results.map((result) => (
              <div key={result.id} className="rounded-lg border border-gray-200 bg-white overflow-hidden">
                <div className="w-full h-28 bg-gray-50 flex items-center justify-center">
                  <img src={result.dataUrl} alt={result.name} className="w-full h-full object-contain" />
                </div>
                <div className="p-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-gray-600 truncate">{result.name}</span>
                  <button
                    type="button"
                    onClick={() => removeResult(result.id)}
                    className="text-[11px] font-black px-2 py-1 rounded bg-steam-red text-white"
                  >
                    删图
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
