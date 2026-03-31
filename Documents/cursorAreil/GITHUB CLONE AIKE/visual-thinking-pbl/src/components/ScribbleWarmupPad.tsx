import React, { useEffect, useRef, useState } from 'react';
import { Brush, Eraser, RotateCcw, Undo2 } from 'lucide-react';

type WarmupExample = {
  id: string;
  src: string;
  title: string;
  tip: string;
};

type ScribbleWarmupPadProps = {
  examples: WarmupExample[];
};

const BRUSH_COLORS = ['#111827', '#ef8d63', '#4d96ff', '#6bcb77', '#ffffff'];
const BRUSH_SIZES = [4, 8, 14];
const CANVAS_HEIGHT = 360;
const CANVAS_BACKGROUND = '#fffdf6';

export default function ScribbleWarmupPad({ examples }: ScribbleWarmupPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0]);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1]);
  const [toolMode, setToolMode] = useState<'brush' | 'eraser'>('brush');
  const [history, setHistory] = useState<string[]>([]);

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext('2d');
  };

  const snapshotCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((current) => [...current, canvas.toDataURL('image/png')]);
  };

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = CANVAS_BACKGROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(17, 24, 39, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 24; x < canvas.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 24; y < canvas.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const restoreFromDataUrl = (dataUrl: string) => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;

    const image = new Image();
    image.onload = () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    };
    image.src = dataUrl;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const updateCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const nextWidth = Math.max(Math.floor(wrapper.clientWidth), 280);
      const nextHeight = CANVAS_HEIGHT;
      const previous = canvas.width > 0 && canvas.height > 0 ? canvas.toDataURL('image/png') : null;

      canvas.width = nextWidth * dpr;
      canvas.height = nextHeight * dpr;
      canvas.style.width = `${nextWidth}px`;
      canvas.style.height = `${nextHeight}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (previous) {
        restoreFromDataUrl(previous);
      } else {
        resetCanvas();
      }
    };

    updateCanvasSize();

    const observer = new ResizeObserver(() => updateCanvasSize());
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const drawSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = getCanvasContext();
    if (!ctx) return;

    ctx.strokeStyle = toolMode === 'eraser' ? CANVAS_BACKGROUND : brushColor;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const point = getPoint(event);
    if (!point) return;

    snapshotCanvas();
    isDrawingRef.current = true;
    lastPointRef.current = point;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawSegment(point, point);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const point = getPoint(event);
    if (!point) return;
    drawSegment(lastPointRef.current, point);
    lastPointRef.current = point;
  };

  const stopDrawing = (event?: React.PointerEvent<HTMLCanvasElement>) => {
    if (event) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if capture is already released.
      }
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    setHistory((current) => {
      if (current.length === 0) return current;
      const previous = current[current.length - 1];
      restoreFromDataUrl(previous);
      return current.slice(0, -1);
    });
  };

  const handleClear = () => {
    resetCanvas();
    setHistory([]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
      <div className="rounded-[2rem] border-4 border-on-surface bg-surface-container-lowest p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)]">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-on-surface bg-white px-4 py-2 shadow-[3px_3px_0px_0px_rgba(31,41,55,0.12)]">
            <Brush className="h-4 w-4 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.24em] text-on-surface">案例参考</span>
          </div>

          <div className="space-y-4">
            {examples.map((example) => (
              <div
                key={example.id}
                className="overflow-hidden rounded-[1.6rem] border-4 border-on-surface bg-white shadow-[5px_5px_0px_0px_rgba(31,41,55,0.1)]"
              >
                <img
                  src={example.src}
                  alt={example.title}
                  className="h-[220px] w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
                <div className="space-y-1 border-t-4 border-on-surface/10 px-4 py-4">
                  <h3 className="text-xl font-black font-headline text-on-surface">
                    {example.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-on-surface/70">
                    {example.tip}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border-4 border-on-surface bg-white p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h3 className="text-2xl font-black font-headline text-on-surface">试着让乱线活起来</h3>
              <p className="mt-1 text-base leading-relaxed text-on-surface/70">
                先看看左边的小例子，再在画板里加上眼睛、嘴巴、手脚，让一团乱线变成一个有趣角色。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BRUSH_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBrushSize(size)}
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-2 text-sm font-bold transition-all ${
                    brushSize === size
                      ? 'border-on-surface bg-primary text-white'
                      : 'border-on-surface/20 bg-surface-container-lowest text-on-surface'
                  }`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: Math.max(size, 6), height: Math.max(size, 6) }}
                  />
                  {size === 4 ? '细' : size === 8 ? '中' : '粗'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border-2 border-dashed border-on-surface/15 bg-surface-container-lowest px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setToolMode('brush')}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                  toolMode === 'brush'
                    ? 'border-on-surface bg-primary text-white'
                    : 'border-on-surface/20 bg-white text-on-surface'
                }`}
              >
                <Brush className="h-4 w-4" />
                画笔
              </button>
              <button
                type="button"
                onClick={() => setToolMode('eraser')}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                  toolMode === 'eraser'
                    ? 'border-on-surface bg-primary text-white'
                    : 'border-on-surface/20 bg-white text-on-surface'
                }`}
              >
                <Eraser className="h-4 w-4" />
                橡皮擦
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BRUSH_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`切换颜色 ${color}`}
                  onClick={() => {
                    setBrushColor(color);
                    setToolMode('brush');
                  }}
                  className={`h-9 w-9 rounded-full border-[3px] transition-transform ${
                    brushColor === color ? 'scale-110 border-on-surface' : 'border-white'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-on-surface bg-white px-4 py-2 text-sm font-bold text-on-surface transition-all disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" />
                撤回
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-on-surface bg-white px-4 py-2 text-sm font-bold text-on-surface transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                清空
              </button>
            </div>
          </div>

          <div
            ref={wrapperRef}
            className="overflow-hidden rounded-[1.8rem] border-4 border-on-surface bg-[#fffdf6] shadow-[inset_0_0_0_1px_rgba(17,24,39,0.03)]"
          >
            <canvas
              ref={canvasRef}
              className="block w-full touch-none cursor-crosshair"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={stopDrawing}
              onPointerLeave={stopDrawing}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
