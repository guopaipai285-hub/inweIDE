import React, { useEffect, useRef, useState } from 'react';
import { LessonImageAnnotator } from '../types';
import { useCoursePersistence } from './HostBridge';

interface SegmentImageAnnotatorProps {
  annotator: LessonImageAnnotator;
}

export const SegmentImageAnnotator: React.FC<SegmentImageAnnotatorProps> = ({ annotator }) => {
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [brushSize, setBrushSize] = useState(8);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageRef = useRef<HTMLImageElement | null>(null);
  const isDrawingRef = useRef(false);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const raw = getItem(annotator.storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.imageDataUrl === 'string') {
        setImageDataUrl(parsed.imageDataUrl);
      }
      if (typeof parsed?.brushSize === 'number') {
        setBrushSize(parsed.brushSize);
      }
    } catch {
      // ignore malformed storage
    }
  }, [annotator.storageKey, getItem]);

  useEffect(() => {
    setItem(
      annotator.storageKey,
      JSON.stringify({
        imageDataUrl,
        brushSize,
      }),
      'image-annotator-update',
    );
  }, [annotator.storageKey, imageDataUrl, brushSize, setItem]);

  const drawBaseImage = (image: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const maxWidth = 980;
    const width = Math.min(maxWidth, image.naturalWidth || maxWidth);
    const scale = width / (image.naturalWidth || width);
    const height = Math.max(220, Math.round((image.naturalHeight || 600) * scale));

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, width, height);
  };

  useEffect(() => {
    if (!imageDataUrl) return;
    const image = new Image();
    image.onload = () => {
      baseImageRef.current = image;
      drawBaseImage(image);
    };
    image.src = imageDataUrl;
  }, [imageDataUrl]);

  const getCanvasPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return { x, y };
  };

  const startDrawing: React.PointerEventHandler<HTMLCanvasElement> = (event) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(event);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ef476f';
    ctx.lineWidth = brushSize;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const draw: React.PointerEventHandler<HTMLCanvasElement> = (event) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing: React.PointerEventHandler<HTMLCanvasElement> = (event) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.closePath();
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleUpload: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.currentTarget.value = '';
    try {
      const { compressImage } = await import('../../utils/imageCompression');
      const compressedDataUrl = await compressImage(file);
      setImageDataUrl(compressedDataUrl);
    } catch {
      // 压缩失败时回退到原始读取
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (result) setImageDataUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearMarks = () => {
    const baseImage = baseImageRef.current;
    if (!baseImage) return;
    drawBaseImage(baseImage);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'ai-image-marked.png';
    a.click();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-3">
      <div className="text-sm font-black text-steam-dark">{annotator.title}</div>
      {annotator.note ? <p className="text-xs text-gray-600 font-medium">{annotator.note}</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-steam-blue text-white text-xs font-black cursor-pointer">
          <span className="material-icons-round text-sm">upload</span>
          上传图片
          <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} />
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700">
          画笔粗细
          <input
            type="range"
            min={3}
            max={20}
            value={brushSize}
            onChange={(event) => setBrushSize(Number(event.target.value))}
          />
          <span className="font-black">{brushSize}</span>
        </label>
        <button
          type="button"
          onClick={handleClearMarks}
          className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-black text-gray-700"
        >
          清除圈画
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="px-3 py-2 rounded-lg bg-steam-dark text-white text-xs font-black"
        >
          下载标注图
        </button>
      </div>

      {imageDataUrl ? (
        <div className="rounded-lg border border-gray-200 bg-paper-bg/40 p-2">
          <canvas
            ref={canvasRef}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerLeave={stopDrawing}
            className="w-full rounded-md bg-white touch-none cursor-crosshair"
          />
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-gray-300 bg-paper-bg/50 p-6 text-center text-xs font-semibold text-gray-500">
          先上传一张 AI 图或本地图片，再用画笔圈出“可以保留的亮点”。
        </div>
      )}
    </div>
  );
};
