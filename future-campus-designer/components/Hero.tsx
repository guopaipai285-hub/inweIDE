import React from 'react';
import { GlossaryHintText } from './GlossaryHintText';
import { HostLink } from './HostLink';

interface HeroProps {
  onViewLearningPath: () => void;
}

const FEATURED_CAMPUS_VIDEO_URL =
  'https://www.bilibili.com/video/BV1cr4y187F6/?vd_source=ea3c3e7192d3cf6f43207d4e63977044';
const FEATURED_CAMPUS_VIDEO_EMBED_URL =
  'https://player.bilibili.com/player.html?bvid=BV1cr4y187F6&page=1';

export const Hero: React.FC<HeroProps> = ({ onViewLearningPath }) => {
  return (
    <section className="relative pt-10 pb-16 px-4 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border-2 border-steam-dark shadow-cartoon-sm transform -rotate-2">
            <span className="material-icons-round text-steam-red">local_fire_department</span>
            <span className="font-bold text-steam-dark text-sm">当前挑战：校园微更新</span>
          </div>
          
          <h1 className="font-display font-black text-5xl md:text-7xl text-steam-dark leading-tight">
            设计思维 <br/>
            <span className="text-steam-blue inline-block transform hover:scale-105 transition-transform cursor-default">+ 工程实战</span>
          </h1>
          
          <p className="font-body text-lg text-gray-600 max-w-lg leading-relaxed">
            <GlossaryHintText text="从真实场景测绘出发，用数字孪生先做能检查对不对的模型，再结合 AI 生成方案并回到 3D 打印做成真的模型。课程以三大建筑流派做审美主线，并用东滩等案例补充建筑—人—环境关系理解。" />
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              onClick={onViewLearningPath}
              className="bg-steam-yellow text-steam-dark font-black px-8 py-4 rounded-2xl border-2 border-steam-dark shadow-cartoon hover:shadow-cartoon-hover hover:-translate-y-1 transition-all flex items-center gap-2"
            >
              <span className="material-icons-round">play_arrow</span>
              查看学习流程
            </button>
            <button className="bg-white text-steam-dark font-bold px-8 py-4 rounded-2xl border-2 border-steam-dark shadow-cartoon-sm hover:bg-gray-50 transition-all flex items-center gap-2">
              <span className="material-icons-round">download</span>
              下载工程报告
            </button>
          </div>
        </div>

        {/* Right Visuals */}
        <div className="relative z-10">
          <div className="relative bg-white rounded-[2.5rem] p-4 border-4 border-steam-dark shadow-cartoon transform rotate-1">
            <div className="aspect-video rounded-[2rem] overflow-hidden bg-steam-blue/10 relative">
              <iframe
                src={FEATURED_CAMPUS_VIDEO_EMBED_URL}
                title="上海市实验学校校园更新"
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
              
              {/* Floating Labels */}
              <div className="absolute top-4 left-4 bg-steam-green text-steam-dark font-bold px-3 py-1 rounded-lg text-xs border-2 border-steam-dark shadow-sm">
                校园更新
              </div>
            </div>
            
            <div className="mt-4 px-2 flex justify-between items-center">
              <div>
                <h3 className="font-display font-bold text-xl text-steam-dark">上海市实验学校校园更新</h3>
                <p className="text-sm text-gray-500">示例项目展示</p>
              </div>
              <HostLink
                href={FEATURED_CAMPUS_VIDEO_URL}
                kind="external"
                titleForHost="上海市实验学校校园更新"
                className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-2 rounded-xl border-2 border-steam-dark bg-steam-yellow text-steam-dark hover:bg-yellow-300 transition-colors"
              >
                <span className="material-icons-round text-sm">open_in_new</span>
                打开原视频
              </HostLink>
            </div>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -top-10 -right-10 text-steam-yellow animate-bounce hidden lg:block">
            <span className="material-icons-round text-8xl">wb_sunny</span>
          </div>
        </div>
      </div>
      
      {/* Background Blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-steam-blue/5 rounded-full blur-3xl -z-0 translate-x-1/2 -translate-y-1/2 hidden md:block"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-steam-red/5 rounded-full blur-3xl -z-0 -translate-x-1/3 translate-y-1/3 hidden md:block"></div>
    </section>
  );
};
