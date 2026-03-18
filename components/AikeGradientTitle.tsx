import React from 'react';
import { AikeSparkIcon } from './AikeSparkIcon';

export const AikeGradientTitle: React.FC<{
  title: string;
  size?: 'sm' | 'md';
}> = ({ title, size = 'md' }) => {
  const titleClass = size === 'sm' ? 'text-xl' : 'text-2xl';

  return (
    <div className="flex items-center gap-3">
      <AikeSparkIcon size={size} />
      <h2 className={`font-logo font-black tracking-tight bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green bg-clip-text text-transparent ${titleClass}`}>
        {title}
      </h2>
    </div>
  );
};
