import React from 'react';
import { cn } from '../../utils/cn';

interface CourseTypeCardProps {
  title: string;
  description: string;
  iconUrl: string;
  gradientFrom: string;
  gradientTo: string;
  isSelected: boolean;
  onSelect: () => void;
}

export function CourseTypeCard({ 
  title, 
  description, 
  iconUrl, 
  gradientFrom, 
  gradientTo, 
  isSelected, 
  onSelect 
}: CourseTypeCardProps) {
  return (
    <label className="group cursor-pointer h-full" onClick={onSelect}>
      <input 
        type="radio" 
        name="course-type" 
        className="hidden peer" 
        checked={isSelected} 
        readOnly 
      />
      <div className={cn(
        "h-full p-6 rounded-xl border-2 border-transparent bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:border-primary-teal/30 flex flex-col items-center text-center gap-6",
        isSelected && "border-primary-teal bg-primary-teal/5 ring-4 ring-primary-teal/10"
      )}>
        <div className={cn(
          "size-24 bg-gradient-to-br rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-110",
          gradientFrom,
          gradientTo
        )}>
          <div 
            className="size-16 bg-center bg-contain bg-no-repeat" 
            style={{ backgroundImage: `url("${iconUrl}")` }}
          ></div>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-slate-900 font-display">{title}</h3>
          <p className="text-sm text-slate-500 leading-relaxed font-sans">{description}</p>
        </div>
        <div className={cn(
          "mt-auto pt-4 flex items-center text-primary-teal font-bold transition-opacity duration-300",
          isSelected ? "opacity-100" : "opacity-0"
        )}>
          已选择 <span className="material-symbols-outlined ml-1">check_circle</span>
        </div>
      </div>
    </label>
  );
}
