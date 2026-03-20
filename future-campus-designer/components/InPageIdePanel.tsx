import React from 'react';

interface InPageIdePanelProps {
  isOpen: boolean;
  title: string;
  url: string;
  onClose: () => void;
}

export const InPageIdePanel: React.FC<InPageIdePanelProps> = ({ isOpen, title, url, onClose }) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/25 backdrop-blur-[1px] z-[70] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={`fixed z-[75] top-[76px] right-0 bottom-0 w-full sm:w-[540px] bg-white border-l-2 border-steam-dark/15 shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="h-full flex flex-col">
          <header className="px-4 py-3 border-b border-gray-200 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg bg-steam-dark text-white px-2.5 py-1 text-xs font-black hover:opacity-95 transition-opacity mb-2"
            >
              <span className="material-icons-round text-sm">keyboard_return</span>
              返回学习界面
            </button>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-black text-steam-dark truncate">{title || 'IDE 运行窗口'}</div>
                <div className="text-[11px] text-gray-500 font-medium truncate">{url}</div>
              </div>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                data-external-viewer="off"
                className="inline-flex items-center gap-1 rounded-lg border border-steam-dark/20 bg-paper-bg px-2.5 py-1.5 text-[11px] font-black text-steam-dark"
              >
                <span className="material-icons-round text-sm">open_in_new</span>
                新页面打开
              </a>
            </div>
          </header>
          <div className="flex-1 bg-gray-50">
            <iframe
              key={url}
              src={url}
              title={title || 'IDE 运行窗口'}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </aside>
    </>
  );
};
