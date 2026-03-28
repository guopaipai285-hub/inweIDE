import React, { useEffect, useMemo, useState } from 'react';
import { LessonExhibitBoard, LessonExhibitBoardImageSlot } from '../types';
import { useCoursePersistence } from './HostBridge';

interface SegmentExhibitBoardProps {
  board: LessonExhibitBoard;
}

interface BoardTextValues {
  projectName: string;
  problem: string;
  solution: string;
  impact: string;
}

const DEFAULT_VALUES: BoardTextValues = {
  projectName: '',
  problem: '',
  solution: '',
  impact: '',
};

const DEFAULT_IMAGE_SLOTS: LessonExhibitBoardImageSlot[] = [
  { id: 'before', label: '现状照片', hint: '上传改造前现场照片' },
  { id: 'plan', label: '方案草图', hint: '上传你们的方案图' },
  { id: 'result', label: '成果照片', hint: '上传模型或实物照片' },
];

export const SegmentExhibitBoard: React.FC<SegmentExhibitBoardProps> = ({ board }) => {
  const imageSlots = board.imageSlots && board.imageSlots.length > 0 ? board.imageSlots : DEFAULT_IMAGE_SLOTS;
  const [values, setValues] = useState<BoardTextValues>(DEFAULT_VALUES);
  const [images, setImages] = useState<Record<string, string>>({});
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const { getItem, setItem, removeItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(board.storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setValues({
        projectName: parsed?.projectName ?? '',
        problem: parsed?.problem ?? '',
        solution: parsed?.solution ?? '',
        impact: parsed?.impact ?? '',
      });
    } catch {
      // ignore malformed storage
    }
  }, [board.storageKey, getItem]);

  useEffect(() => {
    setItem(board.storageKey, JSON.stringify(values), 'exhibit-board-text');
  }, [values, board.storageKey, setItem]);

  const completedTextCount = useMemo(
    () => Object.values(values).filter((v) => v.trim().length > 0).length,
    [values],
  );
  const completedImageCount = useMemo(
    () => imageSlots.filter((slot) => Boolean(images[slot.id])).length,
    [images, imageSlots],
  );
  const totalCount = 4 + imageSlots.length;
  const completedCount = completedTextCount + completedImageCount;

  const updateValue = (key: keyof BoardTextValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = async (slotId: string, file: File | null) => {
    if (!file) return;
    try {
      const { compressImage } = await import('../../utils/imageCompression');
      const compressed = await compressImage(file);
      setImages((prev) => ({ ...prev, [slotId]: compressed }));
      setFileNames((prev) => ({ ...prev, [slotId]: file.name }));
    } catch {
      // 压缩失败时回退到原始读取
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = typeof reader.result === 'string' ? reader.result : '';
        if (!base64) return;
        setImages((prev) => ({ ...prev, [slotId]: base64 }));
        setFileNames((prev) => ({ ...prev, [slotId]: file.name }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAll = () => {
    setValues(DEFAULT_VALUES);
    setImages({});
    setFileNames({});
    removeItem(board.storageKey);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-black text-steam-dark flex items-center gap-2">
          <span className="material-icons-round text-steam-blue">dashboard_customize</span>
          {board.title}
        </div>
        <div className="text-xs font-black px-3 py-1 rounded-full bg-steam-blue/10 text-steam-blue border border-steam-blue/20">
          完成度 {completedCount}/{totalCount}
        </div>
      </div>
      {board.note ? <p className="text-xs text-gray-600 font-medium leading-relaxed">{board.note}</p> : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <FieldLabel>1) 项目名称（一句话）</FieldLabel>
          <input
            value={values.projectName}
            onChange={(e) => updateValue('projectName', e.target.value)}
            placeholder="例：校园阅读角更新"
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-steam-blue/40"
          />

          <FieldLabel>2) 我们发现的问题</FieldLabel>
          <textarea
            value={values.problem}
            onChange={(e) => updateValue('problem', e.target.value)}
            placeholder="例：下午太晒、座位不够、通道拥挤。"
            rows={3}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-steam-blue/40 resize-y"
          />

          <FieldLabel>3) 我们的改造办法</FieldLabel>
          <textarea
            value={values.solution}
            onChange={(e) => updateValue('solution', e.target.value)}
            placeholder="例：加遮阳、增加座椅、重新规划动线。"
            rows={3}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-steam-blue/40 resize-y"
          />

          <FieldLabel>4) 改造后有什么好处</FieldLabel>
          <textarea
            value={values.impact}
            onChange={(e) => updateValue('impact', e.target.value)}
            placeholder="例：更凉快、更安全、同学更愿意停留。"
            rows={3}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-steam-blue/40 resize-y"
          />

          <div className="space-y-2 pt-1">
            <div className="text-xs font-black text-gray-600">5) 上传展板图片（3张）</div>
            {imageSlots.map((slot) => (
              <label
                key={slot.id}
                className="block rounded-xl border border-dashed border-gray-300 p-3 cursor-pointer hover:border-steam-blue/50 transition-colors"
              >
                <div className="text-xs font-black text-steam-dark">{slot.label}</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {fileNames[slot.id] ?? slot.hint ?? '点击选择图片'}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleImageUpload(slot.id, e.target.files?.[0] ?? null)}
                />
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={clearAll}
            className="w-full rounded-xl border border-gray-300 bg-gray-50 text-sm font-black text-gray-700 py-2 hover:bg-gray-100 transition-colors"
          >
            清空并重填
          </button>
        </div>

        <div className="rounded-2xl border-2 border-steam-dark bg-paper-bg overflow-hidden">
          <div className="bg-steam-dark text-white px-4 py-3 flex items-center justify-between">
            <div className="text-sm font-black">虚拟展板预览</div>
            <div className="text-[11px] font-bold opacity-90">填完即可展示</div>
          </div>

          <div className="p-4 space-y-3">
            <div className="rounded-xl bg-white border border-gray-200 p-3">
              <div className="text-[11px] font-black text-gray-500 mb-1">项目名称</div>
              <div className="text-base font-black text-steam-dark">
                {values.projectName.trim() || '（在左侧输入项目名称）'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <BoardCard title="发现的问题" content={values.problem} placeholder="还没填写问题" />
              <BoardCard title="改造办法" content={values.solution} placeholder="还没填写办法" />
              <BoardCard title="改造好处" content={values.impact} placeholder="还没填写好处" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {imageSlots.map((slot) => (
                <div key={slot.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden">
                  <div className="px-2 py-1 text-[11px] font-black text-gray-500 border-b border-gray-100">{slot.label}</div>
                  <div className="h-24 bg-gray-100 flex items-center justify-center">
                    {images[slot.id] ? (
                      <img src={images[slot.id]} alt={slot.label} className="w-full h-full object-contain bg-gray-50" />
                    ) : (
                      <span className="text-[11px] font-bold text-gray-400">未上传图片</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-xs font-black text-gray-600">{children}</div>
);

const BoardCard: React.FC<{ title: string; content: string; placeholder: string }> = ({ title, content, placeholder }) => (
  <div className="rounded-xl bg-white border border-gray-200 p-3">
    <div className="text-[11px] font-black text-gray-500 mb-1">{title}</div>
    <div className="text-xs font-semibold text-gray-700 leading-relaxed min-h-[56px]">
      {content.trim() || placeholder}
    </div>
  </div>
);
