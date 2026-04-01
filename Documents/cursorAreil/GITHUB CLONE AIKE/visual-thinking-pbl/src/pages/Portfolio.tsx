import { Link } from 'react-router-dom';
import { Card, Button } from '@/src/components/ui-elements';
import { Award, Star, TrendingUp, Share2, Download, Filter, Search, Grid, List, ChevronLeft } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function Portfolio() {
  return (
    <div className="min-h-screen pb-32 bg-surface">
      <header className="px-6 py-12 max-w-7xl mx-auto">
        <h1 className="text-5xl font-black font-headline text-primary tracking-tight sketchy-underline inline-block">我的作品集</h1>
      </header>
      <main className="px-6 py-10 max-w-7xl mx-auto">
        <div className="mb-8">
          <Link to="/">
            <Button variant="ghost" className="flex items-center gap-2 text-on-surface-variant hover:text-primary">
              <ChevronLeft className="w-5 h-5" />
              <span>返回首页</span>
            </Button>
          </Link>
        </div>
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-primary-container p-1 shadow-lg rotate-3 hand-drawn-border">
              <img 
                className="w-full h-full object-cover rounded-2xl border-2 border-primary" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnZQ5tlyH0b0RNTODOGHN3AB5-wrF8u3-QOw21jnIPjhUArOyWnlqUI1_ungFFj-yoWoFnJaCfd8oGGqISeeid01-YDH8dAQ3i9ZjvAK3k7jiqfpW9mqLxbS74eyobuK_IWH287o_uMbQvV4o-0i_URl5RREVDz1CQJ06FJGpFLmcHCWQUMzGGuKxh93aafDlQeVA4-51TDWD2ja-J4gcWe4c7Hy2ecGNL6h26xne5MFjtOf7WD-6B2mOd2JHE51no1UeLDZk5mIo" 
                alt="User" 
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h2 className="text-4xl font-black font-headline text-on-surface">Alex Chen</h2>
              <p className="text-on-surface-variant font-medium flex items-center gap-2">
                <Award className="w-4 h-4 text-secondary" />
                <span>视觉思维 4 级</span>
              </p>
              <div className="flex gap-2 mt-3">
                <span className="bg-primary/10 text-primary px-3 py-0.5 rounded-full text-[10px] font-bold uppercase border border-primary/20">草图大师</span>
                <span className="bg-secondary/10 text-secondary px-3 py-0.5 rounded-full text-[10px] font-bold uppercase border border-secondary/20">问题解决专家</span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="px-4 py-2 text-sm hand-drawn-border">
              <Share2 className="w-4 h-4" />
              分享作品集
            </Button>
            <Button className="px-4 py-2 text-sm hand-drawn-border">
              <Download className="w-4 h-4" />
              导出 PDF
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left Column: Stats & Mastery */}
          <div className="lg:col-span-1 space-y-8">
            <Card variant="sketchy" className="bg-white p-8 sketch-card">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-headline font-bold text-xl text-on-surface">成长掌握度</h3>
                <TrendingUp className="text-secondary w-6 h-6" />
              </div>
              
              <div className="relative aspect-square flex items-center justify-center">
                {/* Simple Radar Chart Mockup */}
                <svg className="w-full h-full" viewBox="0 0 200 200">
                  <polygon points="100,20 180,100 100,180 20,100" fill="none" stroke="#aeada8" strokeDasharray="4 2" strokeWidth="1" />
                  <polygon points="100,40 160,100 100,160 40,100" fill="none" stroke="#aeada8" strokeDasharray="4 2" strokeWidth="1" />
                  <line stroke="#aeada8" strokeWidth="1" x1="100" x2="100" y1="20" y2="180" />
                  <line stroke="#aeada8" strokeWidth="1" x1="20" x2="180" y1="100" y2="100" />
                  
                  {/* Data Shape */}
                  <polygon 
                    points="100,35 170,100 100,140 50,100" 
                    fill="rgba(117, 87, 0, 0.2)" 
                    stroke="#755700" 
                    strokeWidth="3" 
                    strokeLinejoin="round"
                  />
                  
                  {/* Labels */}
                  <text className="text-[10px] font-bold fill-on-surface-variant" textAnchor="middle" x="100" y="15">创造与革新</text>
                  <text className="text-[10px] font-bold fill-on-surface-variant" textAnchor="middle" x="100" y="195">批判性思考</text>
                  <text className="text-[10px] font-bold fill-on-surface-variant" textAnchor="start" x="185" y="105">沟通协作</text>
                  <text className="text-[10px] font-bold fill-on-surface-variant" textAnchor="end" x="15" y="105">问题解决</text>
                </svg>
              </div>
              
              <div className="mt-8 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-on-surface-variant">作品总数</span>
                  <span className="text-lg font-black text-primary">12</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-on-surface-variant">已掌握技能</span>
                  <span className="text-lg font-black text-secondary">8</span>
                </div>
              </div>
            </Card>

            <Card className="bg-secondary-container/20 border-2 border-dashed border-secondary p-6 sketch-card">
              <h4 className="font-headline font-bold text-secondary mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 fill-current" />
                最近成就
              </h4>
              <p className="text-sm text-on-surface-variant leading-relaxed font-chinese-hand">“故事大师”勋章已在故事版折页书项目中获得。</p>
            </Card>
          </div>

          {/* Right Column: Gallery */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h3 className="font-headline font-bold text-2xl text-on-surface sketchy-underline">创意画廊</h3>
                <span className="bg-surface-container-highest px-3 py-1 rounded-full text-[10px] font-bold text-outline uppercase">24 项</span>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-surface-container-highest text-primary shadow-sm hand-drawn-border"><Grid className="w-5 h-5" /></button>
                <button className="p-2 rounded-lg hover:bg-surface-container transition-colors"><List className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
              <FilterBtn label="全部作品" active />
              <FilterBtn label="折页书" />
              <FilterBtn label="视觉笔记" />
              <FilterBtn label="3D 模型" />
              <FilterBtn label="故事版" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GalleryItem 
                title="故事版折页书" 
                date="2026年3月28日" 
                img="https://picsum.photos/seed/storyboard/400/300" 
                tag="故事版"
                rotation={-1}
              />
              <GalleryItem 
                title="视觉笔记：我的一天" 
                date="2026年3月20日" 
                img="https://picsum.photos/seed/visualnotes/400/300" 
                tag="笔记"
                rotation={1}
              />
              <GalleryItem 
                title="迷你玩具屋模型" 
                date="2026年3月15日" 
                img="https://picsum.photos/seed/toyhouse/400/300" 
                tag="3D 模型"
                rotation={0.5}
              />
              <GalleryItem 
                title="自画像：我的设定" 
                date="2026年3月10日" 
                img="https://picsum.photos/seed/selfportrait/400/300" 
                tag="角色"
                rotation={-0.5}
              />
              <GalleryItem 
                title="奥运图标研究" 
                date="2026年3月05日" 
                img="https://picsum.photos/seed/olympic/400/300" 
                tag="研究"
                rotation={1.2}
              />
              <GalleryItem 
                title="第一本迷你折页书" 
                date="2026年3月01日" 
                img="https://picsum.photos/seed/minibook/400/300" 
                tag="折页书"
                rotation={-0.8}
              />
            </div>
            
            <Button variant="ghost" className="w-full py-4 border-2 border-dashed border-outline-variant text-outline hover:text-primary hover:border-primary hand-drawn-border">
              加载更多杰作
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

function FilterBtn({ label, active }: any) {
  return (
    <button className={cn(
      "px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
      active ? "bg-primary text-white shadow-md" : "bg-surface-container-highest text-on-surface-variant hover:bg-surface-variant"
    )}>
      {label}
    </button>
  );
}

function GalleryItem({ title, date, img, tag, rotation }: any) {
  return (
    <Card variant="sketchy" rotation={rotation} className="group p-4 bg-white hover:-translate-y-2 transition-all cursor-pointer">
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-4 border-2 border-surface-container-highest">
        <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src={img} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase shadow-sm border border-primary/10">{tag}</span>
        </div>
      </div>
      <div className="px-1">
        <h4 className="font-headline font-bold text-lg text-on-surface leading-tight mb-1">{title}</h4>
        <p className="text-[10px] font-bold text-outline uppercase tracking-wider">{date}</p>
      </div>
    </Card>
  );
}
