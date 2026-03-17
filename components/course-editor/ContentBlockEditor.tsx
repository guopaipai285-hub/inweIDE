import React from 'react';
import { CourseContentBlock } from '../../types/course';

interface ContentBlockEditorProps {
  block: CourseContentBlock;
  onChange: (updated: CourseContentBlock) => void;
  onDelete: () => void;
}

const BLOCK_TYPE_LABELS: Record<string, string> = {
  text: '文本',
  heading: '标题',
  link: '链接',
  image: '图片',
  video: '视频',
  textarea: '文本框',
  checkbox: '多选题',
  radio: '单选题',
  upload: '文件上传',
  component: '自定义组件',
  divider: '分隔线',
  spacer: '间隔',
};

export const ContentBlockEditor: React.FC<ContentBlockEditorProps> = ({
  block,
  onChange,
  onDelete
}) => {
  const typeLabel = BLOCK_TYPE_LABELS[block.type] || block.type;

  return (
    <div className="border border-slate-200 rounded-lg bg-white p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
          {typeLabel}
        </span>
        <button
          onClick={onDelete}
          className="text-red-400 hover:text-red-600 transition-colors"
          title="删除此内容块"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>

      {renderBlockFields(block, onChange)}
    </div>
  );
};

function FieldInput({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string | number; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-0.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-2 py-1 border border-slate-200 rounded text-sm focus:ring-1 focus:ring-indigo-400 focus:border-transparent"
      />
    </div>
  );
}

function FieldTextarea({ label, value, onChange, placeholder, rows = 2 }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-0.5">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-2 py-1 border border-slate-200 rounded text-sm focus:ring-1 focus:ring-indigo-400 focus:border-transparent"
      />
    </div>
  );
}

function OptionsEditor({ options, onChange }: { options: string[]; onChange: (opts: string[]) => void }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">选项列表</label>
      <div className="space-y-1">
        {options.map((opt, idx) => (
          <div key={idx} className="flex gap-1">
            <input
              type="text"
              value={opt}
              onChange={(e) => {
                const next = [...options];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 px-2 py-1 border border-slate-200 rounded text-sm"
            />
            <button
              onClick={() => onChange(options.filter((_, i) => i !== idx))}
              className="text-red-400 hover:text-red-600 px-1"
            >
              <span className="material-symbols-outlined text-sm">remove</span>
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => onChange([...options, `选项${options.length + 1}`])}
        className="mt-1 text-xs text-indigo-600 hover:text-indigo-800"
      >
        + 添加选项
      </button>
    </div>
  );
}

function renderBlockFields(block: CourseContentBlock, onChange: (b: CourseContentBlock) => void) {
  switch (block.type) {
    case 'text':
      return (
        <div className="space-y-2">
          <FieldTextarea label="内容" value={block.content} onChange={(v) => onChange({ ...block, content: v })} />
          <FieldInput label="CSS 类名（可选）" value={block.className || ''} onChange={(v) => onChange({ ...block, className: v })} placeholder="text-gray-600 text-sm" />
        </div>
      );

    case 'heading':
      return (
        <div className="space-y-2">
          <FieldInput label="标题文本" value={block.text} onChange={(v) => onChange({ ...block, text: v })} />
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-0.5">级别</label>
              <select
                value={block.level}
                onChange={(e) => onChange({ ...block, level: Number(e.target.value) as 1 | 2 | 3 })}
                className="w-full px-2 py-1 border border-slate-200 rounded text-sm"
              >
                <option value={1}>H1</option>
                <option value={2}>H2</option>
                <option value={3}>H3</option>
              </select>
            </div>
            <div className="flex-1">
              <FieldInput label="时间范围" value={block.timeRange || ''} onChange={(v) => onChange({ ...block, timeRange: v })} placeholder="0-8'" />
            </div>
            <div className="flex-1">
              <FieldInput label="徽章" value={block.badge || ''} onChange={(v) => onChange({ ...block, badge: v })} />
            </div>
          </div>
        </div>
      );

    case 'link':
      return (
        <div className="space-y-2">
          <FieldInput label="标题" value={block.title} onChange={(v) => onChange({ ...block, title: v })} />
          <FieldInput label="URL" value={block.url} onChange={(v) => onChange({ ...block, url: v })} placeholder="https://..." />
          <FieldInput label="描述" value={block.description || ''} onChange={(v) => onChange({ ...block, description: v })} />
          <div className="flex gap-2">
            <div className="flex-1">
              <FieldInput label="图标" value={block.icon || ''} onChange={(v) => onChange({ ...block, icon: v })} placeholder="open_in_new" />
            </div>
            <div className="flex-1">
              <FieldInput label="徽章" value={block.badge || ''} onChange={(v) => onChange({ ...block, badge: v })} />
            </div>
          </div>
        </div>
      );

    case 'image':
      return (
        <div className="space-y-2">
          <FieldInput label="图片路径" value={block.src} onChange={(v) => onChange({ ...block, src: v })} placeholder="/images/example.png" />
          <FieldInput label="替代文本" value={block.alt} onChange={(v) => onChange({ ...block, alt: v })} />
          <FieldInput label="图片说明（可选）" value={block.caption || ''} onChange={(v) => onChange({ ...block, caption: v })} />
        </div>
      );

    case 'video':
      return (
        <div className="space-y-2">
          <FieldInput label="视频路径" value={block.src} onChange={(v) => onChange({ ...block, src: v })} placeholder="https://..." />
          <FieldInput label="标题（可选）" value={block.title || ''} onChange={(v) => onChange({ ...block, title: v })} />
        </div>
      );

    case 'textarea':
      return (
        <div className="space-y-2">
          <FieldInput label="字段 ID" value={block.id} onChange={(v) => onChange({ ...block, id: v })} />
          <FieldInput label="标签" value={block.label} onChange={(v) => onChange({ ...block, label: v })} />
          <FieldInput label="占位文本" value={block.placeholder || ''} onChange={(v) => onChange({ ...block, placeholder: v })} />
          <FieldInput label="行数" value={block.rows || 3} onChange={(v) => onChange({ ...block, rows: parseInt(v) || 3 })} type="number" />
        </div>
      );

    case 'checkbox':
      return (
        <div className="space-y-2">
          <FieldInput label="字段 ID" value={block.id} onChange={(v) => onChange({ ...block, id: v })} />
          <FieldInput label="标签" value={block.label} onChange={(v) => onChange({ ...block, label: v })} />
          <OptionsEditor options={block.options} onChange={(opts) => onChange({ ...block, options: opts })} />
        </div>
      );

    case 'radio':
      return (
        <div className="space-y-2">
          <FieldInput label="字段 ID" value={block.id} onChange={(v) => onChange({ ...block, id: v })} />
          <FieldInput label="标签" value={block.label} onChange={(v) => onChange({ ...block, label: v })} />
          <OptionsEditor options={block.options} onChange={(opts) => onChange({ ...block, options: opts })} />
        </div>
      );

    case 'upload':
      return (
        <div className="space-y-2">
          <FieldInput label="字段 ID" value={block.id} onChange={(v) => onChange({ ...block, id: v })} />
          <FieldInput label="标签" value={block.label} onChange={(v) => onChange({ ...block, label: v })} />
          <FieldInput label="接受的文件类型" value={block.accept || ''} onChange={(v) => onChange({ ...block, accept: v })} placeholder="image/*" />
        </div>
      );

    case 'spacer':
      return (
        <FieldInput label="高度 (px)" value={block.height || 16} onChange={(v) => onChange({ ...block, height: parseInt(v) || 16 })} type="number" />
      );

    case 'divider':
      return <p className="text-xs text-gray-400">分隔线（无可编辑属性）</p>;

    case 'component':
      return (
        <div className="space-y-2">
          <FieldInput label="组件 ID" value={block.componentId} onChange={(v) => onChange({ ...block, componentId: v })} />
        </div>
      );

    default:
      return null;
  }
}
