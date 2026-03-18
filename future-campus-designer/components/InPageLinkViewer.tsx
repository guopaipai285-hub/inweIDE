import React from 'react';

interface InPageLinkViewerProps {
  isOpen: boolean;
  title: string;
  url: string;
  onClose: () => void;
}

export const InPageLinkViewer: React.FC<InPageLinkViewerProps> = ({ isOpen, title, url, onClose }) => {
  return (
    <div
      className={`fixed inset-0 z-[80] transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      aria-hidden={!isOpen}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <section className="absolute inset-3 md:inset-8 bg-white rounded-3xl border-2 border-steam-dark shadow-2xl overflow-hidden flex flex-col">
        <header className="px-4 py-3 border-b border-gray-200 bg-paper-bg/80">
          <div className="flex items-center justify-between gap-2 mb-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-steam-dark text-white text-xs font-black"
            >
              <span className="material-icons-round text-sm">keyboard_return</span>
              返回学习页
            </button>
            <a
              href={url}
              data-external-viewer="off"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-steam-dark text-xs font-black text-steam-dark bg-white"
            >
              <span className="material-icons-round text-sm">open_in_new</span>
              新页面打开
            </a>
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black text-steam-dark truncate">
              {title || '站内查看窗口'}
            </div>
            <div className="text-[11px] text-gray-500 font-medium truncate">{url}</div>
          </div>
        </header>
        <div className="flex-1 bg-gray-50">
          <iframe
            key={url}
            src={url}
            title={title || '站内查看窗口'}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
};
