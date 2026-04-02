import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AccountCircle, 
  Favorite, 
  SignalCellularAlt, 
  Code, 
  RocketLaunch, 
  ArrowBack, 
  ArrowForward,
  VideoLibrary,
  Forum,
  CheckCircle,
  Architecture,
  FlightTakeoff,
  Build,
  Psychology,
  Hardware,
  Memory,
  Videocam,
  ThreeDRotation,
  Bolt,
  Lock,
  PlayArrow,
  Send
} from './components/Icons';
import { MODULES } from './constants';
import { Module } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'overview' | 'module'>('overview');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [articleUrl, setArticleUrl] = useState<string | null>(null);

  const selectedModule = MODULES.find(m => m.id === selectedModuleId);

  const handleModuleClick = (id: string) => {
    const mod = MODULES.find(m => m.id === id);
    if (mod && mod.status !== 'locked') {
      setSelectedModuleId(id);
      setCurrentView('module');
      window.scrollTo(0, 0);
    }
  };

  const handleBackToOverview = () => {
    setCurrentView('overview');
    setSelectedModuleId(null);
    window.scrollTo(0, 0);
  };

  const handleOpenArticle = useCallback((url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setArticleUrl(url);
  }, []);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 selection:bg-cyan-200 selection:text-cyan-900 min-h-screen">
      {/* 导航栏 */}
      <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm border-b border-slate-200 dark:border-slate-800">
        <div className="flex justify-between items-center px-6 py-4 max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-8">
            <span 
              className="text-2xl font-black text-cyan-700 dark:text-cyan-400 italic tracking-tighter cursor-pointer"
              onClick={handleBackToOverview}
            >
              Piy Studio
            </span>
            <nav className="hidden md:flex items-center gap-6">
              <button 
                className={`font-bold tracking-tight text-lg hover:scale-105 transition-transform duration-200 ${currentView === 'overview' ? 'text-cyan-700 border-b-4 border-cyan-500 pb-1' : 'text-slate-500'}`}
                onClick={handleBackToOverview}
              >
                课程模块
              </button>
              <button className="text-slate-500 font-medium hover:text-cyan-600 tracking-tight text-lg hover:scale-105 transition-transform duration-200">术语表</button>
              <button className="text-slate-500 font-medium hover:text-cyan-600 tracking-tight text-lg hover:scale-105 transition-transform duration-200">模拟器</button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <AccountCircle className="text-cyan-600 dark:text-cyan-400 text-2xl hover:scale-105 transition-transform duration-200 cursor-pointer" />
          </div>
        </div>
      </header>

      <main className="pt-24 pb-40 max-w-7xl mx-auto px-6">
        <AnimatePresence mode="wait">
          {currentView === 'overview' ? (
            <Overview key="overview" onModuleClick={handleModuleClick} onOpenArticle={handleOpenArticle} />
          ) : (
            <ModuleDetail 
              key={selectedModule!.id} 
              module={selectedModule!} 
              onBack={handleBackToOverview} 
              onNavigate={handleModuleClick}
              onOpenArticle={setArticleUrl}
            />
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {articleUrl && (
          <ArticleModal url={articleUrl} onClose={() => setArticleUrl(null)} />
        )}
      </AnimatePresence>

      {/* 装饰层 */}
      <div 
        className="fixed top-0 right-0 w-1/3 h-screen pointer-events-none opacity-5 -z-10 bg-no-repeat bg-right-top"
        style={{ 
          backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDeUDxKyQ28iNfFIV4yTJUWeFwN4XwpxdLZXgKkw4s8r9CYyJc5nMH69Cz_ZTfxUEdCRAKrZ50iKitbbJKaOSQjamCMLZRUCH1mdTyaLSsZjgsuF9cLb-E7_BEdkvJKWhZIpeHts_l0Clcd6xhtsOBMCKiv0oFD3tfILAXCMQ1EcRJWZ8l0CtiCZ93uYfhSSkDWm4uUccPf_z65sl6xG7ca6lz_7VYFPLfqHM9vEQq9QfRD-W4TRoQ1cgzBGVfj4KITsYirmoVfClI')",
          backgroundSize: 'contain'
        }}
      />
    </div>
  );
}

function ArticleModal({ url, onClose }: { url: string; onClose: () => void }) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const isPdf = url.toLowerCase().endsWith('.pdf');

  useEffect(() => {
    if (isPdf) {
      setLoading(false);
      setContent('');
      return;
    }

    setLoading(true);
    fetch(url)
      .then(r => r.text())
      .then(text => { setContent(text); setLoading(false); })
      .catch(() => { setContent('# 加载失败\n请检查文件路径。'); setLoading(false); });
  }, [url, isPdf]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Simple MD-to-HTML renderer (no external lib needed)
  const renderMarkdown = (md: string) => {
    return md
      .replace(/^!\[(.*?)\]\((.+?)\)$/gm, '<figure class="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"><img class="w-full h-auto object-cover" src="$2" alt="$1" /><figcaption class="px-4 py-3 text-sm text-slate-500">$1</figcaption></figure>')
      .replace(/^# (.+)$/gm, '<h1 class="text-4xl font-black text-slate-900 mb-6 mt-8 leading-tight">$1</h1>')
      .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-black text-cyan-700 mb-4 mt-10 pb-2 border-b-2 border-cyan-100">$1</h2>')
      .replace(/^### (.+)$/gm, '<h3 class="text-xl font-bold text-slate-800 mb-3 mt-6">$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-black text-slate-900">$1</strong>')
      .replace(/^- (.+)$/gm, '<li class="flex gap-2 mb-1 text-slate-700"><span class="text-cyan-500 font-bold mt-0.5">•</span><span>$1</span></li>')
      .replace(/^(\d+)\. (.+)$/gm, '<li class="flex gap-2 mb-1 text-slate-700"><span class="text-orange-500 font-bold w-5 text-right">$1.</span><span>$2</span></li>')
      .replace(/---/g, '<hr class="my-8 border-slate-200" />')
      .replace(/^(?!<)(.*\S.*)$/gm, '<p class="text-slate-600 leading-relaxed mb-4">$1</p>')
      .replace(/(<li.*<\/li>)/gms, '<ul class="space-y-1 mb-4 pl-2">$1</ul>');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.97 }}
        transition={{ duration: 0.35, type: 'spring', stiffness: 260, damping: 28 }}
        className={`relative bg-white rounded-3xl shadow-2xl w-full mx-auto ${isPdf ? 'max-w-6xl' : 'max-w-3xl'}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-t-3xl px-10 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📖</span>
            <span className="text-sm font-black uppercase tracking-widest text-cyan-700">扩展阅读</span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-all font-bold text-lg"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="px-10 py-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-400 font-bold tracking-widest text-xs uppercase">加载中...</p>
            </div>
          ) : isPdf ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <iframe
                src={url}
                title="PDF 预览"
                className="w-full h-[75vh] bg-white"
              />
            </div>
          ) : (
            <article
              className="prose-article"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-10 py-6 border-t border-slate-100 rounded-b-3xl flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-cyan-600 text-white rounded-xl font-bold hover:bg-cyan-700 transition-all shadow-lg shadow-cyan-600/20 text-sm"
          >
            关闭文章
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Overview({ onModuleClick, onOpenArticle }: { onModuleClick: (id: string) => void; onOpenArticle: (url: string, e: React.MouseEvent) => void; key?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
    >
      {/* 英雄区 */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-900 mb-12 p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 border border-slate-200 dark:border-slate-800">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#006876 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        <div className="flex-1 z-10">
          <span className="inline-block px-4 py-1 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 font-bold text-xs tracking-widest uppercase mb-4">等级 04: 进阶开发</span>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">欢迎回来，<br/><span className="text-cyan-600 italic">飞行员!</span></h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl mb-8 leading-relaxed">你掌握 FPV 无人机制造与编程的旅程已完成 65%。今天我们将深入机器的核心：Piy-Python 编程。</p>
          <div className="flex gap-4">
            <button className="px-8 py-4 bg-cyan-600 text-white rounded-xl font-bold shadow-lg shadow-cyan-600/20 hover:scale-105 transition-all">继续任务</button>
            <button className="px-8 py-4 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-all">查看日志</button>
          </div>
        </div>
        <div className="relative flex-shrink-0 z-10 group">
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-white/70 shadow-[0_24px_60px_rgba(15,23,42,0.12)] ring-1 ring-cyan-100/80 backdrop-blur-sm flex items-center justify-center p-5 md:p-7">
            <img
              className="w-full h-full object-contain drop-shadow-[0_18px_30px_rgba(8,145,178,0.18)]"
              src="/piy logo.png"
              alt="Piy Studio Logo"
            />
          </div>
          <div className="absolute top-4 right-12 w-4 h-4 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.6)]"></div>
        </div>
      </section>

      {/* Bento 网格: 模块卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {MODULES.map((module) => (
          <div 
            key={module.id}
            onClick={() => onModuleClick(module.id)}
            className={`group relative bg-white dark:bg-slate-900 rounded-2xl p-6 flex flex-col h-full shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300 cursor-pointer ${module.status === 'locked' ? 'grayscale opacity-60' : ''}`}
          >
            <div className="mb-6 overflow-hidden rounded-xl aspect-video bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              {module.status === 'locked' ? (
                <Lock className="text-4xl text-slate-400" />
              ) : (
                <img 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  src={module.image} 
                  alt={module.title}
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
            <div className="flex justify-between items-start mb-4">
              <span className={`text-[10px] font-black tracking-widest uppercase px-2 py-1 rounded ${module.status === 'in-progress' ? 'bg-cyan-600 text-white' : 'bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400'}`}>
                模块 {module.number}
              </span>
              {module.status === 'completed' && <CheckCircle className="text-green-500" />}
              {module.status === 'in-progress' && <span className="flex h-2 w-2 rounded-full bg-orange-500"></span>}
            </div>
            <h3 className={`text-xl font-bold mb-2 ${module.status === 'locked' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>
              {module.title}
            </h3>
            <p className={`text-sm flex-grow ${module.status === 'locked' ? 'text-slate-500' : 'text-slate-600 dark:text-slate-400'}`}>
              {module.subtitle}
            </p>
            {module.articleUrl && module.status !== 'locked' && (
              <button
                onClick={(e) => onOpenArticle(module.articleUrl!, e)}
                className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-cyan-600 hover:text-cyan-700 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-900/20 dark:hover:bg-cyan-900/40 dark:text-cyan-400 px-3 py-1.5 rounded-full transition-all border border-cyan-200 dark:border-cyan-800"
              >
                <span>📖</span> 阅读文章
              </button>
            )}
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${module.status === 'completed' ? 'text-green-600' : module.status === 'in-progress' ? 'text-cyan-600' : 'text-slate-400'}`}>
                {module.status === 'completed' ? '已完成' : module.status === 'in-progress' ? '进行中' : '未解锁'}
              </span>
              <IconByName name={module.icon} className={`text-sm ${module.status === 'locked' ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`} />
            </div>
          </div>
        ))}
      </div>

      {/* 页脚横幅 */}
      <section className="relative rounded-3xl bg-cyan-700 overflow-hidden p-12 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(45deg, #2cc1d7 25%, transparent 25%, transparent 50%, #2cc1d7 50%, #2cc1d7 75%, transparent 75%, transparent)', backgroundSize: '60px 60px' }}></div>
        <div className="relative z-10 text-white max-w-lg">
          <h2 className="text-4xl font-black tracking-tight mb-4 text-white">主宰天空</h2>
          <p className="text-cyan-100 leading-relaxed">准备好见证无限可能了吗？探索我们的飞行库，包含 100 多个专业动作和 4K 捕捉的竞速路线。</p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-4">
          <button className="flex items-center gap-2 px-6 py-3 bg-white text-cyan-700 rounded-full font-bold hover:scale-105 transition-all">
            <VideoLibrary />
            飞行库
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-full font-bold hover:scale-105 transition-all">
            <Forum />
            飞行员社区
          </button>
        </div>
      </section>
    </motion.div>
  );
}

function ModuleDetail({ module, onBack, onNavigate, onOpenArticle }: { module: Module, onBack: () => void, onNavigate: (id: string) => void, onOpenArticle: (url: string) => void, key?: string }) {
  const currentIndex = MODULES.findIndex(m => m.id === module.id);
  const prevModule = currentIndex > 0 ? MODULES[currentIndex - 1] : null;
  const nextModule = currentIndex < MODULES.length - 1 ? MODULES[currentIndex + 1] : null;
  const moduleVideos = module.content.videos?.length
    ? module.content.videos
    : (module.content.videoUrl
        ? [{ title: module.content.videoTitle ?? `${module.title}: ${module.subtitle}`, url: module.content.videoUrl }]
        : []);

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const selectedVideo = moduleVideos[selectedVideoIndex];

  useEffect(() => {
    setSelectedVideoIndex(0);
    setIsVideoPlaying(false);
  }, [module.id]);

  const handleAnswerChange = (index: number, value: string) => {
    setAnswers(prev => ({ ...prev, [index]: value }));
  };

  const handleSubmitAnswers = () => {
    setIsSubmitting(true);
    // 模拟提交过程
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4 }}
      className="space-y-24"
    >
      {/* 英雄区 */}
      <section className="relative space-y-8">
        <div className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-black">{module.level}</span>
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
            {module.title} & <br/><span className="text-orange-500 italic">{module.subtitle}</span>
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 bg-slate-100 dark:bg-slate-900 p-8 rounded-3xl relative overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-bl-full -mr-16 -mt-16"></div>
            {module.articleUrl ? (
              <button
                onClick={() => onOpenArticle(module.articleUrl!)}
                className="group text-left w-full rounded-2xl border border-cyan-200 bg-white/80 px-6 py-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-cyan-50/90 hover:shadow-lg dark:border-cyan-900 dark:bg-slate-950/40 dark:hover:bg-cyan-950/30"
              >
                <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-cyan-100 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">
                  <span>📖</span>
                  点击查看文档
                </span>
                <p className="text-xl leading-relaxed text-slate-700 dark:text-slate-300 font-medium group-hover:text-cyan-800 dark:group-hover:text-cyan-200">
                  {module.description}
                </p>
                <p className="mt-3 text-sm font-bold text-orange-600 dark:text-orange-400">
                  打开《{module.articleTitle ?? `${module.title}学习文档`}》
                </p>
              </button>
            ) : (
              <p className="text-xl leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                {module.description}
              </p>
            )}
          </div>
          <div className="md:col-span-5 aspect-square bg-slate-200 dark:bg-slate-800 rounded-3xl flex items-center justify-center p-4 overflow-hidden">
            <img 
              src={module.content.heroImage} 
              alt={module.content.heroAlt} 
              className="w-full h-full object-cover rounded-2xl" 
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 教学视频区 */}
      {selectedVideo && (
        <section className="space-y-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-orange-500/20">
              <VideoLibrary />
            </div>
            <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">教学视频</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 视频播放器 */}
            <div className="lg:col-span-8 aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-200 dark:border-slate-800 relative group">
              {!isVideoPlaying ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <img 
                    src={module.content.heroImage} 
                    alt="视频封面" 
                    className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
                  <button 
                    onClick={() => setIsVideoPlaying(true)}
                    className="z-10 w-24 h-24 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:scale-110 active:scale-95 transition-all group/btn"
                  >
                    <PlayArrow className="text-5xl ml-1 group-hover/btn:scale-110 transition-transform" />
                  </button>
                  <div className="absolute bottom-8 left-8 text-white z-10">
                    <p className="text-sm font-black uppercase tracking-widest opacity-60 mb-1">点击播放教学视频</p>
                    <h3 className="text-2xl font-bold">{selectedVideo.title}</h3>
                  </div>
                </div>
              ) : (
                <iframe 
                  src={`${selectedVideo.url}&autoplay=1`} 
                  className="w-full h-full"
                  scrolling="no" 
                  allowFullScreen={true}
                ></iframe>
              )}
            </div>

            {/* 课代表总结 */}
            <div className="lg:col-span-4">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden h-full space-y-8">
                <div className="absolute top-0 right-0 p-4">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500 text-white px-2 py-1 rounded">课代表总结</span>
                </div>
                {moduleVideos.length > 1 && (
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                      <VideoLibrary className="text-cyan-600" />
                      视频清单
                    </h3>
                    <div className="space-y-3">
                      {moduleVideos.map((video, index) => (
                        <button
                          key={`${video.url}-${index}`}
                          onClick={() => {
                            setSelectedVideoIndex(index);
                            setIsVideoPlaying(false);
                          }}
                          className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                            index === selectedVideoIndex
                              ? 'border-cyan-400 bg-cyan-50 dark:border-cyan-700 dark:bg-cyan-950/30'
                              : 'border-slate-200 bg-slate-50 hover:border-cyan-300 hover:bg-cyan-50/60 dark:border-slate-700 dark:bg-slate-800/40'
                          }`}
                        >
                          {video.group && (
                            <div className="mb-1 text-[10px] font-black uppercase tracking-[0.24em] text-orange-500">
                              {video.group}
                            </div>
                          )}
                          <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            {video.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <CheckCircle className="text-orange-500" />
                    关键要素
                  </h3>
                  <ul className="space-y-3">
                    {module.content.summary?.map((point, i) => (
                      <li key={i} className="flex gap-3 text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="text-orange-500 font-bold">•</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {module.content.questions && (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-col gap-3 mb-8 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Forum className="text-cyan-600" />
                    思考提问
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    把你的理解、观察和想法写下来，形成自己的无人机认知框架。
                  </p>
                </div>
                <button 
                  onClick={handleSubmitAnswers}
                  disabled={isSubmitting || Object.keys(answers).length === 0}
                  className={`shrink-0 px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all ${
                    submitted 
                      ? 'bg-green-500 text-white' 
                      : 'bg-cyan-600 text-white hover:bg-cyan-700 shadow-lg shadow-cyan-600/20 disabled:opacity-50 disabled:shadow-none'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : submitted ? (
                    <>
                      <CheckCircle className="text-xl" />
                      提交成功
                    </>
                  ) : (
                    <>
                      <Send className="text-xl" />
                      提交回答
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {module.content.questions.map((q, i) => (
                  <div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-800/40">
                    <div className="bg-white dark:bg-slate-900/80 p-4 rounded-xl border-l-4 border-cyan-500 italic text-slate-700 dark:text-slate-300 text-sm">
                      {q}
                    </div>
                    <textarea 
                      placeholder="在此输入你的回答..."
                      value={answers[i] || ''}
                      onChange={(e) => handleAnswerChange(i, e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all min-h-[140px] resize-none"
                    ></textarea>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 模块章节 */}
      {module.content.sections.map((section, idx) => (
        <section key={idx} className="space-y-12">
          {section.title && <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">{section.title}</h2>}
          
          {section.type === 'info' && (
            <div className="bg-slate-100 dark:bg-slate-900 p-8 rounded-3xl relative overflow-hidden border border-slate-200 dark:border-slate-800">
              <p className="text-xl leading-relaxed text-slate-700 dark:text-slate-300 font-medium">{section.content}</p>
            </div>
          )}

          {section.type === 'diagram' && (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-[3rem] border-4 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
              {/* 背景装饰 */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
              
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-8">
                {section.content.map((step: any, i: number) => (
                  <div key={i} className="relative flex flex-col items-center text-center group">
                    {/* 连接线 */}
                    {i < section.content.length - 1 && (
                      <div className="hidden md:block absolute top-12 left-[60%] w-full h-[2px] bg-slate-200 dark:bg-slate-800 z-0">
                        <div className="absolute right-0 -top-1 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                      </div>
                    )}
                    
                    {/* 图标/插图容器 */}
                    <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mb-6 relative z-10 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 ${i % 2 === 0 ? 'bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600' : 'bg-orange-50 dark:bg-orange-900/30 text-orange-600'}`}>
                      <div className="absolute inset-0 border-2 border-dashed border-current opacity-20 rounded-3xl animate-[spin_10s_linear_infinite]"></div>
                      <IconByName name={step.icon} className="text-4xl" />
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-slate-800 rounded-full shadow-md flex items-center justify-center text-xs font-black border-2 border-slate-100 dark:border-slate-700">
                        0{i + 1}
                      </div>
                    </div>
                    
                    {/* 文字内容 */}
                    <div className="space-y-3">
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{step.title}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed px-4">{step.description}</p>
                    </div>
                    
                    {/* 标注/手绘感装饰 */}
                    <div className="mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
                        {step.note || '核心环节'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* 底部装饰条 */}
              <div className="mt-16 pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-700">
                <span>Piy Studio 数字化制造流程图</span>
                <span>版本 2.0 / 2026</span>
              </div>
            </div>
          )}

          {section.type === 'bento' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {section.content.map((item: any, i: number) => (
                <div 
                  key={i} 
                  className={`${item.image ? 'md:col-span-2 bg-orange-500 text-white' : 'bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800'} p-8 rounded-3xl space-y-6 flex flex-col justify-between relative overflow-hidden`}
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${item.image ? 'bg-white/20' : 'bg-cyan-600 text-white'}`}>
                        <IconByName name={item.icon} className={item.image ? 'text-2xl' : ''} />
                      </div>
                      <h3 className={`text-2xl font-bold ${item.image ? 'text-3xl font-black' : 'text-slate-900 dark:text-white'}`}>{item.title}</h3>
                    </div>
                    <p className={`${item.image ? 'text-orange-50 text-lg max-w-md' : 'text-slate-600 dark:text-slate-400'}`}>{item.description}</p>
                  </div>
                  {!item.image && (
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-600 w-1/3"></div>
                    </div>
                  )}
                  {item.image && (
                    <div className="absolute bottom-0 right-0 w-64 h-64 opacity-30">
                      <img src={item.image} alt="" className="w-full h-full object-cover rounded-tl-3xl" referrerPolicy="no-referrer" />
                    </div>
                  )}
                </div>
              ))}
              {/* LED 状态模拟 */}
              <div className="bg-slate-100 dark:bg-slate-900 p-6 rounded-2xl md:col-span-3 flex flex-wrap gap-8 justify-between items-center border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]"></div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">已解锁: 绿色常亮</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]"></div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">低电量: 红色闪烁</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.6)]"></div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">WIFI: 蓝色呼吸</span>
                </div>
              </div>
            </div>
          )}

          {section.type === 'code' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="space-y-8">
                <div className="space-y-4">
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    {section.subtitle}
                  </p>
                </div>
                <div className="bg-slate-950 rounded-2xl p-6 overflow-hidden relative shadow-2xl border border-slate-800">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs text-slate-500 ml-4 font-mono">{section.content.filename}</span>
                  </div>
                  <pre className="font-mono text-sm text-cyan-400 overflow-x-auto">
                    {section.content.code}
                  </pre>
                </div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 p-10 rounded-3xl border border-cyan-500/20 space-y-8 sticky top-28">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-cyan-100 dark:bg-cyan-900/30 rounded-full flex items-center justify-center">
                    <RocketLaunch className="text-cyan-700 dark:text-cyan-400 text-3xl" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">准备发射？</h3>
                    <p className="text-slate-600 dark:text-slate-400">验证与 ESP32-S3 的连接</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-500">端口: /dev/cu.usbserial-0001</span>
                    <span className="text-cyan-600">已连接</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-600 w-full"></div>
                  </div>
                </div>
                <button className="w-full bg-cyan-600 text-white py-6 rounded-2xl font-black text-xl flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform shadow-lg active:scale-95 shadow-cyan-600/20">
                  上传至无人机
                  <RocketLaunch />
                </button>
                <p className="text-[10px] text-center text-slate-500 font-black uppercase tracking-widest">
                  安全警告：在刷写固件前请务必拆除螺旋桨。
                </p>
              </div>
            </div>
          )}
        </section>
      ))}

      {/* 模块导航 */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-between items-center px-10 py-8 pointer-events-none [&>*]:pointer-events-auto bg-transparent">
        <button 
          onClick={() => prevModule ? onNavigate(prevModule.id) : onBack()}
          className="flex flex-row gap-3 items-center justify-center bg-orange-500 text-white rounded-full px-8 py-4 shadow-lg shadow-orange-500/20 hover:scale-[1.05] hover:brightness-110 transition-all active:scale-95 duration-100 font-black uppercase tracking-widest text-xs border-4 border-white dark:border-slate-950"
        >
          <ArrowBack />
          {prevModule ? '上一课' : '返回总览'}
        </button>
        {nextModule && nextModule.status !== 'locked' && (
          <button 
            onClick={() => onNavigate(nextModule.id)}
            className="flex flex-row gap-3 items-center justify-center bg-cyan-600 text-white rounded-full px-8 py-4 shadow-lg shadow-cyan-600/20 hover:scale-[1.05] hover:brightness-110 transition-all active:scale-95 duration-100 font-black uppercase tracking-widest text-xs border-4 border-white dark:border-slate-950"
          >
            下一课
            <ArrowForward />
          </button>
        )}
      </nav>
    </motion.div>
  );
}

function IconByName({ name, className }: { name: string, className?: string }) {
  switch (name) {
    case 'psychology': return <Psychology className={className} />;
    case 'hardware': return <Hardware className={className} />;
    case 'memory': return <Memory className={className} />;
    case 'architecture': return <Architecture className={className} />;
    case 'bolt': return <Bolt className={className} />;
    case 'rocket_launch': return <RocketLaunch className={className} />;
    case 'videocam': return <Videocam className={className} />;
    case '3d_rotation': return <ThreeDRotation className={className} />;
    case 'code': return <Code className={className} />;
    case 'flight_takeoff': return <FlightTakeoff className={className} />;
    case 'build': return <Build className={className} />;
    case 'check_circle': return <CheckCircle className={className} />;
    case 'favorite': return <Favorite className={className} />;
    case 'signal_cellular_alt': return <SignalCellularAlt className={className} />;
    case 'lock': return <Lock className={className} />;
    default: return null;
  }
}
