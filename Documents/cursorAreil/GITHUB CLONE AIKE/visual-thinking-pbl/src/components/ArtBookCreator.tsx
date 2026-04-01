import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, ChevronLeft, ChevronRight, 
  Upload, Type, Layout, Save, Sparkles,
  BookOpen, Image as ImageIcon, Edit3,
  CheckCircle2, Share2, Download, Eye,
  Book as BookIcon, Palette
} from 'lucide-react';
import { Button, Card } from './ui-elements';
import { cn } from '@/src/lib/utils';

interface Page {
  id: string;
  image: string;
  title: string;
  description: string;
  layout: 'full' | 'split-left' | 'split-right' | 'minimal';
}

export default function ArtBookCreator() {
  const [pages, setPages] = useState<Page[]>([
    {
      id: '1',
      image: 'https://picsum.photos/seed/art1/800/1000',
      title: '我的第一个火柴人',
      description: '这是我学习可视化思维的第一步，虽然线条简单，但它充满了生命力。',
      layout: 'split-left'
    },
    {
      id: '2',
      image: 'https://picsum.photos/seed/art2/800/1000',
      title: '英雄的召唤',
      description: '在这一页，我尝试表现出角色面对未知挑战时的勇气与决心。',
      layout: 'split-right'
    },
    {
      id: '3',
      image: 'https://picsum.photos/seed/art3/800/1000',
      title: '几何世界的秘密',
      description: '万物皆几何。通过简单的形状组合，我发现了一个全新的世界。',
      layout: 'full'
    }
  ]);
  
  const [currentPage, setCurrentPage] = useState(0);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [isFlipping, setIsFlipping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addPage = () => {
    const newPage: Page = {
      id: Math.random().toString(36).substr(2, 9),
      image: 'https://picsum.photos/seed/' + Math.random() + '/800/1000',
      title: '新作品',
      description: '在这里输入你的作品背后的故事...',
      layout: 'full'
    };
    setPages([...pages, newPage]);
    setCurrentPage(pages.length);
  };

  const removePage = (index: number) => {
    const newPages = pages.filter((_, i) => i !== index);
    setPages(newPages);
    if (currentPage >= newPages.length) {
      setCurrentPage(Math.max(0, newPages.length - 1));
    }
  };

  const updatePage = (index: number, updates: Partial<Page>) => {
    const newPages = [...pages];
    newPages[index] = { ...newPages[index], ...updates };
    setPages(newPages);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        updatePage(currentPage, { image: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const nextPage = () => {
    if (currentPage < pages.length - 1 && !isFlipping) {
      setIsFlipping(true);
      setCurrentPage(prev => prev + 1);
      setTimeout(() => setIsFlipping(false), 600);
    }
  };

  const prevPage = () => {
    if (currentPage > 0 && !isFlipping) {
      setIsFlipping(true);
      setCurrentPage(prev => prev - 1);
      setTimeout(() => setIsFlipping(false), 600);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12 py-12 px-4">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-white/80 backdrop-blur-xl p-8 rounded-[3rem] border-4 border-on-surface shadow-2xl gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center text-white shadow-xl rotate-3">
            <BookIcon className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-3xl font-black font-headline tracking-tighter text-on-surface">我的可视化成果画册</h3>
            <p className="text-lg font-chinese-hand text-on-surface-variant opacity-70">记录你的英雄之旅 · 电子相册版</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-on-surface/5 p-2 rounded-2xl">
          <Button 
            variant={viewMode === 'edit' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('edit')}
            className="rounded-xl px-8 py-4 font-black"
          >
            <Edit3 className="w-5 h-5 mr-2" />
            <span>编辑画册</span>
          </Button>
          <Button 
            variant={viewMode === 'preview' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('preview')}
            className="rounded-xl px-8 py-4 font-black"
          >
            <Eye className="w-5 h-5 mr-2" />
            <span>沉浸预览</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Sidebar Navigation (Thumbnails) */}
        {viewMode === 'edit' && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3 space-y-6 max-h-[800px] overflow-y-auto pr-4 custom-scrollbar"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-black font-headline text-sm uppercase tracking-widest opacity-40">页面列表</h4>
              <span className="text-xs font-black bg-primary/10 text-primary px-2 py-1 rounded-md">{pages.length} 页</span>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {pages.map((page, index) => (
                <button
                  key={page.id}
                  onClick={() => setCurrentPage(index)}
                  className={cn(
                    "w-full aspect-[3/4] rounded-3xl border-4 transition-all overflow-hidden relative group shadow-lg",
                    currentPage === index 
                      ? "border-primary scale-95 shadow-inner ring-4 ring-primary/20" 
                      : "border-on-surface/10 hover:border-primary/50 hover:-translate-y-1"
                  )}
                >
                  <img src={page.image} alt={page.title} className="w-full h-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-4">
                    <span className="text-white font-black text-xs uppercase tracking-widest">第 {index + 1} 页</span>
                  </div>
                  {pages.length > 1 && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); removePage(index); }}
                      className="absolute top-3 right-3 w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 shadow-xl"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </button>
              ))}
              <button 
                onClick={addPage}
                className="w-full aspect-[3/4] rounded-3xl border-4 border-dashed border-on-surface/20 flex flex-col items-center justify-center gap-4 hover:border-primary hover:bg-primary/5 transition-all text-on-surface/40 hover:text-primary group"
              >
                <div className="w-16 h-16 rounded-full bg-on-surface/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Plus className="w-8 h-8" />
                </div>
                <span className="font-black text-sm uppercase tracking-widest">添加新页面</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Main Workspace - The Electronic Album */}
        <div className={cn(
          "relative perspective-2000",
          viewMode === 'edit' ? "lg:col-span-9" : "lg:col-span-12"
        )}>
          {/* The Book Container */}
          <div className="relative w-full aspect-[1.6/1] flex items-center justify-center">
            {/* Book Spine Shadow */}
            <div className="absolute left-1/2 top-0 bottom-0 w-16 -translate-x-1/2 bg-gradient-to-r from-black/10 via-black/20 to-black/10 z-20 pointer-events-none"></div>
            
            {/* Book Body */}
            <div className="relative w-full h-full bg-on-surface rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] p-4 flex overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-20 pointer-events-none"></div>
              
              {/* Left Page */}
              <div className="flex-1 bg-white rounded-l-[3rem] border-r border-on-surface/10 relative overflow-hidden shadow-inner">
                <div className="absolute inset-0 bg-gradient-to-r from-black/[0.02] to-transparent pointer-events-none"></div>
                <div className="absolute inset-0 sketch-grid opacity-5"></div>
                
                <AnimatePresence mode="wait">
                  {currentPage > 0 ? (
                    <motion.div
                      key={`left-${pages[currentPage-1].id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full p-16 flex flex-col"
                    >
                      <PageContent 
                        page={pages[currentPage - 1]} 
                        side="left"
                        isEditing={false}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="cover-left"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="w-full h-full flex flex-col items-center justify-center p-16 text-center space-y-8"
                    >
                      <div className="w-40 h-40 rounded-[3rem] bg-primary/10 flex items-center justify-center text-primary rotate-6">
                        <Palette className="w-20 h-20" />
                      </div>
                      <div className="space-y-4">
                        <h2 className="text-5xl font-black font-headline text-on-surface tracking-tighter">成果画册</h2>
                        <div className="h-2 w-24 bg-primary mx-auto rounded-full"></div>
                        <p className="font-chinese-hand text-2xl text-on-surface-variant opacity-60">可视化思维 · 英雄之旅</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Page */}
              <div className="flex-1 bg-white rounded-r-[3rem] relative overflow-hidden shadow-inner">
                <div className="absolute inset-0 bg-gradient-to-l from-black/[0.02] to-transparent pointer-events-none"></div>
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`right-${pages[currentPage].id}`}
                    initial={{ rotateY: isFlipping ? 90 : 0, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: -90, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className="w-full h-full p-16 flex flex-col"
                    style={{ transformOrigin: "left center" }}
                  >
                    <PageContent 
                      page={pages[currentPage]} 
                      side="right"
                      isEditing={viewMode === 'edit'} 
                      onUpdate={(updates) => updatePage(currentPage, updates)}
                      onUploadClick={() => fileInputRef.current?.click()}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Controls Overlay */}
              <div className="absolute inset-x-0 bottom-12 flex justify-center gap-8 pointer-events-none z-30">
                <Button 
                  variant="secondary"
                  disabled={currentPage === 0 || isFlipping}
                  onClick={prevPage}
                  className="w-16 h-16 rounded-full pointer-events-auto shadow-2xl bg-white border-4 border-on-surface hover:scale-110 active:scale-95 transition-all disabled:opacity-20"
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
                
                <div className="bg-on-surface text-surface px-10 py-4 rounded-full font-black text-lg shadow-2xl flex items-center gap-4 pointer-events-auto border-4 border-white/20">
                  <span className="text-primary">{currentPage + 1}</span>
                  <span className="opacity-30">/</span>
                  <span>{pages.length}</span>
                </div>

                <Button 
                  variant="secondary"
                  disabled={currentPage === pages.length - 1 || isFlipping}
                  onClick={nextPage}
                  className="w-16 h-16 rounded-full pointer-events-auto shadow-2xl bg-white border-4 border-on-surface hover:scale-110 active:scale-95 transition-all disabled:opacity-20"
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              </div>
            </div>
          </div>

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-12">
         <Button className="bg-on-surface text-surface px-12 py-8 rounded-[2rem] font-black text-2xl flex items-center gap-4 shadow-2xl hover:scale-105 active:scale-95 transition-all group">
           <Download className="w-8 h-8 group-hover:translate-y-1 transition-transform" />
           <span>导出 PDF 画册</span>
         </Button>
         <Button className="bg-primary text-white px-12 py-8 rounded-[2rem] font-black text-2xl flex items-center gap-4 shadow-2xl hover:scale-105 active:scale-95 transition-all group">
           <Share2 className="w-8 h-8 group-hover:rotate-12 transition-transform" />
           <span>分享到创意社区</span>
         </Button>
      </div>

      {/* Decorative Footer */}
      <div className="text-center space-y-4 opacity-30">
        <div className="flex justify-center gap-4">
          <Sparkles className="w-6 h-6" />
          <Palette className="w-6 h-6" />
          <Sparkles className="w-6 h-6" />
        </div>
        <p className="font-black uppercase tracking-[0.5em] text-xs">The Hero's Journey · Visual Thinking</p>
      </div>
    </div>
  );
}

function PageContent({ page, side, isEditing, onUpdate, onUploadClick }: { 
  page: Page; 
  side: 'left' | 'right';
  isEditing?: boolean; 
  onUpdate?: (updates: Partial<Page>) => void;
  onUploadClick?: () => void;
}) {
  const renderLayout = () => {
    switch (page.layout) {
      case 'split-left':
        return (
          <div className="grid grid-cols-1 h-full gap-8">
            <div className="flex-1 space-y-6">
              {isEditing ? (
                <div className="space-y-4">
                  <input 
                    className="text-4xl font-black font-headline bg-transparent border-b-4 border-primary focus:outline-none w-full placeholder:opacity-20"
                    placeholder="输入标题..."
                    value={page.title}
                    onChange={(e) => onUpdate?.({ title: e.target.value })}
                  />
                  <textarea 
                    className="w-full h-40 font-chinese-hand text-2xl leading-relaxed bg-on-surface/5 p-6 rounded-3xl focus:outline-none resize-none placeholder:opacity-20"
                    placeholder="写下你的创作故事..."
                    value={page.description}
                    onChange={(e) => onUpdate?.({ description: e.target.value })}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-5xl font-black font-headline text-on-surface tracking-tighter leading-tight">{page.title}</h3>
                  <div className="w-16 h-1.5 bg-primary rounded-full"></div>
                  <p className="font-chinese-hand text-3xl leading-relaxed text-on-surface-variant opacity-80">{page.description}</p>
                </div>
              )}
            </div>
            <div className="flex-1 relative group">
              <div className="absolute inset-0 bg-on-surface rounded-[2rem] translate-x-2 translate-y-2"></div>
              <img src={page.image} className="relative w-full h-full object-cover rounded-[2rem] border-4 border-on-surface shadow-xl" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              {isEditing && (
                <button 
                  onClick={onUploadClick}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-4 rounded-[2rem] z-10"
                >
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Upload className="w-8 h-8" />
                  </div>
                  <span className="font-black text-sm uppercase tracking-widest">更换作品</span>
                </button>
              )}
            </div>
          </div>
        );
      case 'split-right':
        return (
          <div className="grid grid-cols-1 h-full gap-8">
            <div className="flex-1 relative group">
              <div className="absolute inset-0 bg-on-surface rounded-[2rem] translate-x-2 translate-y-2"></div>
              <img src={page.image} className="relative w-full h-full object-cover rounded-[2rem] border-4 border-on-surface shadow-xl" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              {isEditing && (
                <button 
                  onClick={onUploadClick}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-4 rounded-[2rem] z-10"
                >
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Upload className="w-8 h-8" />
                  </div>
                  <span className="font-black text-sm uppercase tracking-widest">更换作品</span>
                </button>
              )}
            </div>
            <div className="flex-1 space-y-6">
              {isEditing ? (
                <div className="space-y-4">
                  <input 
                    className="text-4xl font-black font-headline bg-transparent border-b-4 border-primary focus:outline-none w-full placeholder:opacity-20"
                    placeholder="输入标题..."
                    value={page.title}
                    onChange={(e) => onUpdate?.({ title: e.target.value })}
                  />
                  <textarea 
                    className="w-full h-40 font-chinese-hand text-2xl leading-relaxed bg-on-surface/5 p-6 rounded-3xl focus:outline-none resize-none placeholder:opacity-20"
                    placeholder="写下你的创作故事..."
                    value={page.description}
                    onChange={(e) => onUpdate?.({ description: e.target.value })}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-5xl font-black font-headline text-on-surface tracking-tighter leading-tight">{page.title}</h3>
                  <div className="w-16 h-1.5 bg-primary rounded-full"></div>
                  <p className="font-chinese-hand text-3xl leading-relaxed text-on-surface-variant opacity-80">{page.description}</p>
                </div>
              )}
            </div>
          </div>
        );
      case 'full':
      default:
        return (
          <div className="relative h-full group">
            <div className="absolute inset-0 bg-on-surface rounded-[3rem] translate-x-3 translate-y-3"></div>
            <img src={page.image} className="relative w-full h-full object-cover rounded-[3rem] border-4 border-on-surface shadow-2xl" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
            <div className="absolute inset-x-0 bottom-0 p-12 bg-gradient-to-t from-black/90 via-black/40 to-transparent text-white rounded-b-[3rem] z-10">
              {isEditing ? (
                <div className="space-y-4">
                  <input 
                    className="text-4xl font-black font-headline bg-transparent border-b-2 border-white/30 focus:outline-none focus:border-white w-full placeholder:text-white/20"
                    placeholder="输入标题..."
                    value={page.title}
                    onChange={(e) => onUpdate?.({ title: e.target.value })}
                  />
                  <input 
                    className="text-xl font-chinese-hand bg-transparent focus:outline-none w-full opacity-60 placeholder:text-white/20"
                    placeholder="输入描述..."
                    value={page.description}
                    onChange={(e) => onUpdate?.({ description: e.target.value })}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-5xl font-black font-headline tracking-tighter">{page.title}</h3>
                  <p className="font-chinese-hand text-2xl opacity-80 leading-relaxed">{page.description}</p>
                </div>
              )}
            </div>
            {isEditing && (
              <button 
                onClick={onUploadClick}
                className="absolute top-8 right-8 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/40 z-20"
              >
                <Upload className="w-8 h-8" />
              </button>
            )}
          </div>
        );
    }
  };

  return (
    <div className="h-full relative">
      {renderLayout()}
      
      {isEditing && (
        <div className="absolute -top-8 -right-8 flex gap-2 z-30">
          <Button 
            variant="ghost" 
            className="bg-white/90 backdrop-blur-md rounded-2xl border-4 border-on-surface font-black text-xs py-2 px-4 shadow-xl hover:scale-105 transition-all"
            onClick={() => {
              const layouts: Page['layout'][] = ['full', 'split-left', 'split-right'];
              const nextIdx = (layouts.indexOf(page.layout) + 1) % layouts.length;
              onUpdate?.({ layout: layouts[nextIdx] });
            }}
          >
            <Layout className="w-4 h-4 mr-2" />
            <span>切换布局</span>
          </Button>
        </div>
      )}
    </div>
  );
}
