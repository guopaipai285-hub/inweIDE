import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCoursePersistence } from './HostBridge';

type AssetKey =
  | 'desk'
  | 'seat'
  | 'window'
  | 'plantPalm'
  | 'plantBush'
  | 'bookshelfTall'
  | 'bookshelfLow'
  | 'door'
  | 'blackboard'
  | 'teacherDesk'
  | 'podium'
  | 'aisle';
type ToolMode = 'select' | 'draw_wall';

interface AssetDefinition {
  key: AssetKey;
  label: string;
  icon: string;
  hint: string;
}

interface PlacedAsset {
  id: string;
  key: AssetKey;
  x: number; // center x (%)
  y: number; // center y (%)
  rotation: number;
  scale: number; // uniform
  scaleX: number; // horizontal stretch
  scaleY: number; // vertical stretch
}

interface WallRect {
  id: string;
  x: number; // left (%)
  y: number; // top (%)
  width: number; // %
  height: number; // %
}

type SelectionState =
  | { kind: 'asset'; id: string }
  | { kind: 'wall'; id: string }
  | null;

const STORAGE_KEY = 'fc-p4-local-sandbox-v3';

const ASSET_LIBRARY: AssetDefinition[] = [
  { key: 'desk', label: '课桌', icon: 'table_restaurant', hint: '木质桌面+金属桌腿' },
  { key: 'seat', label: '座椅', icon: 'chair_alt', hint: '靠背座椅，可成组摆放' },
  { key: 'window', label: '窗户', icon: 'window', hint: '玻璃贴图+分格窗框' },
  { key: 'plantPalm', label: '绿植A', icon: 'park', hint: '高株绿植+花盆底座' },
  { key: 'plantBush', label: '绿植B', icon: 'spa', hint: '矮灌木绿植贴图' },
  { key: 'bookshelfTall', label: '书架A', icon: 'shelves', hint: '高书架+分层书脊' },
  { key: 'bookshelfLow', label: '书架B', icon: 'inventory_2', hint: '低矮书架+展示台' },
  { key: 'door', label: '教室门', icon: 'door_front', hint: '木门+门把手' },
  { key: 'blackboard', label: '黑板', icon: 'tv', hint: '板书区域+粉笔痕迹' },
  { key: 'teacherDesk', label: '讲桌', icon: 'table_bar', hint: '讲课操作台' },
  { key: 'podium', label: '讲台', icon: 'square_foot', hint: '讲台高差平台' },
  { key: 'aisle', label: '通道', icon: 'linear_scale', hint: '通行动线区域' },
];

const ASSET_MAP = Object.fromEntries(ASSET_LIBRARY.map((asset) => [asset.key, asset])) as Record<AssetKey, AssetDefinition>;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const makeAsset = (key: AssetKey, offset = 0): PlacedAsset => ({
  id: `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  key,
  x: clamp(52 + offset * 2.5, 6, 94),
  y: clamp(56 + offset * 1.5, 8, 92),
  rotation: 0,
  scale: 100,
  scaleX: 100,
  scaleY: 100,
});

const toAssetBounds = (asset: PlacedAsset) => {
  const sizeByType: Record<AssetKey, { w: number; h: number }> = {
    desk: { w: 92, h: 62 },
    seat: { w: 62, h: 62 },
    window: { w: 88, h: 62 },
    plantPalm: { w: 62, h: 76 },
    plantBush: { w: 72, h: 62 },
    bookshelfTall: { w: 80, h: 84 },
    bookshelfLow: { w: 96, h: 64 },
    door: { w: 76, h: 102 },
    blackboard: { w: 130, h: 64 },
    teacherDesk: { w: 106, h: 66 },
    podium: { w: 128, h: 76 },
    aisle: { w: 154, h: 44 },
  };
  return sizeByType[asset.key];
};

interface DragState {
  kind: 'asset' | 'wall';
  id: string;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
}

interface DrawWallState {
  startX: number;
  startY: number;
}

export const ThreeDBuilderChallenge: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const drawWallRef = useRef<DrawWallState | null>(null);

  const [assets, setAssets] = useState<PlacedAsset[]>([]);
  const [walls, setWalls] = useState<WallRect[]>([]);
  const [draftWall, setDraftWall] = useState<WallRect | null>(null);
  const [selection, setSelection] = useState<SelectionState>(null);
  const [sunMode, setSunMode] = useState(false);
  const [sunAngle, setSunAngle] = useState(42);
  const [mode, setMode] = useState<ToolMode>('select');
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.assets)) {
        const normalizedAssets = parsed.assets.map((asset: PlacedAsset) => ({
          ...asset,
          scale: typeof asset.scale === 'number' ? asset.scale : 100,
          scaleX: typeof asset.scaleX === 'number' ? asset.scaleX : 100,
          scaleY: typeof asset.scaleY === 'number' ? asset.scaleY : 100,
        }));
        setAssets(normalizedAssets);
      }
      if (Array.isArray(parsed?.walls)) setWalls(parsed.walls);
      if (typeof parsed?.sunMode === 'boolean') setSunMode(parsed.sunMode);
      if (typeof parsed?.sunAngle === 'number') setSunAngle(clamp(parsed.sunAngle, 0, 180));
      if (parsed?.mode === 'select' || parsed?.mode === 'draw_wall') setMode(parsed.mode);
    } catch {
      // ignore malformed storage
    }
  }, [getItem]);

  useEffect(() => {
    setItem(
      STORAGE_KEY,
      JSON.stringify({ assets, walls, sunMode, sunAngle, mode }),
      '3d-builder-state',
    );
  }, [assets, walls, sunMode, sunAngle, mode, setItem]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const scene = sceneRef.current;
      if (!scene) return;
      const rect = scene.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (drawWallRef.current) {
        const curX = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
        const curY = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
        const sx = drawWallRef.current.startX;
        const sy = drawWallRef.current.startY;
        const x = Math.min(sx, curX);
        const y = Math.min(sy, curY);
        const width = Math.abs(curX - sx);
        const height = Math.abs(curY - sy);
        setDraftWall({ id: 'draft-wall', x, y, width, height });
        return;
      }

      if (!dragRef.current) return;
      const dxPercent = ((event.clientX - dragRef.current.startClientX) / rect.width) * 100;
      const dyPercent = ((event.clientY - dragRef.current.startClientY) / rect.height) * 100;

      if (dragRef.current.kind === 'asset') {
        const nextX = clamp(dragRef.current.startX + dxPercent, 4, 96);
        const nextY = clamp(dragRef.current.startY + dyPercent, 6, 92);
        setAssets((prev) => prev.map((item) => (item.id === dragRef.current?.id ? { ...item, x: nextX, y: nextY } : item)));
      } else {
        const wall = walls.find((w) => w.id === dragRef.current?.id);
        if (!wall) return;
        const nextX = clamp(dragRef.current.startX + dxPercent, 0, 100 - wall.width);
        const nextY = clamp(dragRef.current.startY + dyPercent, 0, 100 - wall.height);
        setWalls((prev) => prev.map((w) => (w.id === dragRef.current?.id ? { ...w, x: nextX, y: nextY } : w)));
      }
    };

    const handlePointerUp = () => {
      if (drawWallRef.current && draftWall) {
        if (draftWall.width >= 2.5 && draftWall.height >= 2.5) {
          const finalized: WallRect = {
            ...draftWall,
            id: `wall-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          };
          setWalls((prev) => [...prev, finalized]);
          setSelection({ kind: 'wall', id: finalized.id });
        }
      }
      drawWallRef.current = null;
      dragRef.current = null;
      setDraftWall(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draftWall, walls]);

  const selectedAsset = useMemo(() => {
    if (!selection || selection.kind !== 'asset') return null;
    return assets.find((asset) => asset.id === selection.id) ?? null;
  }, [selection, assets]);

  const selectedWall = useMemo(() => {
    if (!selection || selection.kind !== 'wall') return null;
    return walls.find((wall) => wall.id === selection.id) ?? null;
  }, [selection, walls]);

  const counts = useMemo(() => {
    const base: Record<AssetKey, number> = {
      desk: 0,
      seat: 0,
      window: 0,
      plantPalm: 0,
      plantBush: 0,
      bookshelfTall: 0,
      bookshelfLow: 0,
      door: 0,
      blackboard: 0,
      teacherDesk: 0,
      podium: 0,
      aisle: 0,
    };
    assets.forEach((item) => {
      base[item.key] += 1;
    });
    return base;
  }, [assets]);

  const progress = useMemo(() => {
    const requiredHit =
      (counts.desk > 0 ? 1 : 0) +
      (counts.window > 0 ? 1 : 0) +
      (counts.plantPalm + counts.plantBush > 0 ? 1 : 0) +
      (counts.bookshelfTall + counts.bookshelfLow > 0 ? 1 : 0) +
      (counts.door > 0 ? 1 : 0) +
      (counts.blackboard > 0 ? 1 : 0) +
      (counts.teacherDesk > 0 ? 1 : 0) +
      (counts.podium > 0 ? 1 : 0) +
      (counts.aisle > 0 ? 1 : 0);
    const structureHit = walls.length > 0 ? 1 : 0;
    const base = ((requiredHit + structureHit) / 10) * 75;
    const bonus = (Math.min(assets.length, 12) / 12) * 25;
    return Math.round(clamp(base + bonus, 0, 100));
  }, [counts, walls.length, assets.length]);

  const addAsset = (key: AssetKey) => {
    const item = makeAsset(key, assets.length);
    setAssets((prev) => [...prev, item]);
    setSelection({ kind: 'asset', id: item.id });
  };

  const handleScenePointerDown: React.PointerEventHandler<HTMLDivElement> = (event) => {
    if (!sceneRef.current) return;
    if (mode !== 'draw_wall') {
      setSelection(null);
      return;
    }
    const rect = sceneRef.current.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    drawWallRef.current = { startX: x, startY: y };
    setDraftWall({ id: 'draft-wall', x, y, width: 0, height: 0 });
    setSelection(null);
  };

  const startAssetDrag = (event: React.PointerEvent<HTMLButtonElement>, item: PlacedAsset) => {
    if (mode === 'draw_wall') return;
    event.preventDefault();
    event.stopPropagation();
    setSelection({ kind: 'asset', id: item.id });
    dragRef.current = {
      kind: 'asset',
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: item.x,
      startY: item.y,
    };
  };

  const startWallDrag = (event: React.PointerEvent<HTMLButtonElement>, wall: WallRect) => {
    if (mode === 'draw_wall') return;
    event.preventDefault();
    event.stopPropagation();
    setSelection({ kind: 'wall', id: wall.id });
    dragRef.current = {
      kind: 'wall',
      id: wall.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: wall.x,
      startY: wall.y,
    };
  };

  const updateSelectedAsset = (patch: Partial<PlacedAsset>) => {
    if (!selectedAsset) return;
    setAssets((prev) => prev.map((item) => (item.id === selectedAsset.id ? { ...item, ...patch } : item)));
  };

  const updateSelectedWall = (patch: Partial<WallRect>) => {
    if (!selectedWall) return;
    setWalls((prev) =>
      prev.map((wall) => {
        if (wall.id !== selectedWall.id) return wall;
        const nextWidth = clamp(patch.width ?? wall.width, 2, 100);
        const nextHeight = clamp(patch.height ?? wall.height, 2, 100);
        const nextX = clamp(patch.x ?? wall.x, 0, 100 - nextWidth);
        const nextY = clamp(patch.y ?? wall.y, 0, 100 - nextHeight);
        return { ...wall, ...patch, width: nextWidth, height: nextHeight, x: nextX, y: nextY };
      }),
    );
  };

  const removeSelection = () => {
    if (!selection) return;
    if (selection.kind === 'asset') {
      setAssets((prev) => prev.filter((item) => item.id !== selection.id));
    } else {
      setWalls((prev) => prev.filter((wall) => wall.id !== selection.id));
    }
    setSelection(null);
  };

  const duplicateSelection = () => {
    if (selection?.kind === 'asset' && selectedAsset) {
      const copy: PlacedAsset = {
        ...selectedAsset,
        id: `${selectedAsset.key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        x: clamp(selectedAsset.x + 4, 4, 96),
        y: clamp(selectedAsset.y + 3, 6, 92),
      };
      setAssets((prev) => [...prev, copy]);
      setSelection({ kind: 'asset', id: copy.id });
      return;
    }
    if (selection?.kind === 'wall' && selectedWall) {
      const copy: WallRect = {
        ...selectedWall,
        id: `wall-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        x: clamp(selectedWall.x + 3, 0, 100 - selectedWall.width),
        y: clamp(selectedWall.y + 3, 0, 100 - selectedWall.height),
      };
      setWalls((prev) => [...prev, copy]);
      setSelection({ kind: 'wall', id: copy.id });
    }
  };

  const autoLayout = () => {
    const presetWalls: WallRect[] = [
      { id: `wall-${Date.now()}-1`, x: 6, y: 8, width: 88, height: 6 },
      { id: `wall-${Date.now()}-2`, x: 6, y: 8, width: 6, height: 78 },
    ];
    const presetAssets: PlacedAsset[] = [
      { ...makeAsset('window'), x: 28, y: 18, scale: 110 },
      { ...makeAsset('window'), x: 56, y: 18, scale: 110 },
      { ...makeAsset('window'), x: 82, y: 18, scale: 110 },
      { ...makeAsset('door'), x: 12, y: 78, scale: 104 },
      { ...makeAsset('blackboard'), x: 66, y: 30, scale: 102 },
      { ...makeAsset('podium'), x: 66, y: 40, scale: 104 },
      { ...makeAsset('teacherDesk'), x: 52, y: 46 },
      { ...makeAsset('aisle'), x: 52, y: 76, scale: 100 },
      { ...makeAsset('desk'), x: 42, y: 62 },
      { ...makeAsset('desk'), x: 62, y: 62 },
      { ...makeAsset('seat'), x: 34, y: 70 },
      { ...makeAsset('seat'), x: 50, y: 70 },
      { ...makeAsset('seat'), x: 70, y: 70 },
      { ...makeAsset('bookshelfTall'), x: 18, y: 56, scale: 105 },
      { ...makeAsset('bookshelfLow'), x: 26, y: 56, scale: 98 },
      { ...makeAsset('plantPalm'), x: 86, y: 74, scale: 112 },
      { ...makeAsset('plantBush'), x: 78, y: 74, scale: 104 },
    ];
    setWalls(presetWalls);
    setAssets(presetAssets);
    setSelection({ kind: 'asset', id: presetAssets[0].id });
  };

  const clearAll = () => {
    setAssets([]);
    setWalls([]);
    setDraftWall(null);
    setSelection(null);
  };

  return (
    <div className="rounded-[2.2rem] border-2 border-steam-dark/20 shadow-2xl overflow-hidden bg-[#0d1322] text-white">
      <div className="px-5 md:px-7 py-4 border-b border-cyan-200/15 bg-gradient-to-r from-[#111a30] via-[#142845] to-[#10192c]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-black text-2xl md:text-3xl text-cyan-200">工程思维挑战：3D 虚拟沙盘</h2>
            <p className="text-xs font-semibold text-cyan-100/80 mt-1">本地交互模拟 · 可画墙体矩形 · 可拖拽仿真组件</p>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-white/10 border border-cyan-300/30 text-xs font-black text-cyan-100">
            任务完成度 {progress}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        <aside className="lg:col-span-3 border-r border-white/10 bg-[#121a2b] p-4 space-y-4">
          <div className="text-xs font-black text-cyan-200/90 uppercase tracking-wider">组件库</div>
          <div className="grid grid-cols-2 gap-2">
            {ASSET_LIBRARY.map((asset) => (
              <button
                key={asset.key}
                type="button"
                onClick={() => addAsset(asset.key)}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center mb-1.5">
                  <span className="material-icons-round text-base">{asset.icon}</span>
                </div>
                <div className="text-xs font-black">{asset.label}</div>
                <div className="text-[10px] text-white/60 mt-1 leading-snug">{asset.hint}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
            <div className="text-xs font-black text-cyan-100">场景统计</div>
            <div className="grid grid-cols-2 gap-1.5">
              <CompactStat label="桌椅" value={counts.desk + counts.seat} />
              <CompactStat label="门窗" value={counts.door + counts.window} />
              <CompactStat label="书架" value={counts.bookshelfTall + counts.bookshelfLow} />
              <CompactStat label="绿植" value={counts.plantPalm + counts.plantBush} />
              <CompactStat label="讲台区" value={counts.teacherDesk + counts.podium + counts.blackboard} />
              <CompactStat label="通道" value={counts.aisle} />
              <CompactStat label="墙体" value={walls.length} />
              <CompactStat label="总数" value={assets.length + walls.length} />
            </div>
          </div>
        </aside>

        <section className="lg:col-span-6 p-4 md:p-5 bg-[#0f1725]">
          <div className="h-full rounded-2xl border border-cyan-300/20 overflow-hidden bg-[#111b2d]">
            <div className="px-3 py-2 border-b border-white/10 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('select')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                  mode === 'select' ? 'bg-cyan-300 text-slate-900 border-cyan-200' : 'bg-white/5 text-white border-white/20'
                }`}
              >
                选择/拖拽
              </button>
              <button
                type="button"
                onClick={() => setMode('draw_wall')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                  mode === 'draw_wall' ? 'bg-cyan-300 text-slate-900 border-cyan-200' : 'bg-white/5 text-white border-white/20'
                }`}
              >
                画墙(矩形)
              </button>
              <button
                type="button"
                onClick={() => setSunMode((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                  sunMode ? 'bg-amber-300 text-slate-900 border-amber-200' : 'bg-white/5 text-white border-white/20'
                }`}
              >
                {sunMode ? '日照模拟：开' : '日照模拟：关'}
              </button>
              <label className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/20 text-[11px] font-black">
                光照角度
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={sunAngle}
                  onChange={(event) => setSunAngle(Number(event.target.value))}
                  className="w-20 accent-amber-300"
                />
                <span className="text-amber-200 w-9 text-right">{sunAngle}°</span>
              </label>
              <button type="button" onClick={autoLayout} className="px-3 py-1.5 rounded-lg text-xs font-black bg-white/5 border border-white/20 hover:bg-white/10">
                一键示例
              </button>
              <button type="button" onClick={clearAll} className="px-3 py-1.5 rounded-lg text-xs font-black bg-white/5 border border-white/20 hover:bg-white/10">
                清空
              </button>
              <span className="text-[11px] text-cyan-100/70 font-semibold ml-auto">
                {mode === 'draw_wall' ? '在场景拖拽画出墙体矩形' : '拖动物件可调整布局'}
              </span>
            </div>

            <div
              ref={sceneRef}
              onPointerDown={handleScenePointerDown}
              className={`relative h-[450px] md:h-[510px] overflow-hidden ${mode === 'draw_wall' ? 'cursor-crosshair' : 'cursor-default'} ${
                sunMode ? 'bg-gradient-to-b from-[#18335a] via-[#2e4f72] to-[#3d607f]' : 'bg-gradient-to-b from-[#1a2538] via-[#172235] to-[#121a2b]'
              }`}
            >
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(130,190,230,0.24) 1px, transparent 1px), linear-gradient(90deg, rgba(130,190,230,0.24) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
              <div className="absolute left-0 right-0 bottom-0 h-[62%] bg-gradient-to-t from-[#1f2937] via-[#1b2432] to-transparent" />
              {sunMode ? (
                <>
                  <div
                    className="absolute -top-[28%] left-1/2 w-[220%] h-[220%] pointer-events-none"
                    style={{
                      transform: `translateX(-50%) rotate(${sunAngle}deg)`,
                      background:
                        'linear-gradient(90deg, rgba(255,226,154,0.28) 0%, rgba(255,226,154,0.10) 14%, rgba(255,226,154,0) 40%)',
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 10% 8%, rgba(255,235,186,0.24) 0%, rgba(255,235,186,0.02) 32%, rgba(0,0,0,0) 52%)',
                    }}
                  />
                </>
              ) : null}

              {walls.map((wall) => (
                <button
                  key={wall.id}
                  type="button"
                  onPointerDown={(event) => startWallDrag(event, wall)}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (mode === 'draw_wall') return;
                    setSelection({ kind: 'wall', id: wall.id });
                  }}
                  className={`absolute rounded-md border ${
                    selection?.kind === 'wall' && selection.id === wall.id
                      ? 'border-cyan-300 ring-2 ring-cyan-300/40'
                      : 'border-white/25'
                  }`}
                  style={{
                    left: `${wall.x}%`,
                    top: `${wall.y}%`,
                    width: `${wall.width}%`,
                    height: `${wall.height}%`,
                    background:
                      'repeating-linear-gradient(135deg, rgba(226,232,240,0.7) 0px, rgba(226,232,240,0.7) 8px, rgba(203,213,225,0.72) 8px, rgba(203,213,225,0.72) 16px)',
                    boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.12), 0 8px 18px rgba(0,0,0,0.16)',
                  }}
                />
              ))}

              {draftWall ? (
                <div
                  className="absolute rounded-md border-2 border-dashed border-cyan-300 bg-cyan-200/20"
                  style={{
                    left: `${draftWall.x}%`,
                    top: `${draftWall.y}%`,
                    width: `${draftWall.width}%`,
                    height: `${draftWall.height}%`,
                  }}
                />
              ) : null}

              {assets.length === 0 && walls.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-center px-6">
                  <div>
                    <div className="text-lg font-black text-cyan-100 mb-1">先调用左侧组件或切到“画墙(矩形)”</div>
                    <div className="text-xs font-semibold text-cyan-100/70">建议流程：先画墙，再放窗户，再摆课桌和书架。</div>
                  </div>
                </div>
              ) : null}

              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onPointerDown={(event) => startAssetDrag(event, asset)}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (mode === 'draw_wall') return;
                    setSelection({ kind: 'asset', id: asset.id });
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-transparent"
                  style={{
                    left: `${asset.x}%`,
                    top: `${asset.y}%`,
                    transform: `translate(-50%, -50%) rotate(${asset.rotation}deg) scale(${(asset.scale * asset.scaleX) / 10000}, ${(asset.scale * asset.scaleY) / 10000})`,
                  }}
                >
                  <AssetModel
                    asset={asset}
                    selected={selection?.kind === 'asset' && selection.id === asset.id}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className="lg:col-span-3 border-l border-white/10 bg-[#121a2b] p-4 space-y-3">
          <div className="text-xs font-black text-cyan-200/90 uppercase tracking-wider">属性面板</div>

          {selectedAsset ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs font-black text-cyan-100 mb-1.5">选中组件</div>
                <div className="text-sm font-black">{ASSET_MAP[selectedAsset.key].label}</div>
              </div>
              <PanelSlider
                label="旋转角度"
                value={selectedAsset.rotation}
                min={0}
                max={360}
                onChange={(value) => updateSelectedAsset({ rotation: value })}
              />
              <PanelSlider
                label="大小比例"
                value={selectedAsset.scale}
                min={70}
                max={170}
                suffix="%"
                onChange={(value) => updateSelectedAsset({ scale: value })}
              />
              <PanelSlider
                label="横向拉伸"
                value={selectedAsset.scaleX}
                min={60}
                max={170}
                suffix="%"
                onChange={(value) => updateSelectedAsset({ scaleX: value })}
              />
              <PanelSlider
                label="纵向拉伸"
                value={selectedAsset.scaleY}
                min={60}
                max={170}
                suffix="%"
                onChange={(value) => updateSelectedAsset({ scaleY: value })}
              />
            </div>
          ) : null}

          {selectedWall ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs font-black text-cyan-100 mb-1.5">选中墙体</div>
                <div className="text-sm font-black">矩形墙</div>
              </div>
              <PanelSlider
                label="墙体宽度"
                value={Math.round(selectedWall.width)}
                min={4}
                max={95}
                suffix="%"
                onChange={(value) => updateSelectedWall({ width: value })}
              />
              <PanelSlider
                label="墙体高度"
                value={Math.round(selectedWall.height)}
                min={4}
                max={95}
                suffix="%"
                onChange={(value) => updateSelectedWall({ height: value })}
              />
            </div>
          ) : null}

          {!selectedAsset && !selectedWall ? (
            <div className="rounded-xl border border-dashed border-white/20 bg-white/5 p-4 text-xs font-semibold text-white/70 leading-relaxed">
              点选组件或墙体后，这里可以调参数。
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={duplicateSelection} className="rounded-lg py-2 text-xs font-black bg-white/10 border border-white/20 hover:bg-white/15">
              复制
            </button>
            <button type="button" onClick={removeSelection} className="rounded-lg py-2 text-xs font-black bg-rose-500/20 border border-rose-300/30 text-rose-100 hover:bg-rose-500/30">
              删除
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="text-xs font-black text-cyan-100 mb-1.5">完成建议</div>
            <ul className="space-y-1.5 text-[11px] font-semibold text-white/80">
              <li>1. 先画墙体和通道，再放黑板、讲台、讲桌。</li>
              <li>2. 窗户靠外墙，课桌和座椅朝向黑板。</li>
              <li>3. 书架远离主通道，绿植放角落不挡门。</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

const CompactStat: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 flex items-center justify-between text-[11px] font-semibold">
    <span className="text-white/80">{label}</span>
    <span className={value > 0 ? 'text-emerald-300 font-black' : 'text-white/50'}>{value}</span>
  </div>
);

const PanelSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, suffix, onChange }) => (
  <label className="block rounded-xl border border-white/10 bg-white/5 p-3">
    <div className="flex items-center justify-between text-xs font-black mb-1.5">
      <span>{label}</span>
      <span className="text-cyan-100">
        {value}
        {suffix ?? ''}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="w-full accent-cyan-300"
    />
  </label>
);

const AssetModel: React.FC<{ asset: PlacedAsset; selected: boolean }> = ({ asset, selected }) => {
  const bounds = toAssetBounds(asset);
  const ringClass = selected ? 'ring-2 ring-cyan-300/70' : 'ring-1 ring-white/20';

  return (
    <div
      className={`${ringClass} rounded-xl p-1.5 shadow-[0_10px_22px_rgba(0,0,0,0.28)]`}
      style={{ width: bounds.w, height: bounds.h, background: 'rgba(255,255,255,0.12)' }}
    >
      {asset.key === 'desk' ? <DeskModel /> : null}
      {asset.key === 'seat' ? <SeatModel /> : null}
      {asset.key === 'window' ? <WindowModel /> : null}
      {asset.key === 'plantPalm' ? <PlantPalmModel /> : null}
      {asset.key === 'plantBush' ? <PlantBushModel /> : null}
      {asset.key === 'bookshelfTall' ? <BookshelfTallModel /> : null}
      {asset.key === 'bookshelfLow' ? <BookshelfLowModel /> : null}
      {asset.key === 'door' ? <DoorModel /> : null}
      {asset.key === 'blackboard' ? <BlackboardModel /> : null}
      {asset.key === 'teacherDesk' ? <TeacherDeskModel /> : null}
      {asset.key === 'podium' ? <PodiumModel /> : null}
      {asset.key === 'aisle' ? <AisleModel /> : null}
    </div>
  );
};

const DeskModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div
      className="absolute left-[8%] right-[8%] top-[16%] h-[36%] rounded-md border border-amber-900/35"
      style={{
        background:
          'repeating-linear-gradient(90deg, #c6954f 0px, #c6954f 10px, #b8823f 10px, #b8823f 20px)',
      }}
    />
    <div className="absolute left-[12%] right-[12%] top-[52%] h-[10%] bg-amber-700/75 rounded-sm" />
    <div className="absolute left-[12%] top-[62%] w-[9%] h-[30%] bg-slate-500 rounded-sm" />
    <div className="absolute right-[12%] top-[62%] w-[9%] h-[30%] bg-slate-500 rounded-sm" />
    <div className="absolute left-[24%] top-[62%] w-[8%] h-[30%] bg-slate-600/85 rounded-sm" />
    <div className="absolute right-[24%] top-[62%] w-[8%] h-[30%] bg-slate-600/85 rounded-sm" />
  </div>
);

const SeatModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div className="absolute left-[22%] right-[22%] top-[44%] h-[20%] rounded-md bg-orange-400 border border-orange-900/35" />
    <div className="absolute left-[18%] right-[18%] top-[18%] h-[26%] rounded-md bg-orange-300 border border-orange-900/35" />
    <div className="absolute left-[22%] top-[64%] w-[10%] h-[28%] bg-slate-500 rounded-sm" />
    <div className="absolute right-[22%] top-[64%] w-[10%] h-[28%] bg-slate-500 rounded-sm" />
  </div>
);

const WindowModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-sky-200/70 bg-sky-100">
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(180deg, rgba(215,238,255,0.95) 0%, rgba(169,217,245,0.92) 100%)',
      }}
    />
    <div className="absolute left-[32%] top-0 bottom-0 w-[4%] bg-slate-400/85" />
    <div className="absolute left-[64%] top-0 bottom-0 w-[4%] bg-slate-400/85" />
    <div className="absolute top-[48%] left-0 right-0 h-[4%] bg-slate-400/85" />
    <div className="absolute inset-[3%] border border-white/60 rounded-[4px]" />
  </div>
);

const PlantPalmModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div
      className="absolute left-[18%] right-[18%] top-[12%] h-[56%] rounded-full border border-emerald-900/30"
      style={{
        background:
          'repeating-linear-gradient(45deg, #3faf63 0px, #3faf63 8px, #2f9855 8px, #2f9855 16px)',
      }}
    />
    <div className="absolute left-[26%] right-[26%] bottom-[10%] h-[22%] rounded-b-xl rounded-t-md bg-amber-700 border border-amber-900/40" />
    <div className="absolute left-[12%] right-[12%] bottom-[8%] h-[4%] rounded-full bg-black/25 blur-[1px]" />
  </div>
);

const PlantBushModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div className="absolute left-[8%] right-[8%] top-[24%] h-[48%] rounded-full bg-emerald-500 border border-emerald-900/30" />
    <div className="absolute left-[20%] right-[20%] top-[14%] h-[30%] rounded-full bg-emerald-400 border border-emerald-900/25" />
    <div className="absolute left-[26%] right-[26%] bottom-[8%] h-[20%] rounded-b-xl rounded-t-md bg-amber-700 border border-amber-900/40" />
  </div>
);

const BookshelfTallModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-amber-900/40 bg-amber-700">
    <div className="absolute left-[8%] right-[8%] top-[24%] h-[6%] bg-amber-900/45" />
    <div className="absolute left-[8%] right-[8%] top-[52%] h-[6%] bg-amber-900/45" />
    <div className="absolute left-[8%] right-[8%] top-[80%] h-[6%] bg-amber-900/45" />
    <div
      className="absolute left-[14%] right-[14%] top-[10%] h-[12%]"
      style={{ background: 'repeating-linear-gradient(90deg, #93c5fd 0px, #93c5fd 7px, #fda4af 7px, #fda4af 14px, #86efac 14px, #86efac 21px)' }}
    />
    <div
      className="absolute left-[14%] right-[14%] top-[38%] h-[12%]"
      style={{ background: 'repeating-linear-gradient(90deg, #fde68a 0px, #fde68a 7px, #c4b5fd 7px, #c4b5fd 14px, #67e8f9 14px, #67e8f9 21px)' }}
    />
    <div
      className="absolute left-[14%] right-[14%] top-[66%] h-[12%]"
      style={{ background: 'repeating-linear-gradient(90deg, #fca5a5 0px, #fca5a5 7px, #bfdbfe 7px, #bfdbfe 14px, #bbf7d0 14px, #bbf7d0 21px)' }}
    />
  </div>
);

const BookshelfLowModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-amber-900/40 bg-amber-700">
    <div className="absolute left-[6%] right-[6%] top-[44%] h-[7%] bg-amber-900/45" />
    <div className="absolute left-[6%] right-[6%] top-[74%] h-[7%] bg-amber-900/45" />
    <div
      className="absolute left-[10%] right-[10%] top-[18%] h-[18%]"
      style={{ background: 'repeating-linear-gradient(90deg, #93c5fd 0px, #93c5fd 10px, #fda4af 10px, #fda4af 20px, #86efac 20px, #86efac 30px)' }}
    />
    <div
      className="absolute left-[10%] right-[10%] top-[50%] h-[18%]"
      style={{ background: 'repeating-linear-gradient(90deg, #fde68a 0px, #fde68a 10px, #c4b5fd 10px, #c4b5fd 20px, #67e8f9 20px, #67e8f9 30px)' }}
    />
  </div>
);

const DoorModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-amber-900/45 bg-amber-700">
    <div
      className="absolute inset-0"
      style={{
        background:
          'repeating-linear-gradient(90deg, #a4692f 0px, #a4692f 9px, #915d28 9px, #915d28 18px)',
      }}
    />
    <div className="absolute right-[12%] top-[48%] w-[8%] h-[8%] rounded-full bg-yellow-200 border border-amber-900/50" />
    <div className="absolute inset-[4%] border border-white/15 rounded-sm" />
  </div>
);

const BlackboardModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-emerald-900/55 bg-emerald-900">
    <div className="absolute inset-[5%] rounded-sm bg-emerald-950/75 border border-emerald-200/10" />
    <div
      className="absolute left-[16%] top-[26%] w-[68%] h-[24%] opacity-70"
      style={{
        background:
          'repeating-linear-gradient(0deg, rgba(226,232,240,0.86) 0px, rgba(226,232,240,0.86) 2px, rgba(226,232,240,0) 2px, rgba(226,232,240,0) 8px)',
      }}
    />
    <div className="absolute left-[10%] right-[10%] bottom-[10%] h-[9%] rounded-full bg-slate-200/70" />
  </div>
);

const TeacherDeskModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div className="absolute left-[8%] right-[8%] top-[18%] h-[34%] rounded-md bg-amber-600 border border-amber-900/35" />
    <div className="absolute left-[14%] right-[14%] top-[52%] h-[10%] rounded-sm bg-amber-800/80" />
    <div className="absolute left-[14%] top-[62%] w-[10%] h-[28%] bg-slate-500 rounded-sm" />
    <div className="absolute right-[14%] top-[62%] w-[10%] h-[28%] bg-slate-500 rounded-sm" />
    <div className="absolute left-[28%] right-[28%] top-[24%] h-[10%] rounded-sm bg-slate-100/80 border border-slate-400/30" />
  </div>
);

const PodiumModel: React.FC = () => (
  <div className="relative w-full h-full">
    <div className="absolute left-[6%] right-[6%] bottom-[8%] h-[28%] rounded-md bg-slate-600 border border-slate-300/20" />
    <div className="absolute left-[10%] right-[10%] bottom-[34%] h-[20%] rounded-md bg-slate-500 border border-slate-300/20" />
    <div className="absolute left-[14%] right-[14%] bottom-[54%] h-[18%] rounded-md bg-slate-400 border border-slate-200/20" />
  </div>
);

const AisleModel: React.FC = () => (
  <div className="relative w-full h-full rounded-md overflow-hidden border border-cyan-200/45">
    <div
      className="absolute inset-0"
      style={{
        background:
          'repeating-linear-gradient(90deg, rgba(148,163,184,0.88) 0px, rgba(148,163,184,0.88) 10px, rgba(100,116,139,0.92) 10px, rgba(100,116,139,0.92) 20px)',
      }}
    />
    <div className="absolute inset-y-[42%] left-[8%] right-[8%] border-t-2 border-dashed border-white/70" />
  </div>
);
