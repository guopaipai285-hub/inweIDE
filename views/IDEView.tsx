import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IMAGES } from '../constants';
import { Background3D } from '../components/Background3D';
import { ParticleCursor } from '../components/ParticleCursor';
import { SyncStatusBadge, type SyncStatus } from '../components/SyncStatusBadge';
import { IDEProjectTelemetry, IDEProgressStore, IDEStage } from '../types';
import { fetchIdeProgress, requestIDETextChat, saveIdeProgress } from '../api';

// 定义项目阶段
type ProjectStage = IDEStage;

const STAGES: { id: ProjectStage; label: string; subLabel: string; icon: string; color: string }[] = [
    { id: 'brainstorm', label: '01. 头脑风暴', subLabel: '灵感与案例', icon: 'lightbulb', color: 'text-yellow-500' },
    { id: 'modeling', label: '02. 外观造型', subLabel: '3D 结构设计', icon: 'view_in_ar', color: 'text-blue-500' },
    { id: 'engineering', label: '03. 工程核心', subLabel: '硬件与代码', icon: 'memory', color: 'text-cyan-500' },
    { id: 'simulation', label: '04. 模拟运行', subLabel: '测试与发布', icon: 'rocket_launch', color: 'text-purple-500' },
];

export const IDEView: React.FC<{
    projectId?: string;
    userId: string;
    ideStore: IDEProgressStore;
    setIdeStore: React.Dispatch<React.SetStateAction<IDEProgressStore>>;
}> = ({ projectId, userId, ideStore, setIdeStore }) => {
    const [currentStage, setCurrentStage] = useState<ProjectStage>('brainstorm');
    const [showOnboarding, setShowOnboarding] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const projectIdSafe = projectId ?? '2';

    // Brainstorm specific state
    const [brainstormTab, setBrainstormTab] = useState<'looks' | 'features'>('features');
    const [brainstormInput, setBrainstormInput] = useState('');
    const [brainstormChats, setBrainstormChats] = useState<{ role: 'ai' | 'user', text: string, feature?: any }[]>([
        { role: 'ai', text: '已为你创建新项目。你的目标是制作一个“六足机器人”。' },
        { role: 'ai', text: '有什么想法吗？我可以帮你生成步态算法或者寻找仿生灵感。' }
    ]);
    const brainstormChatEndRef = useRef<HTMLDivElement>(null);

    // Modeling specific state
    const [designGenerated, setDesignGenerated] = useState(false);
    const [isGeneratingDesign, setIsGeneratingDesign] = useState(false);

    // Engineering specific state
    const [engineeringTab, setEngineeringTab] = useState<'code' | 'hardware'>('code');

    // AI Chat State
    const [isChatOpen, setIsChatOpen] = useState(false);
    // Separate chat history for specific stages to maintain context
    const [chatMessages, setChatMessages] = useState<{ role: 'ai' | 'user', text: string }[]>([
        { role: 'ai', text: '嗨！我是你的 AI 助手。六足机器人的逆运动学（IK）有点复杂，遇到困难随时问我！' }
    ]);
    const [modelingMessages, setModelingMessages] = useState<{ role: 'ai' | 'user', text: string }[]>([]);

    const [inputMsg, setInputMsg] = useState('');
    const [isAskingAI, setIsAskingAI] = useState(false);
    const [telemetrySyncStatus, setTelemetrySyncStatus] = useState<SyncStatus>('idle');
    const chatEndRef = useRef<HTMLDivElement>(null);
    const engineeringChatEndRef = useRef<HTMLDivElement>(null);
    const modelingChatEndRef = useRef<HTMLDivElement>(null);
    const syncReadyRef = useRef(false);
    const lastSyncHashRef = useRef('');

    useEffect(() => {
        let cancelled = false;
        syncReadyRef.current = false;

        const loadRemoteTelemetry = async () => {
            setTelemetrySyncStatus('syncing');
            try {
                const remote = await fetchIdeProgress(userId, projectIdSafe);
                if (cancelled || !remote) return;

                setCurrentStage(remote.currentStage);
                setDesignGenerated(Boolean(remote.designGenerated));
                setIsRunning(Boolean(remote.isRunning));

                if (Array.isArray(remote.brainstormChats) && remote.brainstormChats.length > 0) {
                    setBrainstormChats(remote.brainstormChats);
                }

                if (Array.isArray(remote.modelingMessages) && remote.modelingMessages.length > 0) {
                    setModelingMessages(remote.modelingMessages);
                }

                if (Array.isArray(remote.engineeringMessages) && remote.engineeringMessages.length > 0) {
                    setChatMessages(remote.engineeringMessages);
                }
                setTelemetrySyncStatus('synced');
            } catch {
                if (!cancelled) {
                    setTelemetrySyncStatus('offline');
                }
            }

            if (!cancelled) {
                syncReadyRef.current = true;
            }
        };

        void loadRemoteTelemetry();

        return () => {
            cancelled = true;
        };
    }, [projectIdSafe, userId]);

    // Initialize Modeling Chat when entering stage
    useEffect(() => {
        if (currentStage === 'modeling' && modelingMessages.length === 0) {
            setModelingMessages([
                { role: 'ai', text: '根据你在“头脑风暴”阶段选定的【仿生蜘蛛】灵感，我们一起来进行工业设计吧！' },
                { role: 'ai', text: '你需要我为你生成什么样的三视图？这种结构通常需要考虑 18 个舵机的布局，以及机身的空间结构。' }
            ]);
        }
    }, [currentStage, modelingMessages.length]);

    // Auto scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        engineeringChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        modelingChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        brainstormChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages, isChatOpen, currentStage, modelingMessages, brainstormChats]);

    // Persist IDE telemetry for dashboard evaluation/progress sync
    useEffect(() => {
        const next: IDEProjectTelemetry = {
            currentStage,
            designGenerated,
            isRunning,
            brainstormChats: brainstormChats.map(({ role, text }) => ({ role, text })),
            modelingMessages: modelingMessages.map(({ role, text }) => ({ role, text })),
            engineeringMessages: chatMessages.map(({ role, text }) => ({ role, text })),
            updatedAt: Date.now(),
        };
        setIdeStore((prev) => ({
            ...prev,
            projects: {
                ...prev.projects,
                [projectIdSafe]: next,
            },
        }));

        if (!syncReadyRef.current) {
            return;
        }

        const hash = JSON.stringify(next);
        if (hash === lastSyncHashRef.current) {
            return;
        }
        lastSyncHashRef.current = hash;

        const timer = window.setTimeout(() => {
            void (async () => {
                setTelemetrySyncStatus('syncing');
                try {
                    await saveIdeProgress(userId, projectIdSafe, next);
                    setTelemetrySyncStatus('synced');
                } catch {
                    setTelemetrySyncStatus('offline');
                }
            })();
        }, 400);

        return () => window.clearTimeout(timer);
    }, [projectIdSafe, currentStage, designGenerated, isRunning, brainstormChats, modelingMessages, chatMessages, setIdeStore, userId]);

    const handleSendMessage = async (target: 'global' | 'engineering' | 'modeling' = 'global') => {
        if (!inputMsg.trim()) return;

        if (isAskingAI) return;
        setIsAskingAI(true);

        const userText = inputMsg.trim();
        setInputMsg('');

        if (target === 'modeling') {
            setModelingMessages(prev => [...prev, { role: 'user', text: userText }]);
            setIsGeneratingDesign(true);

            try {
                const conversation = [...modelingMessages, { role: 'user', text: userText }];
                const result = await requestIDETextChat({
                    projectId: projectIdSafe,
                    stage: 'modeling',
                    messages: conversation,
                });

                setModelingMessages(prev => [...prev, { role: 'ai', text: result.text }]);
                setDesignGenerated(true);
            } catch {
                setModelingMessages(prev => [...prev, { role: 'ai', text: `没问题！正在根据“${userText}”的要求生成六足结构图...` }]);
                setTimeout(() => {
                    setDesignGenerated(true);
                    setModelingMessages(prev => [...prev, { role: 'ai', text: '设计图已生成！右侧展示了该六足机器人的顶视图、正视图和侧视图。如果不满意，可以继续告诉我修改意见。' }]);
                }, 1200);
            } finally {
                setIsGeneratingDesign(false);
            }
        } else if (target === 'engineering') {
            setChatMessages(prev => [...prev, { role: 'user', text: userText }]);

            try {
                const conversation = [...chatMessages, { role: 'user', text: userText }];
                const result = await requestIDETextChat({
                    projectId: projectIdSafe,
                    stage: 'engineering',
                    messages: conversation,
                });
                setChatMessages(prev => [...prev, { role: 'ai', text: result.text }]);
            } catch {
                setChatMessages(prev => [...prev, { role: 'ai', text: `好的，我已根据你的要求更新了 Python 步态控制代码。你可以点击右侧的“运行”按钮进行测试。` }]);
            }
        } else {
            setChatMessages(prev => [...prev, { role: 'user', text: userText }]);

            try {
                const conversation = [...chatMessages, { role: 'user', text: userText }];
                const result = await requestIDETextChat({
                    projectId: projectIdSafe,
                    stage: currentStage,
                    messages: conversation,
                });
                setChatMessages(prev => [...prev, { role: 'ai', text: result.text }]);
            } catch {
                setChatMessages(prev => [...prev, { role: 'ai', text: `收到！关于“${userText}”，我们可以试试查看左侧的步态算法库，或者检查一下电源模块。` }]);
            }
        }

        setIsAskingAI(false);
    };

    const handleBrainstormSend = () => {
        if (!brainstormInput.trim()) return;
        setBrainstormChats(prev => [...prev, { role: 'user', text: brainstormInput }]);
        setBrainstormInput('');
        setTimeout(() => {
            setBrainstormChats(prev => [...prev, { role: 'ai', text: `好的，已记录创意：“${brainstormInput}”。我们可以尝试在腿部结构中加入避震模块。` }]);
        }, 1000);
    };

    // 模拟运行逻辑
    const handleRun = () => {
        setIsRunning(true);
        setTimeout(() => {
            setRotation(90);
            setTimeout(() => setIsRunning(false), 2000);
        }, 500);
    };

    // 切换到下一个阶段
    const nextStage = () => {
        const currentIndex = STAGES.findIndex(s => s.id === currentStage);
        if (currentIndex < STAGES.length - 1) {
            setCurrentStage(STAGES[currentIndex + 1].id);
        }
    };

    const pythonCode = `import time
from hexapod import Leg, Controller

# 初始化18个舵机 (6条腿 x 3关节)
# 腿部编号: FL=0, FR=1, ML=2, MR=3, BL=4, BR=5
legs = [Leg(i) for i in range(6)]
controller = Controller(i2c_addr=0x40)

def tripod_gait():
    """
    三角步态：
    每次移动3条腿(0,3,4)，另外3条(1,2,5)支撑。
    保持重心稳定。
    """
    print("启动三角步态引擎...")
    
    while True:
        # A组抬起向前
        print("Group A: 抬腿 -> 前摆")
        controller.move_group('A', lift=30, forward=50)
        time.sleep(0.2)
        controller.plant_group('A')
        
        # B组抬起向前
        print("Group B: 抬腿 -> 前摆")
        controller.move_group('B', lift=30, forward=50)
        time.sleep(0.2)
        controller.plant_group('B')
        
        if controller.check_obstacle() < 20:
            print("检测到障碍，切换地形适应模式")
            break

if __name__ == "__main__":
    tripod_gait()`;

    return (
        <div className="flex w-full h-full bg-background-light overflow-hidden relative">
            <Background3D />
            <ParticleCursor />
            <div className="absolute top-4 right-6 z-[55]">
                <SyncStatusBadge status={telemetrySyncStatus} label="IDE 云端" compact />
            </div>

            {/* 首次使用引导弹窗 */}
            <AnimatePresence>
                {showOnboarding && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.8, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
                        >
                            <div className="bg-primary p-8 md:w-1/3 flex flex-col items-center justify-center text-white text-center">
                                <span className="material-symbols-outlined text-8xl mb-4">engineering</span>
                                <h2 className="text-2xl font-bold">欢迎, 小工程师!</h2>
                            </div>
                            <div className="p-8 md:w-2/3 flex flex-col justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-4">准备好开始你的第一个项目了吗？</h3>
                                    <p className="text-gray-600 mb-6 leading-relaxed">
                                        这里不是枯燥的命令行，而是你的创意工厂！我们将分四步完成你的杰作：
                                    </p>
                                    <ul className="space-y-3">
                                        {STAGES.map((s, i) => (
                                            <li key={s.id} className="flex items-center gap-3 text-sm text-gray-700">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-slate-100 ${s.color}`}>
                                                    {i + 1}
                                                </div>
                                                <span className="font-bold">{s.label.split('. ')[1]}</span>
                                                <span className="text-gray-400 text-xs">- {s.subLabel}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <button
                                    onClick={() => setShowOnboarding(false)}
                                    className="mt-8 w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold shadow-lg shadow-primary/30 transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    开始探索 <span className="material-symbols-outlined">arrow_forward</span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 左侧项目流程导航 (文件夹式) */}
            <div className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 shrink-0">
                <div className="p-5 border-b border-slate-100">
                    <h1 className="font-black text-gray-800 tracking-tight flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">folder_open</span>
                        我的项目空间
                    </h1>
                    <p className="text-xs text-gray-400 mt-1 pl-8">项目: 六足机器人 V1</p>
                </div>

                <div className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
                    {STAGES.map((stage, index) => {
                        const isActive = currentStage === stage.id;
                        const isCompleted = STAGES.findIndex(s => s.id === currentStage) > index;

                        return (
                            <div key={stage.id} className="relative">
                                {/* 连接线 */}
                                {index !== STAGES.length - 1 && (
                                    <div className={`absolute left-[26px] top-10 bottom-[-18px] w-0.5 ${isCompleted ? 'bg-primary' : 'bg-slate-100'} z-0`}></div>
                                )}

                                <button
                                    onClick={() => setCurrentStage(stage.id)}
                                    className={`relative z-10 w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-300 border-2
                      ${isActive
                                            ? 'bg-primary/5 border-primary shadow-sm'
                                            : 'bg-transparent border-transparent hover:bg-slate-50'
                                        }`}
                                >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-300
                      ${isActive ? 'bg-primary text-white shadow-md' : isCompleted ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}
                    `}>
                                        {isCompleted ? <span className="material-symbols-outlined text-lg">check</span> : <span className="material-symbols-outlined text-lg">{stage.icon}</span>}
                                    </div>
                                    <div>
                                        <div className={`text-sm font-bold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{stage.label}</div>
                                        <div className="text-[10px] text-gray-400 font-medium">{stage.subLabel}</div>
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 主工作区 */}
            <div className="flex-1 flex flex-col relative h-full min-w-0 z-10">
                {/* 顶部状态栏 */}
                <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-sm">当前阶段:</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold bg-primary/10 text-primary flex items-center gap-1`}>
                            <span className="material-symbols-outlined text-base">
                                {STAGES.find(s => s.id === currentStage)?.icon}
                            </span>
                            {STAGES.find(s => s.id === currentStage)?.subLabel}
                        </span>
                    </div>

                    <div className="flex gap-3">
                        <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-slate-100 rounded-lg flex items-center gap-2 transition-colors">
                            <span className="material-symbols-outlined text-lg">save</span>
                            保存
                        </button>
                        <button
                            onClick={nextStage}
                            className="px-5 py-2 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                        >
                            下一步
                            <span className="material-symbols-outlined text-lg">arrow_forward</span>
                        </button>
                    </div>
                </header>

                {/* 动态内容区域 */}
                <div className="flex-1 overflow-hidden p-6 bg-slate-50/50 relative">
                    <AnimatePresence mode="wait">

                        {/* 01. 头脑风暴 */}
                        {currentStage === 'brainstorm' && (
                            <motion.div
                                key="brainstorm"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex gap-6"
                            >
                                {/* 左侧：灵感案例库 - 双子目录 */}
                                <div className="w-1/3 min-w-[320px] bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
                                    <div className="p-5 border-b border-slate-100 bg-yellow-50/30">
                                        <div className="flex items-center gap-2 mb-4 text-yellow-600">
                                            <span className="material-symbols-outlined filled-icon">lightbulb</span>
                                            <h3 className="font-black text-lg">灵感案例库</h3>
                                        </div>

                                        <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
                                            <button
                                                onClick={() => setBrainstormTab('looks')}
                                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${brainstormTab === 'looks' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-slate-50'}`}
                                            >
                                                TA应该是什么样子?
                                            </button>
                                            <button
                                                onClick={() => setBrainstormTab('features')}
                                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${brainstormTab === 'features' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-slate-50'}`}
                                            >
                                                TA都有什么功能?
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                                        {brainstormTab === 'looks' ? (
                                            <>
                                                {[
                                                    { title: '仿生蜘蛛', desc: '八条腿的稳定结构', img: IMAGES.hexapod },
                                                    { title: '科幻机甲', desc: '重装甲步行坦克', img: "https://images.unsplash.com/photo-1612810806695-30f7a8258391?q=80&w=600&auto=format&fit=crop" },
                                                    { title: '月球探测车', desc: '高适应性全地形车', img: "https://images.unsplash.com/photo-1541562232579-512a21360020?q=80&w=600&auto=format&fit=crop" },
                                                ].map((item, i) => (
                                                    <div key={i} className="group relative rounded-2xl overflow-hidden aspect-[16/10] cursor-pointer shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all border border-slate-200 bg-black">
                                                        <img src={item.img} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt={item.title} />
                                                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-12">
                                                            <div className="text-white font-bold text-base mb-0.5">{item.title}</div>
                                                            <div className="text-xs text-white/70 font-medium">{item.desc}</div>
                                                        </div>
                                                        <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                                                            <span className="material-symbols-outlined text-white text-lg">add</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        ) : (
                                            <div className="space-y-3">
                                                {[
                                                    { title: '三角步态', icon: 'directions_walk', desc: '三足支撑，快速移动。' },
                                                    { title: '地形适应', icon: 'terrain', desc: '根据地面起伏调整足端高度。' },
                                                    { title: '视觉避障', icon: 'visibility', desc: '利用摄像头识别并绕过障碍。' },
                                                    { title: '全向移动', icon: 'open_with', desc: '无需转向即可向任意方向平移。' },
                                                ].map((func, i) => (
                                                    <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 hover:border-yellow-400 hover:shadow-md transition-all cursor-pointer group flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 group-hover:bg-yellow-500 group-hover:text-white transition-colors shrink-0">
                                                            <span className="material-symbols-outlined text-xl">{func.icon}</span>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-gray-800 text-sm mb-1">{func.title}</h4>
                                                            <p className="text-xs text-gray-500 leading-relaxed">{func.desc}</p>
                                                        </div>
                                                        <div className="ml-auto self-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <span className="material-symbols-outlined text-yellow-500">add_circle</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* 右侧：自由画板 */}
                                <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden relative flex flex-col shadow-sm">
                                    <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                                        <h3 className="font-bold text-gray-800 text-lg">我的创意画板</h3>
                                        <div className="flex gap-2">
                                            <button className="p-2 hover:bg-slate-100 rounded-xl text-gray-400 hover:text-primary transition-colors"><span className="material-symbols-outlined">ink_pen</span></button>
                                            <button className="p-2 hover:bg-slate-100 rounded-xl text-gray-400 hover:text-primary transition-colors"><span className="material-symbols-outlined">sticky_note_2</span></button>
                                            <button className="p-2 hover:bg-slate-100 rounded-xl text-gray-400 hover:text-primary transition-colors"><span className="material-symbols-outlined">image</span></button>
                                        </div>
                                    </div>
                                    <div className="flex-1 relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden">
                                        {/* Goal Note - Centered Top */}
                                        <motion.div
                                            drag
                                            dragMomentum={false}
                                            className="absolute top-[10%] left-1/2 -translate-x-1/2 bg-[#FFF9C4] p-6 rounded-xl shadow-lg cursor-move w-72 border border-[#FFF59D] group z-10"
                                        >
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-3 bg-yellow-200/50 rounded-sm"></div>
                                            <p className="font-handwriting font-bold text-gray-800 text-lg leading-snug">目标：做一个可以穿越沙地的六足探测器！</p>
                                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="material-symbols-outlined text-yellow-600 text-sm">edit</span>
                                            </div>
                                        </motion.div>

                                        {/* Reference Card - Centered Below Goal */}
                                        <motion.div
                                            drag
                                            className="absolute top-[40%] left-1/2 -translate-x-1/2 bg-white p-3 pb-4 rounded-xl shadow-md cursor-move w-64 border border-slate-100 group z-20"
                                        >
                                            <div className="relative overflow-hidden rounded-lg bg-slate-100 aspect-video mb-3">
                                                <img src={IMAGES.hexapod} className="w-full h-full object-cover" alt="Ref" />
                                            </div>
                                            <p className="text-sm font-bold text-gray-700 text-center">外观参考：仿生蜘蛛</p>
                                            <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="material-symbols-outlined text-red-500 text-sm">close</span>
                                            </div>
                                        </motion.div>

                                        {/* NEW: Bottom Chat Overlay for Brainstorm */}
                                        <div className="absolute bottom-0 left-0 right-0 z-30 p-6 flex flex-col items-center justify-end pointer-events-none" style={{ maxHeight: '60%' }}>
                                            {/* Chat Messages Area */}
                                            <div className="w-full max-w-2xl flex flex-col gap-3 mb-4 overflow-y-auto px-4 pointer-events-auto scrollbar-hide">
                                                <AnimatePresence>
                                                    {brainstormChats.map((msg, i) => (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            key={i}
                                                            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                                        >
                                                            {/* Avatar */}
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-white ${msg.role === 'ai' ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                                                                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                                                            </div>

                                                            {/* Bubble */}
                                                            <div className="flex flex-col gap-2 max-w-[80%]">
                                                                <div className={`p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm backdrop-blur-md ${msg.role === 'ai'
                                                                    ? 'bg-white/95 text-slate-700 rounded-tl-none border border-slate-200/60'
                                                                    : 'bg-primary/95 text-white rounded-tr-none shadow-md'
                                                                    }`}>
                                                                    {msg.text}
                                                                </div>
                                                                {/* Feature Card if exists */}
                                                                {msg.feature && (
                                                                    <div className="bg-white/95 p-3 rounded-xl flex items-center gap-3 w-fit shadow-md border border-slate-100 cursor-pointer hover:bg-white transition-colors">
                                                                        <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 shrink-0">
                                                                            <span className="material-symbols-outlined">{msg.feature.icon}</span>
                                                                        </div>
                                                                        <div>
                                                                            <div className="font-bold text-slate-800 text-xs">{msg.feature.title}</div>
                                                                            <div className="text-[10px] text-slate-500">{msg.feature.desc}</div>
                                                                        </div>
                                                                        <button className="ml-2 w-7 h-7 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-green-500 hover:border-green-500 transition-all shadow-sm">
                                                                            <span className="material-symbols-outlined text-sm">add</span>
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                                <div ref={brainstormChatEndRef} />
                                            </div>

                                            {/* Input Bar */}
                                            <div className="w-full max-w-2xl pointer-events-auto flex items-end gap-3">
                                                <div className="flex-1 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-2 flex items-center gap-2">
                                                    <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-xl transition-colors">
                                                        <span className="material-symbols-outlined">add_circle</span>
                                                    </button>
                                                    <input
                                                        value={brainstormInput}
                                                        onChange={e => setBrainstormInput(e.target.value)}
                                                        onKeyDown={e => e.key === 'Enter' && handleBrainstormSend()}
                                                        type="text"
                                                        placeholder="输入你的创意..."
                                                        className="flex-1 bg-transparent border-none text-sm text-slate-700 placeholder:text-slate-400 focus:ring-0 px-2 outline-none"
                                                    />
                                                    <button
                                                        onClick={handleBrainstormSend}
                                                        className="p-2 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors shadow-sm flex items-center justify-center"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">send</span>
                                                    </button>
                                                </div>

                                                <button className="w-12 h-12 rounded-full bg-primary text-white shadow-xl shadow-primary/30 flex items-center justify-center hover:scale-105 transition-transform border-4 border-white/50">
                                                    <span className="material-symbols-outlined text-2xl">smart_toy</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* 02. 外观造型 (Updated to Chat Interface) */}
                        {currentStage === 'modeling' && (
                            <motion.div
                                key="modeling"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="h-full flex gap-4"
                            >
                                {/* Left: Design Chat */}
                                <div className="w-1/3 min-w-[320px] bg-white rounded-3xl border border-slate-200 flex flex-col overflow-hidden shadow-sm">
                                    <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-blue-50/50">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                                            <span className="material-symbols-outlined text-lg">design_services</span>
                                        </div>
                                        <h3 className="font-bold text-gray-800">设计助手</h3>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {modelingMessages.map((msg, idx) => (
                                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                                                    <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                                                </div>
                                                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user'
                                                    ? 'bg-blue-500 text-white rounded-tr-none'
                                                    : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'
                                                    }`}>
                                                    {msg.text}
                                                </div>
                                            </div>
                                        ))}
                                        {isGeneratingDesign && (
                                            <div className="flex gap-3">
                                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                                                    <span className="material-symbols-outlined text-sm">smart_toy</span>
                                                </div>
                                                <div className="bg-white text-gray-500 p-3 rounded-2xl rounded-tl-none border border-slate-200 text-xs flex items-center gap-2">
                                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></span>
                                                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></span>
                                                    正在生成六足结构图...
                                                </div>
                                            </div>
                                        )}
                                        <div ref={modelingChatEndRef} />
                                    </div>

                                    <div className="p-4 border-t border-slate-100 bg-white">
                                        <div className="relative">
                                            <input
                                                value={inputMsg}
                                                onChange={(e) => setInputMsg(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') handleSendMessage('modeling');
                                                }}
                                                placeholder="描述材质、颜色或形状..."
                                                className="w-full bg-slate-50 border-none rounded-xl py-3 pl-4 pr-12 text-sm focus:ring-2 focus:ring-blue-100"
                                            />
                                            <button
                                                onClick={() => handleSendMessage('modeling')}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
                                            >
                                                <span className="material-symbols-outlined text-lg">send</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Design Canvas / 3 Views */}
                                <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm relative">
                                    {!designGenerated ? (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                                            <div className="w-24 h-24 rounded-full bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center mb-4">
                                                <span className="material-symbols-outlined text-4xl opacity-50">architecture</span>
                                            </div>
                                            <p className="text-sm font-medium">等待生成设计图...</p>
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex flex-col p-4 gap-4 bg-slate-50">
                                            {/* Main 3D View */}
                                            <div className="flex-[3] bg-white rounded-2xl border border-slate-200 relative overflow-hidden group">
                                                <div className="absolute top-4 left-4 bg-black/5 px-2 py-1 rounded text-[10px] font-bold text-gray-500">透视图 (Perspective)</div>
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    {/* Grid Floor */}
                                                    <div className="absolute inset-0 opacity-20" style={{
                                                        backgroundImage: "linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)",
                                                        backgroundSize: "40px 40px",
                                                        transform: "perspective(800px) rotateX(60deg) translateY(50px) scale(1.5)",
                                                        transformOrigin: 'center bottom',
                                                    }}></div>
                                                    <img src={IMAGES.hexapod} className="h-4/5 object-contain drop-shadow-2xl" alt="Main Design" />
                                                </div>
                                                {/* Overlay UI */}
                                                <div className="absolute bottom-4 right-4 flex gap-2">
                                                    <button className="w-8 h-8 rounded-full bg-white shadow border border-slate-100 flex items-center justify-center hover:bg-slate-50"><span className="material-symbols-outlined text-gray-600 text-sm">3d_rotation</span></button>
                                                    <button className="w-8 h-8 rounded-full bg-white shadow border border-slate-100 flex items-center justify-center hover:bg-slate-50"><span className="material-symbols-outlined text-gray-600 text-sm">zoom_in</span></button>
                                                </div>
                                            </div>

                                            {/* 3-View Grid */}
                                            <div className="flex-1 grid grid-cols-3 gap-4 h-48">
                                                <div className="bg-white rounded-xl border border-slate-200 relative overflow-hidden flex items-center justify-center">
                                                    <div className="absolute top-2 left-2 text-[10px] font-bold text-blue-400">顶视图 (Top)</div>
                                                    <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:10px_10px] opacity-50"></div>
                                                    <img src={IMAGES.hexapod} className="w-24 opacity-80 grayscale contrast-125 rotate-90" alt="Top View" />
                                                </div>
                                                <div className="bg-white rounded-xl border border-slate-200 relative overflow-hidden flex items-center justify-center">
                                                    <div className="absolute top-2 left-2 text-[10px] font-bold text-blue-400">正视图 (Front)</div>
                                                    <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:10px_10px] opacity-50"></div>
                                                    <img src={IMAGES.hexapod} className="w-24 opacity-80 grayscale contrast-125" alt="Front View" />
                                                    {/* Measurements */}
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 h-20 w-px bg-blue-300"></div>
                                                    <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[8px] text-blue-500 font-mono -rotate-90">350mm</div>
                                                </div>
                                                <div className="bg-white rounded-xl border border-slate-200 relative overflow-hidden flex items-center justify-center">
                                                    <div className="absolute top-2 left-2 text-[10px] font-bold text-blue-400">侧视图 (Side)</div>
                                                    <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:10px_10px] opacity-50"></div>
                                                    <img src={IMAGES.hexapod} className="w-24 opacity-80 grayscale contrast-125 scale-x-[-1]" alt="Side View" />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* 03. 工程核心 (Claude-like Python + Chat Interface) */}
                        {currentStage === 'engineering' && (
                            <motion.div
                                key="engineering"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex flex-col lg:flex-row gap-0 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
                            >
                                {/* Left Panel: AI Chat Interface */}
                                <div className="w-full lg:w-[400px] flex flex-col border-r border-slate-200 bg-slate-50">
                                    <div className="p-4 border-b border-slate-200 bg-white flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <span className="material-symbols-outlined text-lg">smart_toy</span>
                                        </div>
                                        <h3 className="font-bold text-gray-800 text-sm">工程 AI 助手</h3>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {chatMessages.map((msg, idx) => (
                                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                                                    <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                                                </div>
                                                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user'
                                                    ? 'bg-primary text-white rounded-tr-none'
                                                    : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'
                                                    }`}>
                                                    {msg.text}
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={engineeringChatEndRef} />
                                    </div>

                                    <div className="p-4 bg-white border-t border-slate-200">
                                        <div className="relative">
                                            <textarea
                                                value={inputMsg}
                                                onChange={(e) => setInputMsg(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendMessage('engineering');
                                                    }
                                                }}
                                                placeholder="描述你想要实现的功能，例如：让机械臂每隔1秒抓取一次..."
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-12 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none h-24"
                                            />
                                            <button
                                                onClick={() => handleSendMessage('engineering')}
                                                className="absolute bottom-3 right-3 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
                                            >
                                                <span className="material-symbols-outlined text-sm">send</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Panel: Code/Artifact Interface */}
                                <div className="flex-1 flex flex-col bg-[#1e1e1e] text-slate-300 relative">
                                    {/* Header/Tabs */}
                                    <div className="h-12 bg-[#2d2d2d] flex items-center px-4 gap-1 border-b border-[#3e3e3e]">
                                        <button
                                            onClick={() => setEngineeringTab('code')}
                                            className={`px-4 py-1.5 rounded-t-lg text-xs font-bold flex items-center gap-2 transition-colors ${engineeringTab === 'code'
                                                ? 'bg-[#1e1e1e] text-blue-400 border-t-2 border-blue-400'
                                                : 'text-slate-500 hover:bg-[#3e3e3e] hover:text-slate-300'
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-sm">code</span>
                                            main.py
                                        </button>
                                        <button
                                            onClick={() => setEngineeringTab('hardware')}
                                            className={`px-4 py-1.5 rounded-t-lg text-xs font-bold flex items-center gap-2 transition-colors ${engineeringTab === 'hardware'
                                                ? 'bg-[#1e1e1e] text-green-400 border-t-2 border-green-400'
                                                : 'text-slate-500 hover:bg-[#3e3e3e] hover:text-slate-300'
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-sm">cable</span>
                                            hardware_config.json
                                        </button>
                                        <div className="ml-auto flex items-center gap-3">
                                            <span className="text-[10px] text-slate-500">Python 3.10</span>
                                            <button className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs font-bold transition-colors">
                                                <span className="material-symbols-outlined text-sm">play_arrow</span>
                                                运行
                                            </button>
                                        </div>
                                    </div>

                                    {/* Content Area */}
                                    <div className="flex-1 overflow-auto p-0 relative font-mono text-sm leading-6">
                                        {engineeringTab === 'code' ? (
                                            <div className="absolute inset-0 p-6">
                                                <div className="flex">
                                                    <div className="flex flex-col text-right pr-4 text-slate-600 select-none">
                                                        {Array.from({ length: 30 }).map((_, i) => (
                                                            <span key={i}>{i + 1}</span>
                                                        ))}
                                                    </div>
                                                    <div className="whitespace-pre text-[#d4d4d4]">
                                                        {/* Simple Syntax Highlighting Mock */}
                                                        {pythonCode.split('\n').map((line, i) => {
                                                            if (line.trim().startsWith('#')) return <div key={i} className="text-[#6a9955]">{line}</div>;
                                                            if (line.trim().startsWith('"""')) return <div key={i} className="text-[#ce9178]">{line}</div>;
                                                            return (
                                                                <div key={i}>
                                                                    {line
                                                                        .split(/(def|import|from|if|while|True|break|return|class)/g)
                                                                        .map((part, j) => {
                                                                            if (['def', 'import', 'from', 'if', 'while', 'True', 'break', 'return', 'class'].includes(part)) {
                                                                                return <span key={j} className="text-[#c586c0]">{part}</span>;
                                                                            }
                                                                            return <span key={j}>{part}</span>;
                                                                        })
                                                                    }
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center bg-[#1e1e1e]">
                                                {/* Simplified Hardware View in Dark Mode */}
                                                <div className="relative w-full h-full p-10 flex items-center justify-center">
                                                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50">
                                                        <path d="M 200 200 C 300 200, 300 300, 400 300" fill="none" stroke="#4ade80" strokeWidth="2" strokeDasharray="5,5" />
                                                        <path d="M 400 300 L 500 250" fill="none" stroke="#4ade80" strokeWidth="2" strokeDasharray="5,5" />
                                                        <path d="M 400 300 L 500 350" fill="none" stroke="#4ade80" strokeWidth="2" strokeDasharray="5,5" />
                                                    </svg>
                                                    <div className="flex flex-col gap-6 items-center">
                                                        <div className="bg-[#0b7a91] p-4 rounded-lg border border-[#4ade80] shadow-[0_0_15px_rgba(74,222,128,0.2)] text-center min-w-[200px]">
                                                            <div className="text-white font-bold mb-1">PCA9685 PWM Driver</div>
                                                            <div className="text-[10px] text-white/70">I2C Addr: 0x40</div>
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-4">
                                                            {[0, 1, 2].map(i => (
                                                                <div key={i} className="bg-slate-700 p-3 rounded-lg border border-slate-600 text-center">
                                                                    <div className="text-white font-bold mb-1">Leg 0 Joint {i}</div>
                                                                    <div className="text-[10px] text-white/70">Pin: {i}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* 04. 模拟运行 */}
                        {currentStage === 'simulation' && (
                            <motion.div
                                key="simulation"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="h-full flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                            >
                                <div className="flex-1 relative bg-slate-100 flex items-center justify-center">
                                    <div className="absolute inset-0 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] [background-position:0_0,10px_10px] [background-size:20px_20px]"></div>

                                    <div className="relative w-[450px] h-[450px] bg-white rounded-full shadow-2xl flex items-center justify-center border-8 border-white">
                                        {/* Running Animation */}
                                        <motion.img
                                            src={IMAGES.hexapod}
                                            animate={{ rotate: rotation }}
                                            transition={{ type: "spring", stiffness: 60 }}
                                            className="w-80 object-contain relative z-10"
                                            alt="Robot Sim"
                                        />
                                        {isRunning && (
                                            <div className="absolute inset-0 rounded-full border-[8px] border-primary border-t-transparent animate-spin"></div>
                                        )}
                                    </div>

                                    {/* Debug Console Overlay */}
                                    <div className="absolute bottom-6 left-6 right-6 bg-black/80 backdrop-blur-md rounded-2xl p-6 font-mono text-sm text-green-400 h-40 overflow-y-auto shadow-2xl border border-white/10">
                                        <div className="opacity-50 mb-1">System Initialized... [OK]</div>
                                        <div className="opacity-50 mb-1">Connecting to Virtual Environment... [OK]</div>
                                        <div className="text-white mb-2">&gt; 准备就绪</div>
                                        {isRunning && (
                                            <>
                                                <div className="text-yellow-400">&gt; IK Solver: Converged (0.02ms)</div>
                                                <div>&gt; Gait Engine: Tripod Mode Active</div>
                                                <div className="text-cyan-400">&gt; IMU: Pitch=0.1, Roll=-0.2</div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="h-24 bg-white border-t border-slate-200 flex items-center justify-center gap-6 px-6 z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                                    <button
                                        onClick={handleRun}
                                        disabled={isRunning}
                                        className={`h-14 px-10 rounded-full font-black text-lg flex items-center gap-3 shadow-lg transition-all 
                                ${isRunning
                                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                : 'bg-green-500 text-white hover:bg-green-600 hover:scale-105 hover:shadow-green-500/40 active:scale-95'
                                            }`}
                                    >
                                        <span className="material-symbols-outlined text-3xl">
                                            {isRunning ? 'hourglass_empty' : 'play_arrow'}
                                        </span>
                                        {isRunning ? '运行中...' : '开始模拟'}
                                    </button>
                                    <button className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors">
                                        <span className="material-symbols-outlined text-2xl">stop</span>
                                    </button>
                                    <button className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-primary hover:border-primary/30 transition-colors">
                                        <span className="material-symbols-outlined text-2xl">restart_alt</span>
                                    </button>
                                </div>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </div>

                {/* Global Bottom-Right AI Chat Widget (Hidden in Engineering AND Modeling Stage) */}
                {currentStage !== 'engineering' && currentStage !== 'modeling' && currentStage !== 'brainstorm' && (
                    <div className="absolute bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
                        <AnimatePresence>
                            {isChatOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                    className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 mb-4 overflow-hidden pointer-events-auto flex flex-col"
                                    style={{ height: '400px' }}
                                >
                                    {/* Chat Header */}
                                    <div className="bg-primary p-4 flex items-center gap-3 shadow-md">
                                        <div className="relative">
                                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-primary font-bold shadow-sm">
                                                <span className="material-symbols-outlined">smart_toy</span>
                                            </div>
                                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-primary rounded-full"></div>
                                        </div>
                                        <div className="text-white">
                                            <h4 className="font-bold text-sm">AI 导师</h4>
                                            <p className="text-[10px] opacity-80">当前阶段: {STAGES.find(s => s.id === currentStage)?.label.split(' ')[1]}</p>
                                        </div>
                                        <button onClick={() => setIsChatOpen(false)} className="ml-auto text-white/80 hover:text-white">
                                            <span className="material-symbols-outlined">close</span>
                                        </button>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 bg-slate-50 p-4 overflow-y-auto space-y-3">
                                        {chatMessages.map((msg, idx) => (
                                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                                                    <span className="material-symbols-outlined text-xs">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                                                </div>
                                                <div className={`max-w-[85%] p-3 rounded-xl text-xs font-medium leading-relaxed ${msg.role === 'user'
                                                    ? 'bg-primary text-white rounded-tr-none shadow-sm'
                                                    : 'bg-white text-gray-700 rounded-tl-none shadow-sm border border-slate-200'
                                                    }`}>
                                                    {msg.text}
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={chatEndRef} />
                                    </div>

                                    {/* Input */}
                                    <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                                        <input
                                            value={inputMsg}
                                            onChange={(e) => setInputMsg(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage('global')}
                                            placeholder="输入你的问题..."
                                            className="flex-1 bg-slate-100 border-none rounded-xl px-3 text-xs focus:ring-1 focus:ring-primary"
                                        />
                                        <button onClick={() => handleSendMessage('global')} className="bg-primary text-white p-2 rounded-xl hover:bg-primary-dark transition-colors flex items-center justify-center">
                                            <span className="material-symbols-outlined text-sm">send</span>
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Floating Action Button */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsChatOpen(!isChatOpen)}
                            className="bg-primary hover:bg-primary-dark text-white w-14 h-14 rounded-full shadow-lg shadow-primary/30 flex items-center justify-center pointer-events-auto border-4 border-white transition-colors"
                        >
                            <span className="material-symbols-outlined text-3xl">smart_toy</span>
                        </motion.button>
                    </div>
                )}
            </div>
        </div>
    );
};
