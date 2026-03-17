import React, { useEffect, useState } from 'react';

export const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export type LivePreviewState =
  | { type: 'movement'; position: { x: number; y: number } }
  | { type: 'color'; bgColor: string }
  | { type: 'size'; fontSize: number }
  | { type: 'pixel'; pixelSize: number };

// 实时代码预览组件
export const LiveCodePreview: React.FC<{
  type: 'movement' | 'color' | 'size' | 'pixel';
  title: string;
  description: string;
  onStateChange?: (state: LivePreviewState) => void;
}> = ({ type, title, description, onStateChange }) => {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [bgColor, setBgColor] = useState('#3b82f6');
  const [fontSize, setFontSize] = useState(16);
  const [pixelSize, setPixelSize] = useState(4);

  useEffect(() => {
    if (!onStateChange) return;
    if (type === 'movement') onStateChange({ type: 'movement', position });
    if (type === 'color') onStateChange({ type: 'color', bgColor });
    if (type === 'size') onStateChange({ type: 'size', fontSize });
    if (type === 'pixel') onStateChange({ type: 'pixel', pixelSize });
  }, [bgColor, fontSize, onStateChange, pixelSize, position, type]);

  if (type === 'movement') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="relative h-32 bg-slate-800 rounded-lg overflow-hidden mb-3">
          <div
            className="absolute w-6 h-6 bg-cyan-500 rounded transition-all duration-200 flex items-center justify-center text-xs"
            style={{ left: `${position.x}%`, top: `${position.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            🤖
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <div></div>
          <button onClick={() => setPosition(p => ({...p, y: Math.max(10, p.y - 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">↑</button>
          <div></div>
          <button onClick={() => setPosition(p => ({...p, x: Math.max(10, p.x - 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">←</button>
          <button onClick={() => setPosition({ x: 50, y: 50 })} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">●</button>
          <button onClick={() => setPosition(p => ({...p, x: Math.min(90, p.x + 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">→</button>
          <div></div>
          <button onClick={() => setPosition(p => ({...p, y: Math.min(90, p.y + 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">↓</button>
          <div></div>
        </div>
        <div className="text-[11px] text-gray-400 mt-2">{description}</div>
      </div>
    );
  }

  if (type === 'color') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-32 rounded-lg mb-3 transition-colors" style={{ backgroundColor: bgColor }}></div>
        <input
          type="color"
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          className="w-full h-10 rounded cursor-pointer"
        />
        <div className="text-[11px] text-gray-400 mt-2">{description}</div>
      </div>
    );
  }

  if (type === 'size') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-32 bg-slate-800 rounded-lg mb-3 flex items-center justify-center">
          <span className="text-white" style={{ fontSize: `${fontSize}px` }}>Hello</span>
        </div>
        <input
          type="range"
          min="12"
          max="48"
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-[11px] text-gray-400 mt-2">{description}</div>
      </div>
    );
  }

  if (type === 'pixel') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-32 bg-slate-800 rounded-lg mb-3 flex items-center justify-center">
          <div className="grid grid-cols-8 gap-0.5">
            {Array.from({ length: 64 }).map((_, i) => (
              <div
                key={i}
                className="bg-cyan-500"
                style={{ width: `${pixelSize}px`, height: `${pixelSize}px` }}
              />
            ))}
          </div>
        </div>
        <input
          type="range"
          min="2"
          max="8"
          value={pixelSize}
          onChange={(e) => setPixelSize(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-[11px] text-gray-400 mt-2">{description}</div>
      </div>
    );
  }

  return null;
};
