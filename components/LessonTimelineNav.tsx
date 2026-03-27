import React, { RefObject, useEffect, useState } from 'react';

type TimelineTheme = 'blue' | 'cyan' | 'purple' | 'amber';

type LessonTimelineItem = {
  id: string;
  label: string;
};

const THEME_STYLES: Record<
  TimelineTheme,
  {
    badge: string;
    rail: string;
    active: string;
    inactive: string;
  }
> = {
  blue: {
    badge: 'border-blue-500 text-blue-600',
    rail: 'bg-blue-100',
    active: 'border-blue-500 bg-blue-500 text-white shadow-[0_10px_24px_rgba(59,130,246,0.28)]',
    inactive: 'border-blue-200/80 bg-white text-blue-400 hover:border-blue-300 hover:bg-blue-50/70',
  },
  cyan: {
    badge: 'border-cyan-500 text-cyan-700',
    rail: 'bg-cyan-100',
    active: 'border-cyan-500 bg-cyan-500 text-white shadow-[0_10px_24px_rgba(6,182,212,0.28)]',
    inactive: 'border-cyan-200/80 bg-white text-cyan-500 hover:border-cyan-300 hover:bg-cyan-50/70',
  },
  purple: {
    badge: 'border-purple-500 text-purple-700',
    rail: 'bg-purple-100',
    active: 'border-purple-500 bg-purple-500 text-white shadow-[0_10px_24px_rgba(168,85,247,0.28)]',
    inactive: 'border-purple-200/80 bg-white text-purple-500 hover:border-purple-300 hover:bg-purple-50/70',
  },
  amber: {
    badge: 'border-amber-500 text-amber-700',
    rail: 'bg-amber-100',
    active: 'border-amber-500 bg-amber-500 text-white shadow-[0_10px_24px_rgba(245,158,11,0.28)]',
    inactive: 'border-amber-200/80 bg-white text-amber-500 hover:border-amber-300 hover:bg-amber-50/70',
  },
};

export const LessonTimelineNav: React.FC<{
  weekLabel: string;
  lessons: LessonTimelineItem[];
  theme?: TimelineTheme;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}> = ({ weekLabel, lessons, theme = 'blue', scrollContainerRef }) => {
  const [activeId, setActiveId] = useState(lessons[0]?.id ?? '');
  const styles = THEME_STYLES[theme];

  useEffect(() => {
    setActiveId(lessons[0]?.id ?? '');
  }, [lessons]);

  useEffect(() => {
    if (!lessons.length) return;

    let frameId = 0;
    const scrollContainer = scrollContainerRef?.current ?? window;

    const updateActive = () => {
      frameId = 0;

      const offset = 168;
      const containerTop =
        scrollContainer instanceof Window ? 0 : scrollContainer.getBoundingClientRect().top;
      const anchors = lessons
        .map((lesson) => {
          const element = document.getElementById(lesson.id);
          if (!element) return null;
          return { id: lesson.id, top: element.getBoundingClientRect().top - containerTop };
        })
        .filter((lesson): lesson is { id: string; top: number } => lesson !== null);

      if (!anchors.length) return;

      const passed = anchors.filter((lesson) => lesson.top <= offset);
      const nextActive = passed.length
        ? passed[passed.length - 1].id
        : anchors.reduce((closest, lesson) => {
            return Math.abs(lesson.top - offset) < Math.abs(closest.top - offset) ? lesson : closest;
          }).id;

      setActiveId((current) => (current === nextActive ? current : nextActive));
    };

    const requestUpdate = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    scrollContainer.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      scrollContainer.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [lessons, scrollContainerRef]);

  const handleJump = (id: string) => {
    setActiveId(id);
    const element = document.getElementById(id);
    const scrollContainer = scrollContainerRef?.current;

    if (!element) return;

    if (scrollContainer) {
      const targetTop =
        scrollContainer.scrollTop +
        element.getBoundingClientRect().top -
        scrollContainer.getBoundingClientRect().top -
        124;

      scrollContainer.scrollTo({ top: targetTop, behavior: 'smooth' });
      return;
    }

    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!lessons.length) return null;

  return (
    <div className="lesson-timeline-nav-shell relative hidden w-[88px] shrink-0 self-stretch items-start justify-center lg:flex xl:w-[104px]">
      <div className="lesson-timeline-nav sticky top-[104px] z-30 flex h-fit w-[48px] flex-col items-center self-start xl:w-[52px]">
        <div className={`w-12 h-12 rounded-full border-4 bg-white flex items-center justify-center font-black text-sm shadow-lg z-10 ${styles.badge}`}>
          {weekLabel}
        </div>
        <div className="relative mt-1 flex w-[48px] justify-center pb-2 xl:w-[52px]">
          <div className={`absolute left-1/2 top-0 h-[calc(100vh-10rem)] w-1 -translate-x-1/2 rounded-full ${styles.rail}`}></div>
          <div className="relative z-10 flex w-[48px] flex-col items-center pt-7 xl:w-[52px]">
            <div className="flex w-[48px] flex-col items-center gap-5 xl:w-[52px]">
              {lessons.map((lesson, index) => {
                const active = lesson.id === activeId;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleJump(lesson.id)}
                    aria-label={lesson.label}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border text-[11px] font-black tracking-[0.16em] transition-all duration-200 ${
                      active ? styles.active : styles.inactive
                    }`}
                    title={`跳转到${lesson.label}`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
