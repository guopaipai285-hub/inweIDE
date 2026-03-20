import React from 'react';
import { AikeSparkIcon } from './AikeSparkIcon';

export const AikeResearchBrand: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  return (
    <div className={`flex items-center ${compact ? 'gap-2.5' : 'gap-3'}`}>
      <AikeSparkIcon size={compact ? 'sm' : 'md'} />

      <div className="leading-none">
        <h2 className={`font-logo font-bold tracking-tight ${compact ? 'text-lg' : 'text-xl'}`}>
          <span className="text-slate-900">Aike</span>
          <span className="ml-1 bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green bg-clip-text text-transparent">
            教研中心
          </span>
        </h2>
      </div>
    </div>
  );
};
