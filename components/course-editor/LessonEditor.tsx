import React, { useState } from 'react';
import { LessonConfig, CourseContentBlock } from '../../types/course';
import { ContentBlockEditor } from './ContentBlockEditor';

interface LessonEditorProps {
  lesson: LessonConfig;
  onChange: (updated: LessonConfig) => void;
}

export const LessonEditor: React.FC<LessonEditorProps> = ({ lesson, onChange }) => {
  const [expandedSection, setExpandedSection] = useState<number>(0);

  // 添加新章节
  const addSection = () => {
    onChange({
      ...lesson,
      sections: [...lesson.sections, { title: '新章节', blocks: [] }]
    });
  };

  // 删除章节
  const removeSection = (idx: number) => {
    onChange({ ...lesson, sections: lesson.sections.filter((_, i) => i !== idx) });
  };

  // 更新章节标题
  const updateSectionTitle = (idx: number, title: string) => {
    const next = [...lesson.sections];
    next[idx] = { ...next[idx], title };
    onChange({ ...lesson, sections: next });
  };

  // 更新章节时间范围
  const updateSectionTimeRange = (idx: number, timeRange: string) => {
    const next = [...lesson.sections];
    next[idx] = { ...next[idx], timeRange };
    onChange({ ...lesson, sections: next });
  };

  // 更新章节徽章
  const updateSectionBadge = (idx: number, badge: string) => {
    const next = [...lesson.sections];
    next[idx] = { ...next[idx], badge };
    onChange({ ...lesson, sections: next });
  };

  // 更新内容块
  const updateBlock = (sectionIdx: number, blockIdx: number, updated: CourseContentBlock) => {
    const next = [...lesson.sections];
    const blocks = [...next[sectionIdx].blocks];
    blocks[blockIdx] = updated;
    next[sectionIdx] = { ...next[sectionIdx], blocks };
    onChange({ ...lesson, sections: next });
  };

  // 删除内容块
  const removeBlock = (sectionIdx: number, blockIdx: number) => {
    const next = [...lesson.sections];
    next[sectionIdx] = {
      ...next[sectionIdx],
      blocks: next[sectionIdx].blocks.filter((_, i) => i !== blockIdx)
    };
    onChange({ ...lesson, sections: next });
  };

  // 添加内容块
  const addBlock = (sectionIdx: number, type: CourseContentBlock['type']) => {
    const next = [...lesson.sections];
    const newBlock = createDefaultBlock(type);
    next[sectionIdx] = {
      ...next[sectionIdx],
      blocks: [...next[sectionIdx].blocks, newBlock]
    };
    onChange({ ...lesson, sections: next });
  };

  // 移动内容块（上/下）
  const moveBlock = (sectionIdx: number, blockIdx: number, direction: 'up' | 'down') => {
    const next = [...lesson.sections];
    const blocks = [...next[sectionIdx].blocks];
    const targetIdx = direction === 'up' ? blockIdx - 1 : blockIdx + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;
    [blocks[blockIdx], blocks[targetIdx]] = [blocks[targetIdx], blocks[blockIdx]];
    next[sectionIdx] = { ...next[sectionIdx], blocks };
    onChange({ ...lesson, sections: next });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">课时内容编辑</h3>
        <button
          onClick={addSection}
          className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200"
        >
          + 添加章节
        </button>
      </div>

      {/* 课时基本信息 */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">课时标题</label>
          <input
            type="text"
            value={lesson.title}
            onChange={(e) => onChange({ ...lesson, title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">时间范围</label>
          <input
            type="text"
            value={lesson.timeRange}
            onChange={(e) => onChange({ ...lesson, timeRange: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            placeholder="0-45'"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">徽章（可选）</label>
          <input
            type="text"
            value={lesson.badge || ''}
            onChange={(e) => onChange({ ...lesson, badge: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            placeholder="认知启蒙"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">必填字段 ID（逗号分隔）</label>
          <input
            type="text"
            value={lesson.requiredFields.join(', ')}
            onChange={(e) => onChange({ ...lesson, requiredFields: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            placeholder="impression, spot_analysis"
          />
        </div>
      </div>

      {/* 章节列表 */}
      <div className="space-y-4">
        {lesson.sections.map((section, sectionIdx) => (
          <div key={sectionIdx} className="border border-slate-200 rounded-lg">
            {/* 章节头部 */}
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50"
              onClick={() => setExpandedSection(expandedSection === sectionIdx ? -1 : sectionIdx)}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">
                  {expandedSection === sectionIdx ? 'expand_more' : 'chevron_right'}
                </span>
                <span className="font-medium">{section.title || '未命名章节'}</span>
                <span className="text-xs text-gray-400">({section.blocks.length} 个内容块)</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeSection(sectionIdx); }}
                className="text-red-500 hover:text-red-700"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
              </button>
            </div>

            {/* 章节展开内容 */}
            {expandedSection === sectionIdx && (
              <div className="p-4 border-t border-slate-200 bg-slate-50">
                {/* 章节属性 */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-0.5">章节标题</label>
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) => updateSectionTitle(sectionIdx, e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-0.5">时间范围</label>
                    <input
                      type="text"
                      value={section.timeRange || ''}
                      onChange={(e) => updateSectionTimeRange(sectionIdx, e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                      placeholder="0-8'"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-0.5">徽章</label>
                    <input
                      type="text"
                      value={section.badge || ''}
                      onChange={(e) => updateSectionBadge(sectionIdx, e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  </div>
                </div>

                {/* 内容块列表 */}
                <div className="space-y-3 mb-4">
                  {section.blocks.map((block, blockIdx) => (
                    <div key={blockIdx} className="flex gap-2">
                      {/* 排序按钮 */}
                      <div className="flex flex-col gap-0.5 pt-2">
                        <button
                          onClick={() => moveBlock(sectionIdx, blockIdx, 'up')}
                          disabled={blockIdx === 0}
                          className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        >
                          <span className="material-symbols-outlined text-sm">arrow_upward</span>
                        </button>
                        <button
                          onClick={() => moveBlock(sectionIdx, blockIdx, 'down')}
                          disabled={blockIdx === section.blocks.length - 1}
                          className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        >
                          <span className="material-symbols-outlined text-sm">arrow_downward</span>
                        </button>
                      </div>
                      {/* 内容块编辑器 */}
                      <div className="flex-1">
                        <ContentBlockEditor
                          block={block}
                          onChange={(updated) => updateBlock(sectionIdx, blockIdx, updated)}
                          onDelete={() => removeBlock(sectionIdx, blockIdx)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 添加内容块按钮组 */}
                <div className="flex flex-wrap gap-2">
                  {BLOCK_TYPES.map(({ type, label }) => (
                    <button
                      key={type}
                      onClick={() => addBlock(sectionIdx, type)}
                      className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-sm hover:bg-slate-50 hover:border-indigo-300 transition-colors"
                    >
                      + {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {lesson.sections.length === 0 && (
          <div className="text-center py-8 text-gray-400 border border-dashed border-slate-300 rounded-lg">
            <span className="material-symbols-outlined text-3xl mb-2">article</span>
            <p className="text-sm">暂无章节，点击上方"添加章节"开始编辑</p>
          </div>
        )}
      </div>
    </div>
  );
};

const BLOCK_TYPES: { type: CourseContentBlock['type']; label: string }[] = [
  { type: 'text', label: '文本' },
  { type: 'heading', label: '标题' },
  { type: 'image', label: '图片' },
  { type: 'video', label: '视频' },
  { type: 'link', label: '链接' },
  { type: 'textarea', label: '文本框' },
  { type: 'checkbox', label: '多选题' },
  { type: 'radio', label: '单选题' },
  { type: 'upload', label: '上传' },
  { type: 'divider', label: '分隔线' },
  { type: 'spacer', label: '间隔' },
];

function createDefaultBlock(type: CourseContentBlock['type']): CourseContentBlock {
  switch (type) {
    case 'text': return { type: 'text', content: '在此输入文本内容...' };
    case 'heading': return { type: 'heading', level: 2, text: '标题' };
    case 'image': return { type: 'image', src: '', alt: '图片描述' };
    case 'video': return { type: 'video', src: '' };
    case 'link': return { type: 'link', title: '链接标题', url: '', description: '链接描述' };
    case 'textarea': return { type: 'textarea', id: `field_${Date.now()}`, label: '请输入', rows: 3 };
    case 'checkbox': return { type: 'checkbox', id: `field_${Date.now()}`, label: '请选择', options: ['选项1', '选项2'] };
    case 'radio': return { type: 'radio', id: `field_${Date.now()}`, label: '请选择', options: ['选项1', '选项2'] };
    case 'upload': return { type: 'upload', id: `field_${Date.now()}`, label: '上传文件' };
    case 'divider': return { type: 'divider' };
    case 'spacer': return { type: 'spacer', height: 16 };
    case 'component': return { type: 'component', componentId: '' };
    default: return { type: 'text', content: '' };
  }
}
