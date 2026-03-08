import React from 'react';

export const SOLOTheoryView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="flex-1 h-full overflow-hidden bg-[#eff6ff] relative">
      <iframe
        src="/solo-theory.html"
        title="SOLO分类理论"
        className="w-full h-full border-0"
      />
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/30 to-transparent pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-2xl bg-slate-900 text-white font-black py-4 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-lg"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            返回仪表盘
          </button>
        </div>
      </div>
    </div>
  );
};
