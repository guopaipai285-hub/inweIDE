import React from 'react';
import { AikeSparkIcon } from './AikeSparkIcon';

export const AikeResearchBrand: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  return (
    <div className={`flex items-center overflow-visible ${compact ? 'gap-2.5' : 'gap-3'}`}>
      <AikeSparkIcon size={compact ? 'sm' : 'md'} />

      <div className="flex items-center overflow-visible py-[6px]">
        <h2
          className={`font-logo font-black tracking-tight leading-[1.32] pt-[6px] pb-[3px] overflow-visible ${compact ? 'text-[1.4rem]' : 'text-[1.65rem]'}`}
        >
          <span className="inline-block text-slate-900">Aike</span>
          <span className="ml-1 inline-block bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green bg-clip-text text-transparent">
            教研中心
          </span>
        </h2>
      </div>
    </div>
  );
};
