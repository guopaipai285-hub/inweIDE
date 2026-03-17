import React from 'react';
import { motion } from 'framer-motion';
import { WeekConfig } from '../../types/course';
import { LessonRenderer } from './LessonRenderer';

interface WeekRendererProps {
  week: WeekConfig;
  isLessonCompleted: (lessonNumber: number) => boolean;
  isLessonUnlocked: (lessonNumber: number) => boolean;
  canCompleteLesson: (lessonNumber: number) => boolean;
  onCompleteLesson: (lessonNumber: number) => void;
  getSubmission: (lessonNumber: number, fieldId: string) => string;
  submitText: (lessonNumber: number, fieldId: string, value: string) => void;
}

export const WeekRenderer: React.FC<WeekRendererProps> = ({
  week,
  isLessonCompleted,
  isLessonUnlocked,
  canCompleteLesson,
  onCompleteLesson,
  getSubmission,
  submitText
}) => {
  return (
    <div className="space-y-6">
      {/* 周标题卡片 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
      >
        <h1 className="text-2xl font-black text-gray-900 mb-2">{week.title}</h1>
        <p className="text-gray-500 text-sm mb-3">{week.description}</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-full">
            <span className="material-symbols-outlined text-blue-500 text-base">schedule</span>
            <span className="text-blue-700 font-bold">{week.duration}</span>
          </span>
          <span className="flex items-center gap-1 bg-green-50 px-3 py-1 rounded-full">
            <span className="material-symbols-outlined text-green-500 text-base">school</span>
            <span className="text-green-700 font-bold">{week.difficulty}</span>
          </span>
        </div>
      </motion.div>

      {/* 课时列表 */}
      {week.lessons.map((lesson, idx) => {
        const lessonNumber = idx + 1;
        return (
          <LessonRenderer
            key={lesson.id}
            lesson={lesson}
            weekNumber={week.weekNumber}
            lessonNumber={lessonNumber}
            locked={!isLessonUnlocked(lessonNumber)}
            completed={isLessonCompleted(lessonNumber)}
            canComplete={canCompleteLesson(lessonNumber)}
            onComplete={() => onCompleteLesson(lessonNumber)}
            getSubmission={(fieldId) => getSubmission(lessonNumber, fieldId)}
            submitText={(fieldId, value) => submitText(lessonNumber, fieldId, value)}
          />
        );
      })}
    </div>
  );
};
