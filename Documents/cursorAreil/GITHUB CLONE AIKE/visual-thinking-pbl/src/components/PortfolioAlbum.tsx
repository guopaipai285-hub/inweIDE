import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, Camera, Type, Layout, 
  ChevronLeft, ChevronRight, Save, Share2, 
  Download, Sparkles, Heart, Star, Cloud,
  Image as ImageIcon, Upload, Send, BookOpen, X,
  Maximize2, RotateCcw, PenTool
} from 'lucide-react';
import { Button } from './ui-elements';
import { cn } from '@/src/lib/utils';

interface PortfolioWork {
  id: string;
  image: string;
  title: string;
  description: string;
  layout: 'polaroid' | 'classic' | 'modern';
  rotation: number;
  sticker?: 'star' | 'heart' | 'sparkle';
}

export default function PortfolioAlbum() {
  const [works, setWorks] = useState<PortfolioWork[]>(() => {
    const saved = localStorage.getItem('portfolio_works');
    return saved ? JSON.parse(saved) : [];
  });
  const [activePage, setActivePage] = useState(0); 
  const [albumTitle, setAlbumTitle] = useState(() => {
    return localStorage.getItem('portfolio_title') || '我的可视化思维练习册';
  });
  const [authorName, setAuthorName] = useState(() => {
    return localStorage.getItem('portfolio_author') || '小小艺术家';
  });
  const [gradData, setGradData] = useState<{ [key: string]: { image?: string; text?: string } }>(() => {
    const saved = localStorage.getItem('portfolio_grad_data');
    return saved ? JSON.parse(saved) : {};
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  React.useEffect(() => {
    localStorage.setItem('portfolio_works', JSON.stringify(works));
  }, [works]);

  React.useEffect(() => {
    localStorage.setItem('portfolio_title', albumTitle);
  }, [albumTitle]);

  React.useEffect(() => {
    localStorage.setItem('portfolio_author', authorName);
  }, [authorName]);

  React.useEffect(() => {
    localStorage.setItem('portfolio_grad_data', JSON.stringify(gradData));
  }, [gradData]);

  const graduationActivities = [
    { id: 'grad-1', title: '最终作品集锦', description: '从之前的练习中挑选3件你最满意的作品，并写下简短的说明。', type: 'collection' },
    { id: 'grad-2', title: '互评环节', description: '观察同学的作品，用一个视觉符号表达你对该作品的感受。', type: 'feedback' },
    { id: 'grad-3', title: '未来计划', description: '画出你下一次想要尝试的可视化挑战。', type: 'drawing' },
    { id: 'grad-4', title: '毕业火柴人', description: '画一个代表你“毕业”心情的火柴人，并加上一句寄语。', type: 'drawing' },
    { id: 'grad-5', title: '可视化宣言', description: '用一幅画表达你对“可视化思维”的理解。', type: 'drawing' },
    { id: 'grad-6', title: '致未来的自己', description: '给一年后的自己画一张视觉明信片。', type: 'drawing' },
  ];

  const updateGradData = (id: string, updates: { image?: string; text?: string }) => {
    setGradData(prev => ({
      ...prev,
      [id]: { ...prev[id], ...updates }
    }));
  };

  const handleGradFileUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        updateGradData(id, { image: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const addWork = (imageUrl: string) => {
    const newWork: PortfolioWork = {
      id: Math.random().toString(36).substr(2, 9),
      image: imageUrl,
      title: `课程练习 #${works.length + 1}`,
      description: '在这里写下你的创作故事，分享你的灵感和感悟...',
      layout: 'polaroid',
      rotation: (Math.random() - 0.5) * 6,
      sticker: ['star', 'heart', 'sparkle'][Math.floor(Math.random() * 3)] as any
    };
    setWorks([...works, newWork]);
    setActivePage(works.length + 1);
  };

  const handleSave = () => {
    setIsSaving(true);
    // LocalStorage is already updated via useEffect, but we simulate a "cloud" save
    setTimeout(() => {
      setIsSaving(false);
      alert('画册已成功保存到你的学习档案！');
    }, 1500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        addWork(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateWork = (id: string, updates: Partial<PortfolioWork>) => {
    setWorks(works.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const removeWork = (id: string) => {
    const index = works.findIndex(w => w.id === id);
    setWorks(works.filter(w => w.id !== id));
    if (activePage > index + 1) setActivePage(activePage - 1);
    else if (activePage === index + 1) setActivePage(Math.max(0, activePage - 1));
  };

  const totalPages = works.length + graduationActivities.length + 1;

  return (
    <div className={cn(
      "w-full min-h-[700px] bg-surface-container-lowest rounded-[3rem] border-8 border-on-surface overflow-hidden relative flex flex-col shadow-2xl transition-all duration-700",
      isPreview && "fixed inset-0 z-[100] rounded-none border-0"
    )}>
      {/* Album Header */}
      {!isPreview && (
        <div className="p-6 border-b-4 border-on-surface flex items-center justify-between bg-white z-20">
          <div className="flex items-center gap-4">
            <div className="bg-primary text-white p-3 rounded-2xl shadow-lg">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black font-headline text-2xl tracking-tight">作品成果汇报画册</h3>
              <p className="text-sm font-chinese-hand opacity-60">记录你的每一次成长瞬间</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setActivePage(Math.max(0, activePage - 1))}
              disabled={activePage === 0}
              className="p-3 rounded-xl"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <span className="font-headline font-black text-lg px-4">
              {activePage === 0 ? '封面' : `第 ${activePage} 页`} / {totalPages}
            </span>
            <Button 
              variant="ghost" 
              onClick={() => setActivePage(Math.min(totalPages - 1, activePage + 1))}
              disabled={activePage === totalPages - 1}
              className="p-3 rounded-xl"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
            <div className="w-px h-8 bg-on-surface/10 mx-2" />
            <Button 
              variant="primary"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>添加作品</span>
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*" 
              capture="environment"
              className="hidden" 
            />
          </div>
        </div>
      )}

      {/* Album Content Area */}
      <div className={cn(
        "flex-1 relative bg-[#fdfbf7] overflow-hidden flex items-center justify-center p-12",
        isPreview && "bg-[#1a1a1a]"
      )}>
        {/* Spiral Binder Visual */}
        {!isPreview && (
          <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col items-center justify-around py-8 z-30 pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-8 h-8 rounded-full border-4 border-on-surface/20 bg-surface-container shadow-inner flex items-center justify-center">
                <div className="w-4 h-1 bg-on-surface/10 rounded-full" />
              </div>
            ))}
          </div>
        )}

        {/* Preview Close Button */}
        {isPreview && (
          <Button 
            variant="ghost" 
            onClick={() => setIsPreview(false)}
            className="absolute top-8 right-8 text-white hover:bg-white/10 z-50 rounded-full w-12 h-12 p-0"
          >
            <X className="w-8 h-8" />
          </Button>
        )}
        {/* Scrapbook Background Elements */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-10 left-10 w-40 h-40 border-4 border-primary rounded-full" />
          <div className="absolute bottom-20 right-20 w-60 h-60 border-8 border-secondary rotate-12" />
          <div className="absolute top-1/2 left-1/4 w-20 h-20 bg-tertiary rounded-lg -rotate-12" />
          <div className="grid grid-cols-20 grid-rows-20 w-full h-full">
            {Array.from({ length: 400 }).map((_, i) => (
              <div key={i} className="border-[0.5px] border-on-surface/10" />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activePage === 0 ? (
            <motion.div 
              key="cover"
              initial={{ opacity: 0, scale: 0.9, rotateY: -20 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 1.1, rotateY: 20 }}
              className="relative w-full max-w-2xl aspect-[3/4] bg-white border-8 border-on-surface shadow-[20px_20px_0px_0px_rgba(0,0,0,0.1)] rounded-[1rem] p-12 flex flex-col items-center justify-center text-center space-y-12 overflow-hidden"
            >
              {/* Decorative Tape */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-12 bg-primary/30 border-2 border-on-surface/20 rotate-[-2deg] z-10"></div>
              
              <div className="space-y-4">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="inline-block"
                >
                  <Sparkles className="w-16 h-16 text-primary mx-auto mb-4" />
                </motion.div>
                <input 
                  value={albumTitle}
                  onChange={(e) => setAlbumTitle(e.target.value)}
                  className="w-full text-5xl font-black font-headline text-on-surface text-center bg-transparent border-b-4 border-dashed border-primary/30 focus:border-primary outline-none py-2"
                  placeholder="输入画册标题"
                />
                <div className="flex items-center justify-center gap-4 text-sm font-chinese-hand opacity-60">
                  <span className="px-3 py-1 bg-primary/10 rounded-full border border-primary/20">可视化思维课程</span>
                  <span className="px-3 py-1 bg-secondary/10 rounded-full border border-secondary/20">2026年春季学期</span>
                </div>
              </div>

              <div className="w-full aspect-square border-4 border-on-surface rounded-2xl overflow-hidden bg-surface-container-lowest relative group">
                {works.length > 0 ? (
                  <img 
                    src={works[0].image} 
                    className="w-full h-full object-cover" 
                    alt="Cover"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-on-surface/20">
                    <ImageIcon className="w-20 h-20 mb-4" />
                    <p className="font-chinese-hand text-xl">添加作品后显示封面</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-8">
                  <p className="text-white font-chinese-hand text-lg italic">“ 每一个线条都是成长的印记 ”</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-chinese-hand text-xl opacity-60">作者：</p>
                <input 
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="text-3xl font-black font-headline text-on-surface text-center bg-transparent border-b-2 border-on-surface/20 focus:border-on-surface outline-none"
                  placeholder="你的名字"
                />
                <div className="pt-4 flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <div className="w-2 h-2 rounded-full bg-primary/40" />
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                  <p className="text-xs font-black uppercase tracking-widest text-primary ml-2">课程进度: {Math.min(100, Math.round(((works.length + Object.keys(gradData).length) / 12) * 100))}%</p>
                </div>
              </div>

              {/* Doodle Stickers */}
              <Star className="absolute top-10 right-10 w-12 h-12 text-secondary fill-secondary/20 -rotate-12" />
              <Heart className="absolute bottom-10 left-10 w-10 h-10 text-tertiary fill-tertiary/20 rotate-12" />
            </motion.div>
          ) : activePage <= works.length ? (
            <motion.div 
              key={works[activePage - 1].id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
            >
              {/* Work Image Container */}
              <div className="relative">
                <motion.div 
                  style={{ rotate: works[activePage - 1].rotation }}
                  className={cn(
                    "bg-white shadow-2xl border-4 border-on-surface relative group transition-all duration-500",
                    works[activePage - 1].layout === 'polaroid' ? "p-6 pb-20 rounded-sm" : 
                    works[activePage - 1].layout === 'classic' ? "p-4 rounded-2xl" : "p-0 rounded-[3rem] overflow-hidden"
                  )}
                >
                  <img 
                    src={works[activePage - 1].image} 
                    className={cn(
                      "w-full aspect-square object-cover",
                      works[activePage - 1].layout === 'polaroid' ? "border-2 border-on-surface/5" : ""
                    )}
                    alt={works[activePage - 1].title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Polaroid Label */}
                  {works[activePage - 1].layout === 'polaroid' && (
                    <div className="absolute bottom-6 left-6 right-6">
                      <input 
                        value={works[activePage - 1].title}
                        onChange={(e) => updateWork(works[activePage - 1].id, { title: e.target.value })}
                        className="w-full text-2xl font-black font-headline bg-transparent border-none outline-none text-on-surface"
                        placeholder="作品名称"
                      />
                    </div>
                  )}

                  {/* Sticker Rendering */}
                  {works[activePage - 1].sticker === 'star' && <Star className="absolute -top-4 -right-4 w-12 h-12 text-secondary fill-secondary/20 -rotate-12 drop-shadow-lg" />}
                  {works[activePage - 1].sticker === 'heart' && <Heart className="absolute -bottom-4 -left-4 w-12 h-12 text-tertiary fill-tertiary/20 rotate-12 drop-shadow-lg" />}
                  {works[activePage - 1].sticker === 'sparkle' && <Sparkles className="absolute top-1/2 -right-6 w-10 h-10 text-primary animate-pulse" />}

                  {/* Actions Overlay */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <Button 
                      variant="secondary" 
                      onClick={() => removeWork(works[activePage - 1].id)}
                      className="w-10 h-10 p-0 rounded-full bg-red-500 text-white hover:bg-red-600 border-none"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </motion.div>

                {/* Decorative Stickers */}
                <div className="absolute -top-8 -left-8 w-24 h-24 bg-primary/10 rounded-full blur-2xl -z-10" />
                <Cloud className="absolute -top-4 -right-4 w-12 h-12 text-primary opacity-20" />
              </div>

              {/* Description Container */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center text-secondary">
                      <Type className="w-6 h-6" />
                    </div>
                    <h4 className="text-2xl font-black font-headline">创作介绍</h4>
                  </div>
                  <textarea 
                    value={works[activePage - 1].description}
                    onChange={(e) => updateWork(works[activePage - 1].id, { description: e.target.value })}
                    className="w-full h-48 p-6 bg-white border-4 border-on-surface rounded-3xl font-chinese-hand text-xl leading-relaxed outline-none focus:ring-4 ring-primary/20 transition-all resize-none shadow-inner bg-[linear-gradient(#e5e7eb_1px,transparent_1px)] bg-[size:100%_2rem]"
                    placeholder="在这里分享你的创作灵感、遇到的挑战，或者你最喜欢这个作品的哪一部分..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/5 rounded-2xl border-2 border-dashed border-primary/20">
                    <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">布局风格</p>
                    <div className="flex gap-2">
                      {[
                        { id: 'polaroid', icon: <ImageIcon className="w-4 h-4" />, label: '拍立得' },
                        { id: 'classic', icon: <Layout className="w-4 h-4" />, label: '经典' },
                        { id: 'modern', icon: <Maximize2 className="w-4 h-4" />, label: '现代' }
                      ].map((l) => (
                        <button 
                          key={l.id}
                          onClick={() => updateWork(works[activePage - 1].id, { layout: l.id as any })}
                          className={cn(
                            "flex-1 py-2 rounded-lg border-2 border-on-surface flex flex-col items-center justify-center transition-all gap-1",
                            works[activePage - 1].layout === l.id ? "bg-primary text-white" : "bg-white text-on-surface/30"
                          )}
                          title={l.label}
                        >
                          {l.icon}
                          <span className="text-[8px] font-black uppercase">{l.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-secondary/5 rounded-2xl border-2 border-dashed border-secondary/20">
                    <p className="text-xs font-black uppercase tracking-widest text-secondary mb-2">装饰贴纸</p>
                    <div className="flex gap-4">
                      <Star 
                        className={cn(
                          "w-8 h-8 cursor-pointer transition-all",
                          works[activePage - 1].sticker === 'star' ? "text-secondary scale-125 fill-secondary/20" : "text-on-surface/20"
                        )} 
                        onClick={() => updateWork(works[activePage - 1].id, { sticker: 'star' })}
                      />
                      <Heart 
                        className={cn(
                          "w-8 h-8 cursor-pointer transition-all",
                          works[activePage - 1].sticker === 'heart' ? "text-tertiary scale-125 fill-tertiary/20" : "text-on-surface/20"
                        )} 
                        onClick={() => updateWork(works[activePage - 1].id, { sticker: 'heart' })}
                      />
                      <Sparkles 
                        className={cn(
                          "w-8 h-8 cursor-pointer transition-all",
                          works[activePage - 1].sticker === 'sparkle' ? "text-primary scale-125" : "text-on-surface/20"
                        )} 
                        onClick={() => updateWork(works[activePage - 1].id, { sticker: 'sparkle' })}
                      />
                      <div className="w-px h-8 bg-on-surface/10 mx-1" />
                      <X 
                        className="w-8 h-8 text-on-surface/20 cursor-pointer hover:text-red-500 transition-colors"
                        onClick={() => updateWork(works[activePage - 1].id, { sticker: undefined })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key={graduationActivities[activePage - works.length - 1].id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
            >
              {/* Graduation Activity Content */}
              <div className="relative">
                <div className="bg-white shadow-2xl border-4 border-on-surface p-8 rounded-[3rem] aspect-square flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden group">
                  {/* Spiral Binder Visual for this page */}
                  <div className="absolute left-4 top-0 bottom-0 w-1 flex flex-col items-center justify-around py-4 opacity-20">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="w-4 h-4 rounded-full border-2 border-on-surface" />
                    ))}
                  </div>

                  {gradData[graduationActivities[activePage - works.length - 1].id]?.image ? (
                    <div className="w-full h-full relative">
                      <img 
                        src={gradData[graduationActivities[activePage - works.length - 1].id].image} 
                        className="w-full h-full object-contain rounded-2xl" 
                        alt="Activity"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                      <Button 
                        variant="secondary"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/*';
                          input.onchange = (e) => handleGradFileUpload(graduationActivities[activePage - works.length - 1].id, e as any);
                          input.click();
                        }}
                        className="absolute bottom-4 right-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        更换图片
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <Camera className="w-16 h-16 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-2xl font-black font-headline">{graduationActivities[activePage - works.length - 1].title}</h4>
                        <p className="font-chinese-hand text-on-surface/60 max-w-xs mx-auto">
                          {graduationActivities[activePage - works.length - 1].description}
                        </p>
                      </div>
                      <Button 
                        variant="primary"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/*';
                          input.onchange = (e) => handleGradFileUpload(graduationActivities[activePage - works.length - 1].id, e as any);
                          input.click();
                        }}
                        className="rounded-full px-8"
                      >
                        上传作品 / 拍照
                      </Button>
                    </div>
                  )}

                  <div className="absolute top-6 right-6">
                    <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-white font-black shadow-lg">
                      {activePage - works.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Reflection */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-primary-container flex items-center justify-center text-primary">
                      <PenTool className="w-6 h-6" />
                    </div>
                    <h4 className="text-2xl font-black font-headline">毕业感悟</h4>
                  </div>
                  <textarea 
                    value={gradData[graduationActivities[activePage - works.length - 1].id]?.text || ""}
                    onChange={(e) => updateGradData(graduationActivities[activePage - works.length - 1].id, { text: e.target.value })}
                    className="w-full h-64 p-8 bg-white border-4 border-on-surface rounded-[2rem] font-chinese-hand text-2xl leading-relaxed outline-none focus:ring-4 ring-primary/20 transition-all resize-none shadow-inner bg-[linear-gradient(#e5e7eb_1px,transparent_1px)] bg-[size:100%_2.5rem]"
                    placeholder="在这里写下你的想法、寄语或未来的计划..."
                  />
                </div>
                
                <div className="p-6 bg-secondary/5 rounded-3xl border-2 border-dashed border-secondary/20 flex items-start gap-4">
                  <Sparkles className="w-8 h-8 text-secondary shrink-0" />
                  <p className="text-sm font-chinese-hand text-on-surface/60 italic">
                    “ 每一个视觉符号都是你思维的火花，恭喜你完成了这段奇妙的探索之旅！ ”
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Controls */}
      {!isPreview && (
        <div className="p-6 bg-white border-t-4 border-on-surface flex items-center justify-between z-20">
          <div className="flex items-center gap-6">
            <div className="flex -space-x-4">
              {works.slice(0, 5).map((w, i) => (
                <div 
                  key={w.id}
                  onClick={() => setActivePage(i + 1)}
                  className={cn(
                    "w-12 h-12 rounded-full border-2 border-white overflow-hidden cursor-pointer hover:scale-110 hover:-translate-y-2 transition-all shadow-lg",
                    activePage === i + 1 && "ring-4 ring-primary ring-offset-2"
                  )}
                >
                  <img src={w.image} className="w-full h-full object-cover" alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                </div>
              ))}
              {works.length > 5 && (
                <div className="w-12 h-12 rounded-full bg-on-surface text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-lg">
                  +{works.length - 5}
                </div>
              )}
            </div>
            <p className="text-sm font-chinese-hand opacity-40">
              {works.length === 0 ? '还没有作品哦，快去添加吧！' : `共收录 ${works.length} 件精彩作品`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setIsPreview(true)}
              className="rounded-xl flex items-center gap-2"
            >
              <Maximize2 className="w-5 h-5" />
              <span>全屏预览</span>
            </Button>
            <Button 
              variant="ghost" 
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-xl flex items-center gap-2"
            >
              {isSaving ? <RotateCcw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              <span>{isSaving ? '保存中...' : '保存画册'}</span>
            </Button>
            <Button variant="primary" className="rounded-xl flex items-center gap-2 shadow-xl shadow-primary/20">
              <Share2 className="w-5 h-5" />
              <span>分享成果</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
