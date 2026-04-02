import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Eraser,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Save,
  Send,
  Square,
  Triangle,
  Undo2,
} from 'lucide-react';
import { Button } from '@/src/components/ui-elements';
import { cn } from '@/src/lib/utils';

type PracticeCanvasProps = {
  lessonId: string;
  lessonTitle: string;
  activity: {
    number: string;
    title: string;
    desc: string;
  };
};

type ToolMode = 'draw' | 'eraser';
type PaperType = 'blank' | 'lined' | 'grid' | 'triangle' | 'storyboard';
type StrokeSize = 'fine' | 'medium' | 'bold';
type SavedPracticeWork = {
  id: string;
  title: string;
  lessonId: string;
  lessonTitle: string;
  activityTitle: string;
  paperType: PaperType;
  image: string;
  createdAt: string;
};

const PRACTICE_WORKS_KEY = 'practice_canvas_works';
const PORTFOLIO_WORKS_KEY = 'portfolio_works';
const CANVAS_HEIGHT = 700;
const COLORS = [
  '#111827', '#4b5563', '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899',
];

const PAPER_OPTIONS: Array<{
  id: PaperType;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'blank', label: '空白纸', icon: <Square className="w-4 h-4" /> },
  { id: 'lined', label: '条纹纸', icon: <Minus className="w-4 h-4" /> },
  { id: 'grid', label: '方格纸', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'triangle', label: '三角纸', icon: <Triangle className="w-4 h-4" /> },
  { id: 'storyboard', label: '故事板', icon: <BookOpen className="w-4 h-4" /> },
];

function readPracticeWorks(): SavedPracticeWork[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PRACTICE_WORKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writePracticeWorks(works: SavedPracticeWork[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PRACTICE_WORKS_KEY, JSON.stringify(works));
}

function readPortfolioWorks(): any[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_WORKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function makeSvgDataUri(svg: string) {
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

function getPaperBackground(paperType: PaperType) {
  switch (paperType) {
    case 'lined':
      return {
        backgroundColor: '#fffef8',
        backgroundImage: [
          'linear-gradient(to right, rgba(239,68,68,0.24) 0, rgba(239,68,68,0.24) 2px, transparent 2px)',
          'repeating-linear-gradient(to bottom, transparent 0, transparent 39px, rgba(59,130,246,0.16) 39px, rgba(59,130,246,0.16) 41px)',
        ].join(','),
        backgroundSize: '100% 100%, 100% 40px',
        backgroundPosition: '48px 0, 0 20px',
      } as React.CSSProperties;
    case 'grid':
      return {
        backgroundColor: '#fffef8',
        backgroundImage: [
          'linear-gradient(rgba(17,24,39,0.08) 1px, transparent 1px)',
          'linear-gradient(90deg, rgba(17,24,39,0.08) 1px, transparent 1px)',
        ].join(','),
        backgroundSize: '34px 34px',
      } as React.CSSProperties;
    case 'triangle':
      return {
        backgroundColor: '#fffef8',
        backgroundImage: makeSvgDataUri(`
          <svg xmlns="http://www.w3.org/2000/svg" width="72" height="62.35" viewBox="0 0 72 62.35">
            <g fill="none" stroke="%2311182740" stroke-width="1.2">
              <path d="M0 62.35 36 0l36 62.35Z"/>
              <path d="M-36 62.35 0 0l36 62.35Z"/>
              <path d="M36 62.35 72 0l36 62.35Z"/>
              <path d="M18 31.175h36"/>
              <path d="M0 62.35h72"/>
            </g>
          </svg>
        `),
        backgroundSize: '72px 62.35px',
      } as React.CSSProperties;
    default:
      return {
        backgroundColor: '#fffef8',
        backgroundImage:
          'radial-gradient(circle at 1px 1px, rgba(17,24,39,0.06) 1px, transparent 0)',
        backgroundSize: '24px 24px',
      } as React.CSSProperties;
  }
}

export default function PracticeCanvas({
  lessonId,
  lessonTitle,
  activity,
}: PracticeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const previousPaperTypeRef = useRef<PaperType>('blank');

  const [toolMode, setToolMode] = useState<ToolMode>('draw');
  const [strokeSize, setStrokeSize] = useState<StrokeSize>('medium');
  const [brushColor, setBrushColor] = useState(COLORS[0]);
  const [paperType, setPaperType] = useState<PaperType>('blank');
  const [history, setHistory] = useState<string[]>([]);
  const [savedWorks, setSavedWorks] = useState<SavedPracticeWork[]>(() => readPracticeWorks());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [storyboardPages, setStoryboardPages] = useState<(string | null)[]>([null]);
  const [storyboardPageIndex, setStoryboardPageIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('开始画吧，完成后可以先保存草稿，再提交到作品集。');

  const currentLineWidth =
    toolMode === 'eraser'
      ? strokeSize === 'fine' ? 14 : strokeSize === 'medium' ? 22 : 30
      : strokeSize === 'fine' ? 3 : strokeSize === 'medium' ? 6 : 11;
  const paperStyle = useMemo(() => getPaperBackground(paperType), [paperType]);

  const resizeCanvas = (restoreImage?: string | null) => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const dpr = window.devicePixelRatio || 1;
    const nextWidth = Math.max(Math.floor(wrapper.clientWidth), 320);

    canvas.width = nextWidth * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    canvas.style.width = `${nextWidth}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.clearRect(0, 0, nextWidth, CANVAS_HEIGHT);

    if (!restoreImage) return;

    const image = new Image();
    image.onload = () => {
      ctx.clearRect(0, 0, nextWidth, CANVAS_HEIGHT);
      ctx.drawImage(image, 0, 0, nextWidth, CANVAS_HEIGHT);
    };
    image.src = restoreImage;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const updateSize = () => {
      const previous = canvas.width > 0 && canvas.height > 0 ? canvas.toDataURL('image/png') : null;
      resizeCanvas(previous);
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext('2d');
  };

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const snapshotCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((current) => [...current, canvas.toDataURL('image/png')]);
  };

  const persistStoryboardPage = () => {
    const canvas = canvasRef.current;
    if (!canvas || paperType !== 'storyboard') return;
    const image = canvas.toDataURL('image/png');
    setStoryboardPages((current) =>
      current.map((page, index) => (index === storyboardPageIndex ? image : page)),
    );
  };

  const drawSegment = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    event?: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    const ctx = getCanvasContext();
    if (!ctx) return;

    if (toolMode === 'eraser') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = currentLineWidth;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    let lineWidth = currentLineWidth;
    if (event?.pointerType === 'pen' && event.pressure > 0) {
      lineWidth = Math.max(1.5, event.pressure * currentLineWidth * 1.8);
    }

    ctx.strokeStyle = brushColor;
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = lineWidth;
    ctx.globalAlpha = strokeSize === 'fine' ? 0.95 : strokeSize === 'medium' ? 0.88 : 0.8;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const stopDrawing = (event?: React.PointerEvent<HTMLCanvasElement>) => {
    if (event) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // ignore
      }
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
    if (paperType === 'storyboard') {
      persistStoryboardPage();
    }
  };

  useEffect(() => {
    if (paperType === 'storyboard') {
      resizeCanvas(storyboardPages[storyboardPageIndex] ?? null);
      setHistory([]);
      setStatusMessage(`故事板第 ${storyboardPageIndex + 1} 页，画完就可以继续翻到下一页。`);
    } else if (previousPaperTypeRef.current === 'storyboard') {
      resizeCanvas(null);
      setHistory([]);
      setStatusMessage('已切换回普通草纸。');
    }

    previousPaperTypeRef.current = paperType;
  }, [paperType, storyboardPageIndex, storyboardPages]);

  const handleUndo = () => {
    setHistory((current) => {
      if (current.length === 0) return current;
      const previous = current[current.length - 1];
      resizeCanvas(previous);
      if (paperType === 'storyboard') {
        setStoryboardPages((pages) =>
          pages.map((page, index) => (index === storyboardPageIndex ? previous : page)),
        );
      }
      return current.slice(0, -1);
    });
  };

  const handleClear = () => {
    resizeCanvas(null);
    setHistory([]);
    if (paperType === 'storyboard') {
      setStoryboardPages((pages) =>
        pages.map((page, index) => (index === storyboardPageIndex ? null : page)),
      );
    }
    setStatusMessage('画布已经清空，可以重新开始。');
  };

  const saveCurrentWork = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draft: SavedPracticeWork = {
      id: `${lessonId}-${activity.number}-${Date.now()}`,
      title: `${lessonTitle} · ${activity.title}`,
      lessonId,
      lessonTitle,
      activityTitle: activity.title,
      paperType,
      image: canvas.toDataURL('image/png'),
      createdAt: new Date().toISOString(),
    };

    const nextWorks = [draft, ...savedWorks].slice(0, 18);
    setSavedWorks(nextWorks);
    writePracticeWorks(nextWorks);
    setDrawerOpen(true);
    setStatusMessage('已经保存到“我的作品”，你可以继续修改，或者直接提交到作品集。');
  };

  const submitToPortfolio = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const portfolioWorks = readPortfolioWorks();
    const nextWork = {
      id: `${lessonId}-${activity.number}-${Date.now()}`,
      image: canvas.toDataURL('image/png'),
      title: `${lessonTitle} · ${activity.title}`,
      description: `${activity.desc} 草纸类型：${PAPER_OPTIONS.find((item) => item.id === paperType)?.label ?? '空白纸'}`,
      layout: 'polaroid',
      rotation: (Math.random() - 0.5) * 6,
      sticker: 'sparkle',
    };

    window.localStorage.setItem(PORTFOLIO_WORKS_KEY, JSON.stringify([...portfolioWorks, nextWork]));
    setStatusMessage('已经提交到作品集。你去“我的作品集”页面就能看到这张练习。');
  };

  const jumpToStoryboardPage = (nextIndex: number) => {
    persistStoryboardPage();
    setStoryboardPageIndex(nextIndex);
  };

  const addStoryboardPage = () => {
    persistStoryboardPage();
    setStoryboardPages((current) => {
      const next = [...current, null];
      setStoryboardPageIndex(next.length - 1);
      return next;
    });
    setHistory([]);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[2.5rem] border-4 border-primary bg-white shadow-[0_0_60px_rgba(var(--primary-rgb),0.15)] overflow-hidden">
        <div className="border-b-4 border-on-surface/10 bg-surface-container-lowest/70 px-6 py-5">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-black text-lg">
                  {activity.number}
                </div>
                <h4 className="font-headline text-2xl font-black text-on-surface">
                  {activity.title}
                </h4>
              </div>
              <p className="text-base leading-relaxed text-on-surface/70 max-w-3xl">
                {activity.desc}
              </p>
              <p className="text-sm font-bold text-primary">{statusMessage}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PAPER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaperType(option.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-black transition-all',
                    paperType === option.id
                      ? 'border-on-surface bg-primary text-white shadow-[4px_4px_0px_0px_rgba(31,41,55,0.18)]'
                      : 'border-on-surface/15 bg-white text-on-surface hover:bg-surface-container-lowest',
                  )}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-b-4 border-on-surface/10 bg-white px-6 py-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-on-surface/60">画笔粗细</span>
                <SizeChip
                  active={strokeSize === 'fine'}
                  label="细"
                  previewClassName="w-5 h-[3px]"
                  onClick={() => {
                    setStrokeSize('fine');
                    setToolMode('draw');
                  }}
                />
                <SizeChip
                  active={strokeSize === 'medium'}
                  label="中"
                  previewClassName="w-5 h-[6px]"
                  onClick={() => {
                    setStrokeSize('medium');
                    setToolMode('draw');
                  }}
                />
                <SizeChip
                  active={strokeSize === 'bold'}
                  label="粗"
                  previewClassName="w-5 h-[10px]"
                  onClick={() => {
                    setStrokeSize('bold');
                    setToolMode('draw');
                  }}
                />
                <button
                  type="button"
                  onClick={() => setToolMode('eraser')}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-black transition-all',
                    toolMode === 'eraser'
                      ? 'border-on-surface bg-primary text-white shadow-[4px_4px_0px_0px_rgba(31,41,55,0.18)]'
                      : 'border-on-surface/15 bg-white text-on-surface hover:bg-surface-container-lowest',
                  )}
                >
                  <Eraser className="w-4 h-4" />
                  <span>橡皮</span>
                </button>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`切换颜色 ${color}`}
                    onClick={() => {
                      setBrushColor(color);
                      setToolMode('draw');
                    }}
                    className={cn(
                      'h-8 w-8 rounded-full border-2 transition-all',
                      brushColor === color ? 'scale-110 border-on-surface shadow-md' : 'border-on-surface/10',
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="h-11 px-4 rounded-xl border-2 border-on-surface/10 text-on-surface disabled:text-on-surface/25"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>撤回</span>
                </Button>
                <Button variant="ghost" onClick={handleClear} className="h-11 px-4 rounded-xl border-2 border-on-surface/10 text-on-surface">
                  <RotateCcw className="w-4 h-4" />
                  <span>清空</span>
                </Button>
                <Button variant="ghost" onClick={saveCurrentWork} className="h-11 px-4 rounded-xl border-2 border-on-surface/10 text-on-surface">
                  <Save className="w-4 h-4" />
                  <span>保存草稿</span>
                </Button>
                <Button variant="ghost" onClick={() => setDrawerOpen((current) => !current)} className="h-11 px-4 rounded-xl border-2 border-on-surface/10 text-on-surface">
                  <BookOpen className="w-4 h-4" />
                  <span>我的作品</span>
                </Button>
                <Button onClick={submitToPortfolio} className="h-11 px-5 rounded-xl font-black">
                  <span>提交作品</span>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {paperType === 'storyboard' ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-on-surface/60">故事板分页</span>
                <Button
                  variant="ghost"
                  onClick={() => jumpToStoryboardPage(Math.max(0, storyboardPageIndex - 1))}
                  disabled={storyboardPageIndex === 0}
                  className="h-10 px-3 rounded-xl border-2 border-on-surface/10 text-on-surface disabled:text-on-surface/25"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>上一页</span>
                </Button>
                <div className="rounded-xl border-2 border-on-surface/10 px-4 py-2 text-sm font-black text-on-surface">
                  第 {storyboardPageIndex + 1} / {storyboardPages.length} 页
                </div>
                <Button
                  variant="ghost"
                  onClick={() =>
                    jumpToStoryboardPage(
                      Math.min(storyboardPages.length - 1, storyboardPageIndex + 1),
                    )
                  }
                  disabled={storyboardPageIndex >= storyboardPages.length - 1}
                  className="h-10 px-3 rounded-xl border-2 border-on-surface/10 text-on-surface disabled:text-on-surface/25"
                >
                  <span>下一页</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  onClick={addStoryboardPage}
                  className="h-10 px-3 rounded-xl border-2 border-on-surface/10 text-on-surface"
                >
                  <Plus className="w-4 h-4" />
                  <span>新增一页</span>
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-6">
          <div
            ref={wrapperRef}
            className="relative overflow-hidden rounded-[2rem] border-4 border-on-surface bg-[#fffef8] shadow-[inset_0_0_0_1px_rgba(17,24,39,0.04)]"
            style={{ height: CANVAS_HEIGHT }}
          >
            <div className="absolute inset-0" style={paperStyle} />

            {paperType === 'storyboard' ? (
              <div className="absolute inset-0 p-8 pointer-events-none">
                <div className="h-full rounded-[1.5rem] border-[3px] border-on-surface/35 bg-transparent p-5 flex flex-col">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-black tracking-[0.18em] text-on-surface/55">STORYBOARD</span>
                    <span className="text-sm font-black text-on-surface/55">第 {storyboardPageIndex + 1} 页</span>
                  </div>
                  <div className="flex-1 rounded-[1.25rem] border-[3px] border-on-surface/28 bg-white/22" />
                  <div className="pt-4 space-y-3">
                    <div className="h-[2px] rounded-full bg-on-surface/15" />
                    <div className="h-[2px] rounded-full bg-on-surface/15" />
                    <div className="h-[2px] w-4/5 rounded-full bg-on-surface/15" />
                  </div>
                </div>
              </div>
            ) : null}

            <canvas
              ref={canvasRef}
              className={cn(
                'absolute inset-0 block w-full h-full touch-none',
                toolMode === 'eraser' ? 'cursor-cell' : 'cursor-crosshair',
              )}
              onPointerDown={(event) => {
                const point = getPoint(event);
                if (!point) return;
                snapshotCanvas();
                isDrawingRef.current = true;
                lastPointRef.current = point;
                event.currentTarget.setPointerCapture(event.pointerId);
                drawSegment(point, point, event);
              }}
              onPointerMove={(event) => {
                if (!isDrawingRef.current || !lastPointRef.current) return;
                const point = getPoint(event);
                if (!point) return;
                drawSegment(lastPointRef.current, point, event);
                lastPointRef.current = point;
              }}
              onPointerUp={stopDrawing}
              onPointerLeave={stopDrawing}
            />
          </div>
        </div>
      </div>

      {drawerOpen ? (
        <div className="rounded-[2rem] border-4 border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h5 className="font-headline text-2xl font-black text-white">我的练习草稿</h5>
              <p className="text-sm text-white/65">这里会保存你在练习区手动画下的草稿。</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-black uppercase tracking-[0.24em] text-primary-container">
              <CheckCircle className="w-3 h-3" />
              {savedWorks.length} 份
            </span>
          </div>

          {savedWorks.length === 0 ? (
            <div className="rounded-[1.5rem] border-2 border-dashed border-white/15 px-6 py-10 text-center text-white/65">
              还没有保存的草稿，先在上面画一张吧。
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
              {savedWorks.map((work) => (
                <div key={work.id} className="rounded-[1.5rem] border-2 border-white/10 bg-white p-3 text-on-surface shadow-lg">
                  <div className="aspect-[4/3] overflow-hidden rounded-[1rem] border-2 border-on-surface/10 bg-surface-container-lowest">
                    <img src={work.image} alt={work.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-3 space-y-1">
                    <p className="text-sm font-black leading-snug">{work.activityTitle}</p>
                    <p className="text-xs text-on-surface/60">
                      {PAPER_OPTIONS.find((item) => item.id === work.paperType)?.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function SizeChip({
  active,
  label,
  previewClassName,
  onClick,
}: {
  active: boolean;
  label: string;
  previewClassName: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-black transition-all',
        active
          ? 'border-on-surface bg-primary text-white shadow-[4px_4px_0px_0px_rgba(31,41,55,0.18)]'
          : 'border-on-surface/15 bg-white text-on-surface hover:bg-surface-container-lowest',
      )}
    >
      <span className={cn('rounded-full bg-current', previewClassName)} />
      <span>{label}</span>
    </button>
  );
}
