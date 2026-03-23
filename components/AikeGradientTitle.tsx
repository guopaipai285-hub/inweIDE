import React from 'react';
import { AikeSparkIcon } from './AikeSparkIcon';

export const AikeGradientTitle: React.FC<{
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md';
}> = ({ title, subtitle, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'sm' : 'md';
  const titleClass = size === 'sm' ? 'text-[1.65rem]' : 'text-[1.65rem]';
  const subtitleClass = size === 'sm' ? 'text-sm' : 'text-sm';
  const titleNode = (
    <h2
      className={`font-logo font-black tracking-tight leading-[1.14] pt-[2px] bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green bg-clip-text text-transparent ${titleClass}`}
    >
      {title}
    </h2>
  );

  if (!subtitle) {
    return (
      <div className="flex items-center gap-3">
        <AikeSparkIcon size={iconSize} />
        {titleNode}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0">
        <AikeSparkIcon size={iconSize} />
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        {titleNode}
        <p className={`mt-1 text-slate-500 leading-5 ${subtitleClass}`}>
          {subtitle}
        </p>
      </div>
    </div>
  );
};
