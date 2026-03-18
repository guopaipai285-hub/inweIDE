import React, { useEffect, useMemo, useState } from 'react';
import { LessonCarousel, LessonCarouselSlide } from '../types';

interface SegmentCarouselProps {
  carousel: LessonCarousel;
}

export const SegmentCarousel: React.FC<SegmentCarouselProps> = ({ carousel }) => {
  const slides = carousel.slides ?? [];
  const [active, setActive] = useState(0);

  const max = slides.length;
  const safeActive = useMemo(() => (max === 0 ? 0 : Math.min(active, max - 1)), [active, max]);

  useEffect(() => {
    if (max <= 1) return;
    const t = window.setInterval(() => {
      setActive((prev) => (prev + 1) % max);
    }, 3200);
    return () => window.clearInterval(t);
  }, [max]);

  if (max === 0) return null;

  const prev = () => setActive((p) => (p - 1 + max) % max);
  const next = () => setActive((p) => (p + 1) % max);

  return (
    <div className="bg-white/80 rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-3 py-2 flex items-center justify-between">
        <div className="text-[11px] font-bold text-gray-600 flex items-center gap-2">
          <span className="material-icons-round text-sm text-steam-blue">photo_library</span>
          {carousel.label ?? '流派大赏'}
        </div>
        {max > 1 ? (
          <div className="text-[11px] font-bold text-gray-500">
            {safeActive + 1}/{max}
          </div>
        ) : null}
      </div>

      <div className="relative">
        <div className="h-[292px] sm:h-[336px]">
          {slides.map((s, idx) => (
            <div
              key={`${idx}-${s.title}`}
              className={`absolute inset-0 transition-opacity duration-500 ${
                idx === safeActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <SlideCard slide={s} />
            </div>
          ))}
        </div>

        {max > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="上一张"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 shadow-sm flex items-center justify-center hover:bg-white transition-colors"
            >
              <span className="material-icons-round text-[18px] text-steam-dark">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="下一张"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 shadow-sm flex items-center justify-center hover:bg-white transition-colors"
            >
              <span className="material-icons-round text-[18px] text-steam-dark">chevron_right</span>
            </button>
          </>
        ) : null}
      </div>

      {max > 1 ? (
        <div className="px-3 pb-3 flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={`dot-${idx}`}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`跳转到第${idx + 1}张`}
              className={`h-2 rounded-full transition-all ${
                idx === safeActive ? 'w-8 bg-steam-blue' : 'w-2 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      ) : (
        <div className="h-3" />
      )}
    </div>
  );
};

function SlideCard({ slide }: { slide: LessonCarouselSlide }) {
  const t = slide?.theme ?? 'blue';
  const theme = (() => {
    switch (t) {
      case 'red':
        return {
          bg: 'from-[#ff5f6d] via-[#ffc371] to-[#f9d423]',
          chip: 'bg-white/90 text-[#7a1b2f]',
          icon: 'apartment',
        };
      case 'yellow':
        return {
          bg: 'from-[#ffe259] via-[#ffa751] to-[#ff6b6b]',
          chip: 'bg-white/90 text-[#6a3c00]',
          icon: 'auto_awesome',
        };
      case 'green':
        return {
          bg: 'from-[#06d6a0] via-[#8fd3f4] to-[#118ab2]',
          chip: 'bg-white/90 text-[#064e3b]',
          icon: 'park',
        };
      default:
        return {
          bg: 'from-[#118ab2] via-[#06d6a0] to-[#ffd166]',
          chip: 'bg-white/90 text-[#073b4c]',
          icon: 'architecture',
        };
    }
  })();

  return (
    <div className="h-full w-full p-4 relative overflow-hidden">
      {slide.image ? (
        <>
          <img
            src={slide.image}
            alt={slide.imageAlt ?? slide.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/20" />
        </>
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.bg}`} />
      )}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black/10 rounded-full blur-2xl" />

      <div className="relative z-10 h-full flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${theme.chip} text-[11px] font-black border border-white/60`}>
              <span className="material-icons-round text-[16px]">{theme.icon}</span>
              {slide.title}
            </div>
            {slide.subtitle ? (
              <div className="mt-2 text-white/95 font-black text-lg leading-snug drop-shadow-sm">
                {slide.subtitle}
              </div>
            ) : null}
          </div>
        </div>

        {slide.tags && slide.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {slide.tags.map((tag: string, idx: number) => (
              <span
                key={`${tag}-${idx}`}
                className="text-[11px] font-black text-white bg-black/20 border border-white/20 px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
