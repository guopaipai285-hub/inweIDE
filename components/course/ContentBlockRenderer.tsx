import React from 'react';
import { CourseContentBlock } from '../../types/course';

interface ContentBlockRendererProps {
  block: CourseContentBlock;
  getSubmission: (fieldId: string) => string;
  submitText: (fieldId: string, value: string) => void;
}

export const ContentBlockRenderer: React.FC<ContentBlockRendererProps> = ({
  block,
  getSubmission,
  submitText
}) => {
  switch (block.type) {
    case 'text':
      return <p className={block.className}>{block.content}</p>;

    case 'heading': {
      const HeadingTag = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return (
        <div className="flex items-center justify-between">
          <HeadingTag className="font-bold text-gray-800 flex items-center gap-2">
            {block.timeRange && <span className="text-gray-400 text-sm">{block.timeRange}</span>}
            {block.text}
          </HeadingTag>
          {block.badge && (
            <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded">
              {block.badge}
            </span>
          )}
        </div>
      );
    }

    case 'link':
      return (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group"
        >
          {block.icon && (
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-3xl text-blue-500">{block.icon}</span>
            </div>
          )}
          <div className="flex-1">
            <h4 className="font-bold text-gray-800 group-hover:text-blue-600">{block.title}</h4>
            {block.description && <p className="text-sm text-gray-500">{block.description}</p>}
          </div>
          <span className="material-symbols-outlined text-gray-400 group-hover:text-blue-500">arrow_forward</span>
        </a>
      );

    case 'image':
      return (
        <div className="aspect-video relative overflow-hidden rounded-xl">
          <img src={block.src} alt={block.alt} className="w-full h-full object-cover" />
          {block.caption && <p className="text-sm text-gray-500 mt-2">{block.caption}</p>}
        </div>
      );

    case 'video':
      return (
        <div className="aspect-video relative overflow-hidden rounded-xl">
          <video src={block.src} controls className="w-full h-full">
            {block.title && <track kind="captions" label={block.title} />}
          </video>
        </div>
      );

    case 'textarea': {
      const [value, setValue] = React.useState(getSubmission(block.id));
      const savedValue = getSubmission(block.id);

      React.useEffect(() => {
        setValue(savedValue);
      }, [block.id, savedValue]);

      const isSynced = savedValue.trim().length > 0 && value === savedValue;
      const hasDraftContent = value.trim().length > 0;
      const canSubmit = hasDraftContent && !isSynced;
      const isDirty = value !== savedValue;

      const handleSubmit = () => {
        submitText(block.id, value);
      };

      return (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{block.label}</label>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={block.placeholder}
            rows={block.rows || 3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
              isSynced
                ? 'border-slate-300 bg-slate-300 text-slate-700'
                : canSubmit
                  ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                  : isDirty
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isSynced ? '✓ 已提交' : '提交'}
          </button>
        </div>
      );
    }

    case 'checkbox':
      return (
        <div>
          <p className="text-gray-600 text-sm mb-2">{block.label}</p>
          <div className="flex flex-wrap gap-2">
            {block.options.map(option => (
              <label key={option} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border cursor-pointer hover:border-green-400">
                <input type="checkbox" className="rounded text-green-500" />
                <span className="text-sm">{option}</span>
              </label>
            ))}
          </div>
        </div>
      );

    case 'radio':
      return (
        <div>
          <p className="text-gray-600 text-sm mb-2">{block.label}</p>
          <div className="flex flex-wrap gap-2">
            {block.options.map(option => (
              <label key={option} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border cursor-pointer hover:border-blue-400">
                <input type="radio" name={block.id} className="text-blue-500" />
                <span className="text-sm">{option}</span>
              </label>
            ))}
          </div>
        </div>
      );

    case 'upload':
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">{block.label}</label>
          <input
            type="file"
            accept={block.accept}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>
      );

    case 'divider':
      return <hr className="my-4 border-slate-200" />;

    case 'spacer':
      return <div style={{ height: block.height || 16 }} />;

    default:
      return null;
  }
};
