import React from 'react';
import { motion } from 'framer-motion';
import { LessonConfig } from '../../types/course';
import { ContentBlockRenderer } from './ContentBlockRenderer';
import { InPageExternalViewer, useInPageExternalViewer } from './InPageExternalViewer';

interface LessonRendererProps {
  lesson: LessonConfig;
  weekNumber: number;
  lessonNumber: number;
  locked: boolean;
  completed: boolean;
  canComplete: boolean;
  onComplete: () => void;
  getSubmission: (fieldId: string) => string;
  submitText: (fieldId: string, value: string) => void;
}

export const LessonRenderer: React.FC<LessonRendererProps> = ({
  lesson,
  weekNumber: _weekNumber,
  lessonNumber,
  locked,
  completed,
  canComplete,
  onComplete,
  getSubmission,
  submitText
}) => {
  const { viewer, closeViewer, handleExternalLinkCapture } = useInPageExternalViewer();

  if (locked) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="text-center py-8 text-gray-400">
          <span className="material-symbols-outlined text-4xl mb-2">lock</span>
          <p>完成上一课时后解锁</p>
        </div>
      </div>
    );
  }

  const [from, to] = lesson.gradientColors || ['from-blue-500', 'to-blue-600'];

  return (
    <>
    <div
      className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
      onClickCapture={handleExternalLinkCapture}
    >
      {/* 课时标题 */}
      <div className={`bg-gradient-to-r ${from} ${to} p-3 text-white`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">
              第{lessonNumber}课时
            </span>
            <span className="font-black text-base md:text-lg leading-snug">
              {lesson.timeRange} {lesson.title}
            </span>
          </div>
          {lesson.badge && (
            <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">
              {lesson.badge}
            </span>
          )}
        </div>
      </div>

      {/* 课时内容 */}
      <div className="p-4 space-y-4">
        {lesson.sections.map((section, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-slate-50 rounded-xl p-4"
          >
            {/* 章节标题 */}
            <div className="mb-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  {section.timeRange && <span className="text-gray-400 text-sm">{section.timeRange}</span>}
                  {section.title}
                </h3>
                {section.badge && (
                  <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded">
                    {section.badge}
                  </span>
                )}
              </div>
            </div>

            {/* 章节内容块 */}
            <div className="space-y-3">
              {section.blocks.map((block, blockIdx) => (
                <ContentBlockRenderer
                  key={blockIdx}
                  block={block}
                  getSubmission={getSubmission}
                  submitText={submitText}
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 完成按钮 */}
      <div className="p-4 border-t border-slate-200">
        {completed ? (
          <div className="flex items-center justify-center gap-2 text-green-600 font-bold">
            <span className="material-symbols-outlined">check_circle</span>
            <span>已完成</span>
          </div>
        ) : (
          <button
            onClick={onComplete}
            disabled={!canComplete}
            className={`w-full py-3 rounded-xl font-bold transition-all ${
              canComplete
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {canComplete ? '完成本课时' : `请先完成必填项：${lesson.requiredFields.join('、')}`}
          </button>
        )}
      </div>
    </div>
    <InPageExternalViewer viewer={viewer} onClose={closeViewer} />
    </>
  );
};
