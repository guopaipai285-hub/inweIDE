import React from 'react';

type ViewerState = {
  title: string;
  url: string;
};

const isPrimaryPlainClick = (event: React.MouseEvent<HTMLElement>) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

const shouldOpenInViewer = (anchor: HTMLAnchorElement) => {
  if (anchor.dataset.externalViewer === 'off' || anchor.dataset.allowExternal === 'true') {
    return false;
  }

  const rawHref = anchor.getAttribute('href');
  if (!rawHref) return false;
  if (!/^https?:\/\//i.test(rawHref)) return false;

  try {
    const url = new URL(rawHref, window.location.href);
    return url.origin !== window.location.origin;
  } catch {
    return false;
  }
};

const getAnchorTitle = (anchor: HTMLAnchorElement) => {
  const datasetTitle = anchor.dataset.viewerTitle?.trim();
  if (datasetTitle) return datasetTitle;

  const titleAttr = anchor.getAttribute('title')?.trim();
  if (titleAttr) return titleAttr;

  const text = anchor.textContent?.replace(/\s+/g, ' ').trim();
  return text || '站内查看窗口';
};

export const useInPageExternalViewer = () => {
  const [viewer, setViewer] = React.useState<ViewerState | null>(null);

  const closeViewer = React.useCallback(() => {
    setViewer(null);
  }, []);

  const handleExternalLinkCapture = React.useCallback<React.MouseEventHandler<HTMLElement>>((event) => {
    if (!isPrimaryPlainClick(event)) return;

    const target = event.target;
    if (!(target instanceof Element)) return;

    const anchor = target.closest('a[href]');
    if (!(anchor instanceof HTMLAnchorElement)) return;
    if (!shouldOpenInViewer(anchor)) return;

    event.preventDefault();
    setViewer({
      title: getAnchorTitle(anchor),
      url: anchor.href,
    });
  }, []);

  return {
    viewer,
    closeViewer,
    handleExternalLinkCapture,
  };
};

interface InPageExternalViewerProps {
  viewer: ViewerState | null;
  onClose: () => void;
}

export const InPageExternalViewer: React.FC<InPageExternalViewerProps> = ({ viewer, onClose }) => {
  const isOpen = Boolean(viewer);

  return (
    <div
      className={`fixed inset-0 z-[140] transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      aria-hidden={!isOpen}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div
        className="absolute inset-0 flex justify-end p-3 pl-[86px] md:p-6 md:pl-[124px] lg:p-8 lg:pl-[144px]"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <section
          className="flex h-full w-full max-w-[1240px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-black text-white"
              >
                <span className="material-symbols-outlined text-sm">keyboard_return</span>
                返回课程页
              </button>
              {viewer ? (
                <a
                  href={viewer.url}
                  data-external-viewer="off"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-700"
                >
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                  新页面打开
                </a>
              ) : null}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-black text-slate-900">{viewer?.title || '站内查看窗口'}</div>
              <div className="truncate text-[11px] font-medium text-slate-500">{viewer?.url || ''}</div>
            </div>
          </header>
          <div className="flex-1 bg-slate-100">
            {viewer ? (
              <iframe
                key={viewer.url}
                src={viewer.url}
                title={viewer.title}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
};
