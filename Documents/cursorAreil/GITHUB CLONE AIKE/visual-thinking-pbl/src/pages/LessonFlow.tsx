import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { useLocation, useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Button } from '@/src/components/ui-elements';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { 
  ChevronLeft, ChevronRight, Home, Play, RotateCcw, Save, Lightbulb, 
  Edit, Eraser, Undo, Send, Brush, Clock, Accessibility, UserCircle, 
  BookOpen, Maximize2, GitBranch, CloudUpload, Plus, Minus, Undo2, Redo2,
  Sparkles, CheckCircle, ArrowDown, MousePointer2, Palette, Zap,
  Cloud, Star, Heart, Camera
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { readLearningProgress, writeLearningProgress } from '@/src/lib/learningProgress';
import ScribbleWarmupPad from '@/src/components/ScribbleWarmupPad';

const RoomDesigner = lazy(() => import('@/src/components/RoomDesigner'));
const PortfolioAlbum = lazy(() => import('@/src/components/PortfolioAlbum'));

const lessons = [
  {
    id: "1",
    title: "它？是怎么活的？",
    subtitle: "唤醒你的可视化本能",
    duration: "45 分钟",
    objective: "探索混乱线条如何变身火柴人，掌握点线面基本功。",
    heroImage: "/lesson-1/把它变活背景花纹图.jpg",
    introHook: {
      eyebrow: "课堂热身",
      title: "先看一个有趣的小动画，再开始拆解火柴人的画法",
      description: "先用一个轻松的火柴人动画把大家带进状态。看完后，不急着画，先观察角色是怎么“活起来”的，再回答几个小问题。",
      videoTitle: "火柴人动画观察",
      videoUrl: "https://www.bilibili.com/video/BV1Rh411n7Mt/",
      embedUrl: "https://player.bilibili.com/player.html?bvid=BV1Rh411n7Mt&page=1&high_quality=1&danmaku=0",
      questions: [
        "你最喜欢视频里哪个动作？是走路、跳一跳，还是做鬼脸？",
        "你觉得火柴人这样简单的身体和四肢可以表达出这个故事吗？他的动作是像我们日常一样，还是很夸张？"
      ],
      warmupExamples: [
        {
          id: "messy-lines",
          src: "/lesson-1/lesson-1-warmup-example-2.png",
          title: "先看乱线",
          tip: "先看看这些乱七八糟的线条，想一想它们像不像某个小生命。"
        },
        {
          id: "alive-lines",
          src: "/lesson-1/lesson-1-warmup-example-3.png",
          title: "再看变身",
          tip: "给乱线加上眼睛、嘴巴、手脚以后，它们就会慢慢变成有表情、有动作的小角色。"
        },
      ]
    },
    sections: [
      {
        id: "dot-line",
        title: "点与线的呼吸",
        content: "一切视觉表达都始于一个点。当点开始移动，它就变成了线。学习如何通过控制线条的粗细、虚实和张力，赋予冰冷的几何形状以生命感。这是可视化思维的第一步。",
        focus: "从“看见线条”切换到“感受线条”。",
        keywords: ["点", "线", "呼吸"],
        microTask: "试着看红色的主角，模仿她的呼吸节奏画线条。",
        image: "/lesson-1/配合点线面动图效果的配置方案.png",
        gifs: [
          "/lesson-1/点线面动图效果1.jpg.gif",
          "/lesson-1/点线面动图效果。2.jpg.gif",
          "/lesson-1/未命名作品 20.png"
        ],
        accent: "FOUNDATION",
        color: "bg-primary-container"
      },
      {
        id: "geometry",
        title: "万物皆几何",
        content: "观察你周围的世界，你会发现它们都可以被拆解为圆、方、三角。掌握这些基础形状的组合，你就能画出任何你想要表达的物体。这是通往复杂表达的捷径。",
        focus: "学会先拆解，再表达。",
        prompt: "看到一个复杂物体时，先别急着画细节，先把它拆成 3 个基础形状。",
        keywords: ["圆", "方", "三角"],
        microTask: "拿身边一个物品，先用几何块概括，再慢慢加回细节。",
        image: "https://picsum.photos/seed/geometry-art/1200/800",
        accent: "STRUCTURE",
        color: "bg-secondary-container"
      },
      {
        id: "emotion",
        title: "线条的情绪",
        content: "直线代表理性和稳定，曲线代表柔和与流动，锯齿线代表冲突与能量。学习如何通过线条的形态直接传达情感，让你的画作在开口之前就开始说话。",
        focus: "让线条先说话，再让图像补充。",
        prompt: "同一个主题，换一种线条气质，情绪会不会完全变掉？",
        keywords: ["直线", "曲线", "锯齿"],
        microTask: "用同一个火柴人动作，分别画出平静版、愤怒版、兴奋版。",
        image: "https://picsum.photos/seed/emotion-line/1200/800",
        accent: "EXPRESSION",
        color: "bg-tertiary-container"
      },
      {
        id: "rhythm",
        title: "视觉的节奏感",
        content: "重复与变化创造节奏。学习如何通过元素的排列，引导观众的视线在画面中跳跃。好的画面就像一首优美的乐曲，有起伏，有高潮。",
        focus: "让眼睛在画面里有方向地移动。",
        prompt: "哪里在重复？哪里突然变化？这两个地方决定了画面的节奏。",
        keywords: ["重复", "变化", "节奏"],
        microTask: "用一组短线从密到疏排列，画出“雨越来越小”的感觉。",
        image: "https://picsum.photos/seed/visual-rhythm/1200/800",
        accent: "RHYTHM",
        color: "bg-primary-container"
      },
      {
        id: "balance",
        title: "平衡的艺术",
        content: "对称与非对称的平衡。学习如何通过重心的分布，让你的视觉作品看起来稳固而和谐。平衡不代表死板，而是动态的统一。",
        focus: "判断画面有没有“站稳”。",
        prompt: "把画想成在桌上站立的物体: 哪一边太重，哪一边需要支撑？",
        keywords: ["重心", "对称", "稳定"],
        microTask: "先画一个明显失衡的组合，再只改 2 处让它重新稳住。",
        image: "https://picsum.photos/seed/visual-balance/1200/800",
        accent: "BALANCE",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "盲画练习", time: "5 分钟", desc: "闭上眼睛，用一支笔在纸上随意涂鸦，然后睁开眼，看看你能从中发现什么生命体。" },
      { number: "02", title: "几何体大变身", time: "10 分钟", desc: "用3个圆形、2个方形和1个三角形组合出一个你从未见过的外星生物。" },
      { number: "03", title: "情绪线条挑战", time: "5 分钟", desc: "分别用线条表现出“愤怒”、“平静”和“狂喜”三种截然不同的情绪。" },
      { number: "04", title: "节奏感排列", time: "10 分钟", desc: "用简单的短线条在画布上创造出一种“雨滴落下”的视觉节奏感。" },
      { number: "05", title: "重力平衡感", time: "5 分钟", desc: "画出三个堆叠在一起的形状，让它们看起来既危险又奇迹般地平衡。" },
      { number: "06", title: "线条的延伸", time: "10 分钟", desc: "从画布中心出发，用一条不间断的线填满整个空间，表现出能量的扩散。" }
    ]
  },
  {
    id: "2",
    title: "人物设定",
    subtitle: "用最简单的线条讲最复杂的故事",
    duration: "60 分钟",
    objective: "重新观察自己，建立自我品牌，理解“人物设定”。",
    sections: [
      {
        id: "proportion",
        title: "黄金比例的奥秘",
        content: "火柴人不是随便画的几根棍子。学习如何通过头身比来表现不同年龄、性格和状态的角色。正确的比例是让火柴人“活”过来的关键。",
        image: "https://picsum.photos/seed/proportion/1200/800",
        accent: "ANATOMY",
        color: "bg-primary-container"
      },
      {
        id: "action",
        title: "动作的张力",
        content: "奔跑、跳跃、思考、沮丧。学习如何通过脊柱的弧度和四肢的角度，精准捕捉人类的动态。让你的火柴人不再僵硬，而是充满动感。",
        image: "https://picsum.photos/seed/action-art/1200/800",
        accent: "MOTION",
        color: "bg-secondary-container"
      },
      {
        id: "face",
        title: "表情的极简主义",
        content: "两点一线就能表达喜怒哀乐。学习如何用最少的笔触，勾勒出最生动的神情。眼神的方向和嘴角的弧度，隐藏着无尽的故事。",
        image: "https://picsum.photos/seed/facial-expression/1200/800",
        accent: "EMOTION",
        color: "bg-tertiary-container"
      }
    ],
    activities: [
      { number: "01", title: "比例挑战", time: "5 分钟", desc: "分别画出一个3头身（Q版）和7头身（写实）的火柴人角色。" },
      { number: "02", title: "动态捕捉", time: "10 分钟", desc: "观察周围的人，用最快的速度画出他们当前的姿势，每个动作不超过10秒。" },
      { number: "03", title: "表情九宫格", time: "10 分钟", desc: "在九个圆圈里，分别画出惊讶、悲伤、狡黠等九种不同的表情。" }
    ]
  },
  {
    id: "3",
    title: "你的名字",
    subtitle: "视觉导演的入门课",
    duration: "60 分钟",
    objective: "利用网格本画出各种形状，为他人画像并建立连接。",
    sections: [
      {
        id: "motion",
        title: "捕捉瞬间的动态",
        content: "动作的张力来自于关键帧。学习如何通过关节的弯曲和线条的延伸，表现出奔跑、跳跃和摔倒。动态线条（Speed Lines）是表现速度的秘密武器。",
        image: "https://picsum.photos/seed/motion-capture/1200/800",
        accent: "ACTION",
        color: "bg-primary-container"
      },
      {
        id: "storyboard",
        title: "分镜头的魔力",
        content: "电影感来自于视角的切换。从远景到特写，学习如何安排画面顺序来引导观众的注意力。每一格都是一个精心设计的瞬间。",
        image: "https://picsum.photos/seed/storyboard-art/1200/800",
        accent: "CINEMA",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "连环动作练习", time: "10 分钟", desc: "画出一个火柴人从站立到跳起再到落地的5个连续动作。" },
      { number: "02", title: "电影感分镜", time: "20 分钟", desc: "为一个简单的场景（如：猫抓老鼠）画出4格分镜头，尝试不同的视角。" }
    ]
  },
  {
    id: "4",
    title: "火柴人解析",
    subtitle: "小小火柴人的史诗冒险",
    objective: "分解画法，观察奥运图标，动手摆放木头人。",
    sections: [
      {
        id: "hero",
        title: "平凡世界的召唤",
        content: "每个伟大的故事都始于一个平凡的开始。定义你的英雄，以及那个改变一切的瞬间。英雄不一定要强大，但一定要有跨出舒适区的勇气。",
        image: "https://picsum.photos/seed/hero-call/1200/800",
        accent: "CALL",
        color: "bg-primary-container"
      },
      {
        id: "trials",
        title: "磨难与成长",
        content: "没有困难就没有成长。通过视觉冲突表现英雄面临的挑战，以及他们是如何克服的。每一次失败都是通往成功的阶梯。",
        image: "https://picsum.photos/seed/hero-trials/1200/800",
        accent: "GROWTH",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "英雄设定集", time: "10 分钟", desc: "设计你的主角和反派，赋予他们截然不同的视觉特征。" },
      { number: "02", title: "六格史诗", time: "30 分钟", desc: "用六格漫画完整讲述一个“英雄之旅”故事。" }
    ]
  },
  {
    id: "5",
    title: "视觉笔记",
    subtitle: "看·观察·想象·展示",
    duration: "90 分钟",
    objective: "看-观察-想象-展示，记录自己的一天。",
    sections: [
      {
        id: "space",
        title: "空间中的线条",
        content: "当线条离开纸面，它就变成了结构。学习如何从不同角度观察和表现物体的体积感。三维思维能让你的创意更具立体感。",
        image: "https://picsum.photos/seed/3d-space/1200/800",
        accent: "SPACE",
        color: "bg-primary-container"
      },
      {
        id: "perspective",
        title: "透视的魔力",
        content: "学习如何用线条创造深度。从一点透视到两点透视，掌握让平面物体“立”起来的秘诀。透视是通往三维世界的入场券。",
        image: "https://picsum.photos/seed/perspective/1200/800",
        accent: "DEPTH",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "透视盒子练习", time: "10 分钟", desc: "在不同高度画出三个透视盒子，练习一点透视的基本原理。" },
      { number: "02", title: "记录一天", time: "15 分钟", desc: "用视觉笔记的方式，画出你今天最难忘的一件事。" }
    ]
  },
  {
    id: "6",
    title: "制作迷你折页书",
    subtitle: "让思维跃然纸上",
    duration: "60 分钟",
    objective: "用视觉笔记将思维可视化",
    sections: [
      {
        id: "zine",
        title: "折页书的结构",
        content: "一张纸，几道折痕，就能变成一本精致的迷你书。学习折页书（Zine）的基本结构，用视觉笔记的方式将你的一天、一个故事或一个想法记录下来。",
        image: "https://picsum.photos/seed/zine-art/1200/800",
        accent: "CREATE",
        color: "bg-primary-container"
      },
      {
        id: "visual-note",
        title: "视觉笔记布局",
        content: "文字与图像如何共舞？学习视觉笔记的基础布局原则，让你的折页书每一页都是一幅精心设计的作品。",
        image: "https://picsum.photos/seed/visual-notes/1200/800",
        accent: "LAYOUT",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "折页书制作", time: "30 分钟", desc: "用一张A4纸完成折叠，制作你的第一本迷你书。" },
      { number: "02", title: "内容填充", time: "20 分钟", desc: "用画和文字填充你的折页书，主题自定。" }
    ]
  },
  {
    id: "7",
    title: "从二维到三维（上）",
    subtitle: "用平面绘画来表现空间",
    duration: "60 分钟",
    objective: "潜长透视学用平面绘画来表现空间人物游戏场景。",
    sections: [
      {
        id: "perspective-basics",
        title: "透视学基础",
        content: "一点透视、两点透视、三点透视——透视学是将三维世界投影到二维纸面的魔法。掌握消失点和视平线，就能让你的画面立体起来。",
        image: "https://picsum.photos/seed/perspective-basic/1200/800",
        accent: "DEPTH",
        color: "bg-primary-container"
      },
      {
        id: "scene-drawing",
        title: "游戏场景绘制",
        content: "把透视原理运用到实际场景中。从一个简单的走廊，到复杂的游戏关卡，学习如何用线条构建一个有深度的游戏世界。",
        image: "https://picsum.photos/seed/game-scene/1200/800",
        accent: "SCENE",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "一点透视练习", time: "15 分钟", desc: "画一条走廊或隧道，运用一点透视原理。" },
      { number: "02", title: "游戏场景设计", time: "30 分钟", desc: "设计一个游戏关卡的场景俯视图。" }
    ]
  },
  {
    id: "8",
    title: "从二维到三维（中）",
    subtitle: "设计我的理想房间",
    duration: "90 分钟",
    objective: "设计自己的理想房间，良好的照明、舒适的学习空间和休息区。",
    sections: [
      {
        id: "interior",
        title: "室内空间设计",
        content: "一个好的房间不只是好看，更要住得舒适。学习空间规划的基本原则，考虑采光、动线与功能区划分，设计出你的理想学习与休息空间。",
        image: "https://picsum.photos/seed/interior-design/1200/800",
        accent: "SPACE",
        color: "bg-primary-container"
      },
      {
        id: "lighting",
        title: "光线与氛围",
        content: "光线是空间的灵魂。自然光与人工光如何配合？学习如何在画面中表现不同的照明效果，让你的房间设计充满温度与氛围。",
        image: "https://picsum.photos/seed/room-lighting/1200/800",
        accent: "LIGHT",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "房间平面图", time: "20 分钟", desc: "画出你理想房间的平面布局图，标注各功能区。" },
      { number: "02", title: "透视效果图", time: "40 分钟", desc: "用两点透视画出房间的立体效果图。" }
    ]
  },
  {
    id: "9",
    title: "从二维到三维（下）",
    subtitle: "为空间注入灵魂",
    duration: "90 分钟",
    objective: "为空间注入灵魂，将人物设定的角色置入到你的空间中",
    sections: [
      {
        id: "character-in-space",
        title: "角色与空间的融合",
        content: "当你的角色走进你的空间，故事就发生了。学习如何将人物设定与空间设计结合，让角色的性格通过空间的陈设和氛围体现出来。",
        image: "https://picsum.photos/seed/character-space/1200/800",
        accent: "STORY",
        color: "bg-primary-container"
      },
      {
        id: "atmosphere",
        title: "环境叙事",
        content: "一个房间可以讲述它主人的故事。通过道具的摆放、颜色的选择和光线的设计，让你的空间成为角色最好的名片。",
        image: "https://picsum.photos/seed/environment-story/1200/800",
        accent: "NARRATIVE",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "角色置入练习", time: "20 分钟", desc: "将你之前设计的角色放入房间场景中，调整比例使其协调。" },
      { number: "02", title: "终稿绘制", time: "45 分钟", desc: "完成角色在空间中的完整场景画。" }
    ]
  },
  {
    id: "10",
    title: "故事版基础",
    subtitle: "如何讲好一个故事",
    duration: "60 分钟",
    objective: "如何讲好一个故事，创作分镜头。",
    sections: [
      {
        id: "storyboard",
        title: "故事版的结构",
        content: "故事版（Storyboard）是电影和动画的蓝图。学习如何用简单的格子表现故事的流向，安排镜头的切换，让观众跟随你的视觉节奏进入故事。",
        image: "https://picsum.photos/seed/storyboard/1200/800",
        accent: "STORY",
        color: "bg-primary-container"
      },
      {
        id: "shot-types",
        title: "镜头语言",
        content: "远景交代环境，中景展示行动，特写传达情感。掌握不同镜头类型的功能，让你的故事版更像专业导演的作品。",
        image: "https://picsum.photos/seed/shot-types/1200/800",
        accent: "CINEMA",
        color: "bg-secondary-container"
      }
    ],
    activities: [
      { number: "01", title: "简单故事版", time: "20 分钟", desc: "用6格画出一个简单故事，注意镜头的变化。" },
      { number: "02", title: "对话场景", time: "20 分钟", desc: "创作一段两个角色对话的分镜头。" }
    ]
  },
  {
    id: "11",
    title: "英雄之旅故事版",
    subtitle: "莎士比亚三幕式",
    duration: "90 分钟",
    objective: "莎士比亚三幕式，曲折的故事更动人。",
    sections: [
      {
        id: "three-acts",
        title: "三幕剧结构",
        content: "所有伟大的故事都遵循“建立-对抗-解决”的三幕结构。莎士比亚的戏剧、现代电影，无一例外。学习这个经典框架，让你的故事有起承转合。",
        image: "https://picsum.photos/seed/three-acts/1200/800",
        accent: "DRAMA",
        color: "bg-primary-container"
      },
      {
        id: "hero-journey",
        title: "英雄之旅",
        content: "从平凡世界出发，历经考验，最终带着宝藏归来——这是所有英雄故事的底层结构。将英雄之旅的12个阶段融入你的故事版创作中。",
        image: "https://picsum.photos/seed/hero-journey/1200/800",
        accent: "HERO",
        color: "bg-secondary-container"
      },
      {
        id: "twist",
        title: "转折与高潮",
        content: "曲折的故事更动人。学习如何设计出乎意料的剧情转折，让观众在高潮时刻情绪爆发。好的故事总是在让人以为结束的时候，才真正开始。",
        image: "https://picsum.photos/seed/story-twist/1200/800",
        accent: "CLIMAX",
        color: "bg-tertiary-container"
      }
    ],
    activities: [
      { number: "01", title: "英雄之旅地图", time: "15 分钟", desc: "画出你故事英雄的旅程地图，标出关键转折点。" },
      { number: "02", title: "完整故事版", time: "50 分钟", desc: "创作一个12格完整故事版，体现三幕式结构。" }
    ]
  },
  {
    id: "12",
    title: "作品集制作",
    subtitle: "展示你的成长经历",
    duration: "120 分钟",
    objective: "制作一本精美的画册，展示你的成长经历。",
    sections: [
      {
        id: "curation",
        title: "策展你的作品",
        content: "如何向他人介绍你的创作？学习如何挑选、排列和解说你的视觉作品。策展本身就是一种二次创作，能赋予作品新的意义。",
        image: "https://picsum.photos/seed/curation/1200/800",
        accent: "EXHIBIT",
        color: "bg-primary-container"
      },
      {
        id: "portfolio-design",
        title: "画册排版设计",
        content: "一本好的作品集不只是作品的堆砌，而是一个精心设计的故事。学习如何用排版、色彩和留白，让你的成长历程在画册中熠熠生辉。",
        image: "https://picsum.photos/seed/portfolio-design/1200/800",
        accent: "DESIGN",
        color: "bg-secondary-container"
      },
      {
        id: "reflection",
        title: "自我成长的反思",
        content: "回顾这段旅程，你最大的收获是什么？通过视觉笔记记录你的成长历程，这将是你最宝贵的财富。",
        image: "https://picsum.photos/seed/self-reflection/1200/800",
        accent: "GROWTH",
        color: "bg-tertiary-container"
      }
    ],
    activities: [
      { number: "01", title: "精选作品", time: "20 分钟", desc: "从12节课的练习中挑选出你最满意的6件作品。" },
      { number: "02", title: "撰写说明", time: "15 分钟", desc: "为每件作品写一段简短的创作感悟。" },
      { number: "03", title: "画册设计", time: "50 分钟", desc: "将精选作品排版成一本完整的个人画册。" },
      { number: "04", title: "毕业火柴人", time: "15 分钟", desc: "画一个代表你这段旅程心情的火柴人，作为画册的封底。" }
    ]
  }
];
export default function LessonFlow() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeActivity, setActiveActivity] = useState(0);
  const [restoredLessonId, setRestoredLessonId] = useState<string | null>(null);
  const [isIntroVideoPlaying, setIsIntroVideoPlaying] = useState(false);
  const [introAnswers, setIntroAnswers] = useState<Record<number, string>>({});
  const [submittedIntroAnswers, setSubmittedIntroAnswers] = useState<Record<number, boolean>>({});
  const containerRef = useRef(null);
  const practiceSectionRef = useRef<HTMLElement | null>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });
  
  const lesson = lessons.find(l => l.id === id) || lessons[0];
  const lessonIndex = lessons.findIndex(l => l.id === id);
  const nextLesson = lessons[lessonIndex + 1];
  const resumeRequested = new URLSearchParams(location.search).get('resume') === '1';

  useEffect(() => {
    const savedProgress = readLearningProgress();
    if (savedProgress.lessonId === lesson.id) {
      setActiveActivity(Math.min(savedProgress.activityIndex, lesson.activities.length - 1));
    } else {
      setActiveActivity(0);
    }

    setRestoredLessonId(lesson.id);
  }, [lesson.id, lesson.activities.length]);

  useEffect(() => {
    if (restoredLessonId !== lesson.id) return;

    writeLearningProgress({
      lessonId: lesson.id,
      activityIndex: activeActivity,
    });
  }, [lesson.id, activeActivity, restoredLessonId]);

  useEffect(() => {
    if (!resumeRequested) return;

    const frameId = window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        practiceSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 150);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [lesson.id, resumeRequested]);

  useEffect(() => {
    setIsIntroVideoPlaying(false);
    setIntroAnswers({});
    setSubmittedIntroAnswers({});
  }, [lesson.id]);

  const handleIntroAnswerChange = (index: number, value: string) => {
    setIntroAnswers((current) => ({
      ...current,
      [index]: value,
    }));

    if (submittedIntroAnswers[index]) {
      setSubmittedIntroAnswers((current) => ({
        ...current,
        [index]: false,
      }));
    }
  };

  const handleIntroAnswerSubmit = (index: number) => {
    const trimmedAnswer = introAnswers[index]?.trim();
    if (!trimmedAnswer) return;

    setSubmittedIntroAnswers((current) => ({
      ...current,
      [index]: true,
    }));
  };

  const handleNext = () => {
    if (lessonIndex < lessons.length - 1) {
      navigate(`/lesson/${lessons[lessonIndex + 1].id}`);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    if (lessonIndex > 0) {
      navigate(`/lesson/${lessons[lessonIndex - 1].id}`);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-surface selection:bg-primary/30">
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-2 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Hero Section */}
      <section className="min-h-[85vh] pt-14 pb-8 px-6 relative overflow-hidden bg-surface md:pt-[4.5rem] flex flex-col justify-center">
        {lesson.id === "1" && (
          <div className="absolute inset-0 z-0">
            <img 
              src="/lesson-1/把它变活背景花纹图.jpg" 
              className="w-full h-full object-cover opacity-15" 
              alt="背景花纹"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-surface/20 via-transparent to-surface"></div>
          </div>
        )}
        {/* Playful Floating Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-[10%] text-primary/20"
          >
            <Brush className="w-24 h-24" />
          </motion.div>
          <motion.div 
            animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-40 right-[15%] text-secondary/20"
          >
            <Edit className="w-20 h-20" />
          </motion.div>
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-40 right-[10%] text-tertiary/20"
          >
            <Sparkles className="w-16 h-16" />
          </motion.div>
          <motion.div 
            animate={{ x: [0, 15, 0], y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 left-[15%] text-primary/10"
          >
            <Palette className="w-28 h-28" />
          </motion.div>
          <motion.div 
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-on-surface/[0.02]"
          >
            <Zap className="w-[40rem] h-[40rem]" />
          </motion.div>
        </div>

        <div className="max-w-5xl mx-auto text-center space-y-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "backOut" }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-primary/10 text-primary border-2 border-primary/20 animate-wiggle">
              <span className="text-sm font-black tracking-widest uppercase">Lesson 0{lesson.id}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
              <span className="text-sm font-bold opacity-80">{lesson.duration}</span>
            </div>
            
            <h1 className="text-7xl md:text-8xl font-black font-headline tracking-tighter leading-[0.9] text-on-surface">
              <span className="marker-highlight inline-block pb-4">{lesson.title}</span>
            </h1>
            
            <p className="lesson-note-text text-on-surface-variant max-w-3xl mx-auto opacity-80 whitespace-pre-line">
              {lesson.objective}
            </p>

            {/* Note: Do not add back the opaque heroImage rendering block here. The background pattern is sufficient and we don't want a blocking image. */}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-px h-12 bg-gradient-to-b from-primary/50 to-transparent"></div>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <ArrowDown className="w-8 h-8 text-primary" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {lesson.introHook && (
        <section className="px-6 py-20 bg-surface relative overflow-hidden">
          <div className="max-w-6xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="bg-white border-4 border-on-surface rounded-[3rem] shadow-[14px_14px_0px_0px_rgba(31,41,55,1)] overflow-hidden"
            >
              <div className="grid lg:grid-cols-[1.2fr_0.8fr] lg:grid-rows-[auto_auto]">
                <div className="p-6 md:p-8 border-b-4 lg:border-b-0 lg:border-r-4 border-on-surface bg-surface-container-lowest">
                  <div className="rounded-[2rem] overflow-hidden border-4 border-on-surface shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)] bg-on-surface">
                    <div className="aspect-video bg-[radial-gradient(circle_at_top,_#fff7c2,_#ffd93d_45%,_#1f2937_46%,_#111827_100%)] relative overflow-hidden">
                      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(to_bottom,transparent_0%,transparent_92%,rgba(255,255,255,0.15)_92%,rgba(255,255,255,0.15)_100%)] bg-[length:100%_44px]" />
                      {isIntroVideoPlaying ? (
                        <iframe
                          title={lesson.introHook.videoTitle}
                          src={lesson.introHook.embedUrl}
                          className="w-full h-full relative z-10"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
                          <div className="max-w-md text-center space-y-5">
                            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/90 border-2 border-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,0.15)]">
                              <Play className="w-4 h-4 text-primary fill-primary" />
                              <span className="text-xs font-black uppercase tracking-[0.3em] text-on-surface">
                                准备观看
                              </span>
                            </div>
                            <h3 className="text-3xl font-black font-headline text-white">
                              火柴人动画观察
                            </h3>
                            <button
                              type="button"
                              onClick={() => setIsIntroVideoPlaying(true)}
                              className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-primary text-white border-4 border-white shadow-[8px_8px_0px_0px_rgba(31,41,55,0.2)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(31,41,55,0.2)] transition-all font-black text-lg"
                            >
                              <span>点击开始观看</span>
                              <Play className="w-5 h-5 fill-white" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-8 md:p-10 bg-primary-container/20 flex items-center">
                  <div className="space-y-5">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white border-2 border-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,0.15)]">
                      <Play className="w-4 h-4 text-primary fill-primary" />
                      <span className="text-xs font-black uppercase tracking-[0.3em] text-on-surface">
                        {lesson.introHook.eyebrow}
                      </span>
                    </div>
                    <h2 className="lesson-hannotate-text text-3xl md:text-[2.7rem] leading-[1.5] text-on-surface">
                      {lesson.introHook.title}
                    </h2>
                  </div>
                </div>

                <div className="lg:col-span-2 border-t-4 border-on-surface bg-white p-6 md:p-8">
                  <div className="grid gap-4 md:grid-cols-2">
                    {lesson.introHook.questions.map((question: string, index: number) => (
                      <div
                        key={question}
                        className="bg-surface-container-lowest border-4 border-on-surface rounded-[1.75rem] p-5 shadow-[6px_6px_0px_0px_rgba(31,41,55,0.12)] min-h-[280px] flex flex-col"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 shrink-0 rounded-full bg-primary text-white border-2 border-on-surface flex items-center justify-center font-black text-lg shadow-[2px_2px_0px_0px_rgba(31,41,55,0.15)]">
                            {index + 1}
                          </div>
                          <p className="text-lg font-sketchy text-on-surface leading-relaxed">
                            {question}
                          </p>
                        </div>

                        <div className="mt-5 flex-1 flex flex-col gap-4">
                          <textarea
                            value={introAnswers[index] ?? ''}
                            onChange={(event) => handleIntroAnswerChange(index, event.target.value)}
                            placeholder="把你的想法写在这里"
                            className="w-full flex-1 min-h-[108px] resize-none rounded-[1.35rem] border-[3px] border-on-surface bg-white px-4 py-3 text-base text-on-surface placeholder:text-on-surface/40 focus:outline-none focus:ring-4 focus:ring-primary/20"
                          />

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-bold text-on-surface/60">
                              {submittedIntroAnswers[index] ? '已提交，真不错。' : '写好以后点提交'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleIntroAnswerSubmit(index)}
                              disabled={!introAnswers[index]?.trim()}
                              className="inline-flex items-center gap-2 rounded-2xl border-[3px] border-on-surface bg-primary px-5 py-3 text-sm font-black text-white shadow-[4px_4px_0px_0px_rgba(31,41,55,0.18)] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(31,41,55,0.18)] disabled:cursor-not-allowed disabled:bg-on-surface/20 disabled:text-white/80 disabled:shadow-none"
                            >
                              {submittedIntroAnswers[index] ? (
                                <>
                                  <CheckCircle className="w-4 h-4" />
                                  <span>已提交</span>
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4" />
                                  <span>提交</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="absolute inset-0 pointer-events-none opacity-10">
            <Sparkles className="absolute top-16 right-[12%] w-24 h-24 text-primary" />
            <Brush className="absolute bottom-12 left-[8%] w-28 h-28 text-secondary" />
          </div>
        </section>
      )}

      {lesson.id === "1" && lesson.introHook?.warmupExamples ? (
        <section className="relative overflow-hidden bg-surface px-6 pb-[4.5rem]">
          <div className="max-w-6xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="rounded-[3rem] border-4 border-on-surface bg-[#fff8ea] p-6 md:p-8 shadow-[14px_14px_0px_0px_rgba(31,41,55,1)]"
            >
              <div className="mb-6 space-y-4">
                <div className="inline-flex items-center gap-3 rounded-full border-2 border-on-surface bg-white px-4 py-2 shadow-[4px_4px_0px_0px_rgba(31,41,55,0.12)]">
                  <Brush className="h-4 w-4 text-primary" />
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-on-surface">课堂热身</span>
                </div>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div className="space-y-3">
                    <h2 className="lesson-hannotate-text text-3xl md:text-[2.5rem] leading-[1.45] text-on-surface">
                      让我们赋予他们生命吧！
                    </h2>
                    <p className="w-full text-base leading-relaxed text-on-surface/70 md:text-lg">
                      先观察案例里的乱线是怎么变成角色的，再在右边画板上试一试。你可以照着画，也可以画出一个全新的小伙伴。
                    </p>
                  </div>
                </div>
              </div>

              <ScribbleWarmupPad examples={lesson.introHook.warmupExamples} />
            </motion.div>
          </div>
        </section>
      ) : null}

      {/* Waterfall Content */}
      <div className="max-w-7xl mx-auto">
        {lesson.sections.map((section, index) => (
          <WaterfallSection key={section.id} section={section} index={index} />
        ))}
      </div>

      {/* Interactive Practice Section */}
      <section ref={practiceSectionRef} className="py-24 px-6 bg-on-surface text-surface relative overflow-hidden">
        <div className="max-w-6xl mx-auto space-y-16 relative z-10">
          <div className="space-y-4 text-center">
            <h2 className="text-4xl font-black font-headline tracking-tight">动手试一试 (Practice)</h2>
            <p className="text-lg opacity-60 font-chinese-hand max-w-xl mx-auto">
              理论再好，不如亲手画一笔。选择一个挑战开始你的创作。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {lesson.activities.map((activity, idx) => (
              <ActivityCard 
                key={idx}
                {...activity}
                status={idx === activeActivity ? 'active' : (idx < activeActivity ? 'completed' : 'locked')}
                onClick={() => setActiveActivity(idx)}
                dark
              />
            ))}
          </div>

          {/* Integrated Canvas, 3D Designer, or Portfolio Album */}
          {lesson.id === "5" ? (
            <DeferredInteractivePanel fallback={<InteractivePanelLoader label="3D 空间设计器" heightClassName="h-[800px]" />}>
              <Suspense fallback={<InteractivePanelLoader label="3D 空间设计器" heightClassName="h-[800px]" />}>
                <RoomDesigner />
              </Suspense>
            </DeferredInteractivePanel>
          ) : lesson.id === "6" ? (
            <DeferredInteractivePanel fallback={<InteractivePanelLoader label="作品成果画册" heightClassName="min-h-[700px]" />}>
              <Suspense fallback={<InteractivePanelLoader label="作品成果画册" heightClassName="min-h-[700px]" />}>
                <PortfolioAlbum />
              </Suspense>
            </DeferredInteractivePanel>
          ) : (
            <motion.div 
              layout
              className="relative w-full aspect-[16/9] bg-white rounded-[2.5rem] border-4 border-primary shadow-[0_0_60px_rgba(var(--primary-rgb),0.15)] overflow-hidden group"
            >
              <div className="absolute inset-0 sketch-grid opacity-10"></div>
              <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-8">
                <div className="absolute top-6 left-8 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-black text-lg">
                    {lesson.activities[activeActivity].number}
                  </div>
                  <h4 className="font-headline text-xl font-black text-on-surface">
                    {lesson.activities[activeActivity].title}
                  </h4>
                </div>
                
                <div className="w-full h-full mt-10 border-2 border-dashed border-on-surface/10 rounded-[1.5rem] flex flex-col items-center justify-center bg-surface-container-lowest/30 group-hover:bg-white transition-colors duration-500">
                  <MousePointer2 className="w-12 h-12 text-primary/20 mb-3 animate-bounce" />
                  <p className="text-lg font-chinese-hand text-on-surface/30">在这里开始 your 可视化思维创作...</p>
                </div>
              </div>

              {/* Floating Drawing Tools */}
              <div className="absolute bottom-8 right-8 z-20 w-auto">
                <div className="bg-on-surface/90 backdrop-blur-2xl rounded-[1.5rem] p-3 flex items-center gap-4 shadow-2xl border border-white/10">
                  <div className="flex items-center gap-2">
                    <ToolButton icon={<Edit />} label="钢笔" active dark />
                    <ToolButton icon={<Brush />} label="铅笔" dark />
                    <ToolButton icon={<Eraser />} label="橡皮" dark />
                  </div>
                  <div className="w-px h-8 bg-white/10"></div>
                  <div className="flex items-center gap-3 px-2">
                    <div className="w-4 h-4 rounded-full bg-primary ring-2 ring-primary/30 ring-offset-1 ring-offset-on-surface cursor-pointer"></div>
                    <div className="w-4 h-4 rounded-full bg-secondary cursor-pointer"></div>
                    <div className="w-4 h-4 rounded-full bg-tertiary cursor-pointer"></div>
                  </div>
                  <div className="w-px h-8 bg-white/10"></div>
                  <div className="flex gap-2">
                    <Button variant="ghost" className="w-10 h-10 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                      <Undo className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" className="h-10 px-4 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold">
                      <BookOpen className="w-4 h-4" />
                      <span>我的作品</span>
                    </Button>
                    <Button className="bg-primary text-white h-10 px-6 rounded-xl font-bold text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
                      <span>提交作品</span>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-5">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary rounded-full blur-[120px]" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-secondary rounded-full blur-[120px]" />
        </div>
      </section>

      {/* Next Lesson Preview */}
      {nextLesson && (
        <section className="py-32 px-6 bg-surface border-t border-on-surface/5">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-primary font-black text-sm uppercase tracking-widest">下一课预告</span>
                  <div className="h-px flex-1 bg-primary/20"></div>
                </div>
                <h3 className="text-4xl font-black font-headline tracking-tighter">
                  {nextLesson.title}
                </h3>
                <p className="text-xl font-chinese-hand text-on-surface-variant leading-relaxed">
                  {nextLesson.objective}
                </p>
                <Button 
                  onClick={handleNext}
                  className="bg-on-surface text-surface px-10 py-6 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-xl"
                >
                  <span>开启下一课</span>
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </div>
              <div className="w-full md:w-72 aspect-square bg-primary/5 rounded-[3rem] border-4 border-dashed border-primary/20 flex items-center justify-center relative overflow-hidden group">
                <Sparkles className="w-24 h-24 text-primary/20 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Navigation */}
      <footer className="py-20 px-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={handlePrev} 
            disabled={lessonIndex <= 0}
            className="px-8 py-5 text-xl font-black rounded-2xl border-4 border-on-surface hover:bg-on-surface hover:text-surface transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
            <span>上一课</span>
          </Button>
          
          <Link to="/" className="group">
            <div className="flex flex-col items-center gap-2 opacity-40 group-hover:opacity-100 transition-all">
              <Home className="w-8 h-8" />
              <span className="text-[10px] font-bold uppercase tracking-widest">回到首页</span>
            </div>
          </Link>

          <Button 
            onClick={handleNext} 
            disabled={lessonIndex >= lessons.length - 1}
            className="px-8 py-5 text-xl font-black rounded-2xl bg-on-surface text-surface hover:scale-105 transition-all shadow-2xl"
          >
            <span>下一课</span>
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>
      </footer>
    </div>
  );
}

function DeferredInteractivePanel({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || shouldMount) return;
    if (!('IntersectionObserver' in window)) {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMount]);

  return <div ref={containerRef}>{shouldMount ? children : fallback}</div>;
}

function InteractivePanelLoader({
  label,
  heightClassName = 'min-h-[420px]',
}: {
  label: string;
  heightClassName?: string;
}) {
  return (
    <div className={cn(
      "w-full rounded-[2.5rem] border-4 border-dashed border-white/20 bg-white/5 backdrop-blur-sm flex items-center justify-center px-8",
      heightClassName,
    )}>
      <div className="text-center space-y-3 max-w-md">
        <p className="text-xs font-black tracking-[0.35em] uppercase text-primary-container">Loading</p>
        <h3 className="font-headline text-3xl font-black text-white">{label}</h3>
        <p className="text-white/70 font-sketchy text-lg">
          正在加载互动模块，马上就可以开始创作。
        </p>
      </div>
    </div>
  );
}

function ToolButton({ icon, label, active, dark, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center w-20 h-20 rounded-[1.5rem] transition-all duration-300 group",
        active 
          ? "bg-primary text-white shadow-2xl -translate-y-3 rotate-3 scale-110" 
          : cn(
              "hover:bg-primary/10 hover:text-primary hover:-translate-y-1",
              dark ? "text-white/60" : "text-on-surface-variant"
            )
      )}
    >
      <div className="w-8 h-8 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="font-chinese-hand text-[10px] mt-2 font-bold tracking-wider">{label}</span>
    </button>
  );
}

function ActivityCard({ number, title, time, desc, status, onClick, dark }: any) {
  return (
    <Card 
      variant="sketchy" 
      onClick={onClick}
      className={cn(
        "p-8 relative overflow-hidden cursor-pointer transition-all duration-500 group",
        dark ? "bg-surface-container-lowest text-on-surface" : "bg-white text-on-surface",
        status === 'locked' && "opacity-30 grayscale pointer-events-none",
        status === 'active' && "ring-8 ring-primary ring-offset-4 ring-offset-on-surface scale-105 z-10 shadow-2xl",
        status === 'completed' && "opacity-90"
      )}
    >
      <div className="flex justify-between items-start mb-6">
        <span className="text-6xl font-black font-headline text-primary/20 group-hover:text-primary/40 transition-colors">{number}</span>
        <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full bg-on-surface/5">
          <Clock className="w-4 h-4 text-primary" />
          <span>{time}</span>
        </div>
      </div>
      <h4 className="font-headline font-black text-3xl mb-4 tracking-tight group-hover:text-primary transition-colors">{title}</h4>
      <p className="text-lg leading-relaxed font-chinese-hand opacity-80">{desc}</p>
      
      {status === 'active' && (
        <motion.div 
          layoutId="active-indicator"
          className="absolute bottom-0 left-0 right-0 h-4 bg-primary"
        />
      )}
      
      {status === 'completed' && (
        <div className="absolute top-6 right-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-secondary text-white p-2 rounded-full shadow-lg"
          >
            <CheckCircle className="w-8 h-8" />
          </motion.div>
        </div>
      )}

      {/* Decorative Background Icon */}
      <div className="absolute -bottom-4 -right-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
        <Edit className="w-32 h-32 rotate-12" />
      </div>
    </Card>
  );
}

function WaterfallSection({ section, index }: any) {
  const isEven = index % 2 === 0;
  
  return (
    <section className={cn(
      "min-h-screen flex flex-col lg:flex-row items-center justify-center gap-16 px-6 py-32 relative overflow-hidden",
      section.color
    )}>
      {/* Decorative Doodles */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        {index % 3 === 0 ? <Cloud className="absolute top-20 left-20 w-40 h-40" /> : <Star className="absolute bottom-20 right-20 w-32 h-32" />}
        {index % 2 === 0 ? <Zap className="absolute top-1/2 right-10 w-24 h-24" /> : <Heart className="absolute bottom-1/2 left-10 w-20 h-20" />}
      </div>

      <div className={cn(
        "flex-1 space-y-10 z-10",
        isEven ? "lg:order-1" : "lg:order-2"
      )}>
        <motion.div
          initial={{ opacity: 0, x: isEven ? -50 : 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <div className="space-y-4">
            <span className="font-headline text-xs uppercase tracking-[0.4em] text-white font-black px-4 py-2 border-2 border-on-surface rounded-full inline-block bg-on-surface shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
              {section.accent}
            </span>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-[1.75rem] bg-white/75 border-4 border-on-surface shadow-[6px_6px_0px_0px_rgba(31,41,55,0.18)] flex items-center justify-center">
                <span className="font-headline text-3xl font-black text-on-surface">
                  0{index + 1}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-[0.35em] text-on-surface/50">
                  Learning Waterfall
                </p>
                {section.focus && (
                  <p className="text-lg font-sketchy text-on-surface/70 wawa-text">
                    {section.focus}
                  </p>
                )}
              </div>
            </div>
            <h2 className="text-5xl lg:text-6xl font-black font-headline text-on-background leading-tight tracking-tighter">
              {section.title}
            </h2>
          </div>
          <p className="text-xl lg:text-2xl text-on-surface-variant leading-relaxed font-medium wawa-text">
            {section.content}
          </p>
          {(section.keywords?.length || section.prompt || section.microTask) && (
            <div className="space-y-5">
              {section.keywords?.length ? (
                <div className="flex flex-wrap gap-3">
                  {section.keywords.map((keyword: string) => (
                    <span
                      key={keyword}
                      className="px-4 py-2 rounded-full bg-white/70 border-2 border-on-surface text-sm font-black tracking-wide shadow-[4px_4px_0px_0px_rgba(31,41,55,0.12)]"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                {section.prompt ? (
                  <div className="bg-white/75 border-4 border-on-surface rounded-[2rem] p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)]">
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-primary mb-3">
                      观察提示
                    </p>
                    <p className="text-lg text-on-surface leading-relaxed wawa-text">
                      {section.prompt}
                    </p>
                  </div>
                ) : null}

                {section.microTask ? (
                  <div className="bg-on-surface text-white border-4 border-on-surface rounded-[2rem] p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)] flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.3em] text-primary-container mb-3 flex items-center justify-between">
                        小练习
                        <span className="bg-primary-container text-on-surface px-2 py-0.5 rounded-full text-[10px] tracking-wider">PRACTICE</span>
                      </p>
                      <p className="text-lg leading-relaxed text-white/90 wawa-text">
                        {section.microTask}
                      </p>
                    </div>
                    
                    {/* Photo Upload Area for Paper & Pencil mode */}
                    <div className="mt-5">
                      <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-white/40 bg-white/5 hover:bg-white/15 hover:border-white transition-all cursor-pointer group">
                        <Camera className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
                        <span className="text-sm font-bold text-white/80 group-hover:text-white">拍下你的纸上练习</span>
                        <input type="file" accept="image/*" capture="environment" className="hidden" />
                      </label>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}
          <div className="pt-8">
            <div className="w-24 h-2 bg-on-surface/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: '100%' }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, delay: 0.5 }}
                className="h-full bg-primary"
              />
            </div>
          </div>
        </motion.div>
      </div>

      <div className={cn(
        "flex-1 z-10",
        isEven ? "lg:order-2" : "lg:order-1"
      )}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: isEven ? 5 : -5 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, type: "spring" }}
          className="relative group"
        >
          <div className="absolute inset-0 bg-on-surface rounded-[3rem] translate-x-4 translate-y-4 group-hover:translate-x-6 group-hover:translate-y-6 transition-transform"></div>
          <div className="relative border-4 border-on-surface rounded-[3rem] overflow-hidden shadow-2xl bg-[#f8f8f8] min-h-[400px] flex items-center justify-center">
            {section.id === "dot-line" && section.gifs ? (
              <div className="relative w-full aspect-square md:aspect-video flex items-center justify-center overflow-hidden bg-white">
                {/* Visual implementation: 4-Grid alternating GIFs as background layer */}
                <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-2 p-2 opacity-40">
                   {/* Top Left */}
                   <img src={section.gifs[0]} className="w-full h-full object-cover rounded-xl" alt="gif1" />
                   {/* Top Right */}
                   <img src={section.gifs[1]} className="w-full h-full object-cover rounded-xl" alt="gif2" />
                   {/* Bottom Left */}
                   <img src={section.gifs[1]} className="w-full h-full object-cover rounded-xl" alt="gif2-diag" />
                   {/* Bottom Right */}
                   <img src={section.gifs[0]} className="w-full h-full object-cover rounded-xl" alt="gif1-diag" />
                </div>
                
                {/* Center Larger Red Protagonist overlayed on top */}
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1.1, opacity: 1 }}
                  transition={{ duration: 0.8, type: "spring" }}
                  className="relative z-10 w-3/5 drop-shadow-[0_20px_50px_rgba(239,68,68,0.3)]"
                >
                  <img src={section.gifs[2]} className="w-full h-full object-contain" alt="红色主角" />
                </motion.div>

                {/* Decorative vignette to make the center character pop */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(255,255,255,0.6)_100%)] pointer-events-none"></div>
              </div>
            ) : (
              <img 
                src={section.image} 
                alt={section.title} 
                className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none"></div>
          </div>
          {/* Floating Label */}
          <div className="absolute -bottom-6 -right-6 bg-primary-container border-4 border-on-surface px-6 py-3 rounded-2xl shadow-xl rotate-3 font-black font-headline text-lg group-hover:rotate-0 transition-transform">
            STEP 0{index + 1}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
