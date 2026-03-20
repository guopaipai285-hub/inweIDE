import React from 'react';

export const AikeSparkIcon: React.FC<{
  size?: 'sm' | 'md';
}> = ({ size = 'md' }) => {
  const containerClass = size === 'sm' ? 'size-10' : 'size-11';
  const robotClass = size === 'sm' ? 'text-[28px]' : 'text-[30px]';
  const bulbClass = size === 'sm' ? '-top-2 -right-2 text-[20px]' : '-top-2 -right-2 text-[21px]';

  return (
    <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent-green text-white shadow-lg overflow-visible ${containerClass}`}>
      <span className={`material-symbols-outlined absolute mt-1 text-white z-10 ${robotClass}`}>smart_toy</span>
      <span className={`material-symbols-outlined absolute text-yellow-300 z-20 animate-pulse drop-shadow-[0_0_5px_rgba(253,224,71,0.8)] ${bulbClass}`}>
        lightbulb
      </span>
    </div>
  );
};
