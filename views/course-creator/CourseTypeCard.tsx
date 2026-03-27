import React from 'react';
import { cn } from '../../utils/cn';

interface CourseTypeCardProps {
  title: string;
  description: string;
  iconUrl: string;
  artIconName: string;
  artGradientClass: string;
  artGlowClass: string;
  artSymbolClass: string;
  artMiniClass: string;
  artBarHeights: string[];
  hoverCardClass: string;
  selectedCardClass: string;
  hoverIconClass: string;
  selectedIconClass: string;
  hoverTitleClass: string;
  selectedTitleClass: string;
  isSelected: boolean;
  onSelect: () => void;
}

export function CourseTypeCard({ 
  title, 
  description, 
  iconUrl,
  artIconName,
  artGradientClass,
  artGlowClass,
  artSymbolClass,
  artMiniClass,
  artBarHeights,
  hoverCardClass,
  selectedCardClass,
  hoverIconClass,
  selectedIconClass,
  hoverTitleClass,
  selectedTitleClass,
  isSelected, 
  onSelect 
}: CourseTypeCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className="group block h-full w-full cursor-pointer text-left"
    >
      <div className={cn(
        "h-full rounded-[2rem] border-4 border-transparent bg-white p-6 shadow-cartoon-sm transition-all duration-300 flex flex-col items-center gap-6 text-center hover:-translate-y-1",
        hoverCardClass,
        isSelected && selectedCardClass
      )}>
        <div className={cn(
          "relative flex size-[132px] items-center justify-center overflow-hidden rounded-[2rem] border-2 border-steam-dark shadow-cartoon-sm transition-all duration-300 group-hover:scale-[1.04] group-hover:-rotate-1",
          artGradientClass,
          hoverIconClass,
          isSelected && selectedIconClass
        )}>
          <div className={cn("absolute -right-5 -top-4 size-20 rounded-full blur-2xl opacity-70 transition-transform duration-300 group-hover:scale-110", artGlowClass)} />
          <div className={cn("absolute -left-3 bottom-1 size-16 rounded-full blur-xl opacity-55 transition-transform duration-300 group-hover:scale-110", artGlowClass)} />
          <div className="absolute inset-[10px] rounded-[1.45rem] border border-white/90 bg-white/55 backdrop-blur-[3px]" />
          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="size-2.5 rounded-full bg-white/95 shadow-[0_0_0_1px_rgba(28,28,28,0.08)]" />
            <span className={cn("h-2.5 w-8 rounded-full opacity-80", artMiniClass)} />
          </div>
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="flex size-14 items-center justify-center rounded-[1.15rem] border border-white/90 bg-white/80 shadow-[0_10px_26px_rgba(255,255,255,0.45)]">
              <span className={cn("material-symbols-outlined text-[32px] leading-none", artSymbolClass)}>
                {artIconName}
              </span>
            </div>
            <div className="grid w-[76px] grid-cols-3 items-end gap-2">
              {artBarHeights.map((heightClass, index) => (
                <div key={`${iconUrl}-${index}`} className="flex h-9 items-end">
                  <div className={cn("w-full rounded-full border border-white/70", heightClass, artMiniClass)} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <h3 className={cn(
            "font-display text-lg font-black text-steam-dark transition-colors duration-300",
            hoverTitleClass,
            isSelected && selectedTitleClass
          )}>
            {title}
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed font-body">{description}</p>
        </div>
      </div>
    </button>
  );
}
