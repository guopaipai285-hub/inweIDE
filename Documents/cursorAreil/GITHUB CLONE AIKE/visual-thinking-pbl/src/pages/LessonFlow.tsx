import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Button } from '@/src/components/ui-elements';
import { motion, useScroll, useSpring } from 'motion/react';
import { 
  ChevronRight, Home, Play,
  Edit, Send, Brush, Clock, UserCircle,
  Sparkles, CheckCircle, ArrowDown, Palette, Zap, ExternalLink,
  Cloud, Star, Heart, Camera
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { readLearningProgress, writeLearningProgress } from '@/src/lib/learningProgress';
import { findPaperPracticeUpload, upsertPaperPracticeUpload, upsertPortfolioWork } from '@/src/lib/portfolioStorage';
import ScribbleWarmupPad from '@/src/components/ScribbleWarmupPad';
import PracticeCanvas from '@/src/components/PracticeCanvas';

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
        knowledgePoints: [
          {
            title: "点是停顿，线是行动",
            detail: "一个点像吸气前的停顿，一条线像身体开始移动，所以线条天然带着动作感。"
          },
          {
            title: "线条能表达情绪",
            detail: "快、慢、轻、重、长、短的变化，会让同样的形状产生完全不同的气质。"
          },
          {
            title: "先练线，再画人",
            detail: "当你能把线条画得有节奏，人物和小角色就不会一开始就僵住。"
          }
        ],
        microTask: "试着看红色的主角，模仿她的呼吸节奏画线条。",
        referenceLead: "先不要急着画人物，先把线条本身练活。线条可以慢、快、轻、重，也可以安静、跳跃、紧张。",
        references: [
          {
            src: "/lesson-1/线条练习1.jpg",
            title: "线条热身",
            caption: "同一种笔压，换一个方向和速度，气质就会完全不同。"
          },
          {
            src: "/lesson-1/线条练习2.jpg",
            title: "点线练习",
            caption: "圆点、短线、虚线、折线，都是最基础的视觉词汇。"
          },
          {
            src: "/lesson-1/各种线条案例.jpg",
            title: "线条词典",
            caption: "卷曲、延伸、回弹、装饰性线条，都能成为画面的情绪来源。"
          }
        ],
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
        knowledgePoints: [
          {
            title: "先看大形，不看碎细节",
            detail: "越复杂的东西，越适合先找最大的圆、方、三角，再慢慢往里加。"
          },
          {
            title: "重复会制造风格",
            detail: "当一个形状反复出现，它就不只是结构，还会变成角色识别度和艺术语言。"
          },
          {
            title: "形状组合能讲故事",
            detail: "圆常显得柔和，三角更有冲劲，方形更稳定，组合顺序会影响角色气质。"
          }
        ],
        microTask: "拿身边一个物品，先用几何块概括，再慢慢加回细节。",
        referenceLead: "形状一旦重复、放大、组合，就会从普通图形变成角色语言，甚至变成艺术家的个人风格。",
        references: [
          {
            src: "/lesson-1/配合点线面动图效果的配置方案.png",
            title: "艺术家案例：草间弥生",
            caption: "圆点和重复图案会让一个人物立刻拥有鲜明识别度，说明形状本身也能成为“人设”。"
          },
          {
            src: "/lesson-1/七大基本形状.png",
            title: "七大基本形状",
            caption: "把圆、方、三角和它们的变体当成零件箱，孩子会更容易从复杂图像里找到结构。"
          },
          {
            src: "/lesson-1/让它变活小IP.png",
            title: "形状变角色",
            caption: "先从一个大轮廓出发，再加眼睛、四肢和装饰，小 IP 就出现了。"
          },
          {
            src: "/lesson-1/截屏2026-04-01 19.32.04.png",
            title: "从乱线里找形状",
            caption: "看似乱七八糟的线条里，往往藏着最大的圆、角和方向。"
          }
        ],
        inspirationLinks: [
          {
            type: "世界名画",
            title: "瓦西里·康定斯基《Several Circles》",
            href: "https://www.guggenheim.org/publication/vasily-kandinsky-around-the-circle",
            note: "适合让孩子看圆形重复以后为什么会产生节奏和空间感，再回到自己的形状练习。"
          }
        ],
        image: "/lesson-1/配合点线面动图效果的配置方案.png",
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
        knowledgePoints: [
          {
            title: "情绪先落在五官关系上",
            detail: "眉毛的角度、眼睛的大小、嘴角的方向，比复杂阴影更直接决定情绪。"
          },
          {
            title: "线条气质会放大表情",
            detail: "同样是笑脸，柔和曲线会更亲切，尖锐折线会更激动甚至有点疯狂。"
          },
          {
            title: "观察真人，再做提炼",
            detail: "先看真实表情，再删掉不必要细节，孩子更容易画出“像”的感觉。"
          }
        ],
        microTask: "用同一个火柴人动作，分别画出平静版、愤怒版、兴奋版。",
        referenceLead: "表情不在细节多，而在眼睛、嘴角、眉毛和开口大小这些最关键的符号。",
        references: [
          {
            src: "/lesson-1/表情案例1.jpg",
            title: "表情九宫格",
            caption: "只改眼睛和嘴巴的位置，人物情绪就会立刻变化。"
          },
          {
            src: "/lesson-1/表情案例2.png",
            title: "表情符号库",
            caption: "夸张的五官组合，是儿童最容易上手的人物情绪练习。"
          },
          {
            src: "/lesson-1/人物表情素材1.jpg",
            title: "真人表情观察",
            caption: "先看真人，再提炼成最少的线条，画出来会更像。"
          }
        ],
        image: "/lesson-1/表情案例2.png",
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
        knowledgePoints: [
          {
            title: "节奏来自重复和间隔",
            detail: "同一类线条不断出现，观众的眼睛就会像跟着鼓点一样往前走。"
          },
          {
            title: "变化让画面不无聊",
            detail: "密到疏、粗到细、直到弯，这些小变化会让画面突然有了起伏。"
          },
          {
            title: "排线也能讲天气和声音",
            detail: "排得密像大雨和噪音，排得轻像风和雾，线条能把感觉画出来。"
          }
        ],
        microTask: "用一组短线从密到疏排列，画出“雨越来越小”的感觉。",
        referenceLead: "节奏感常常来自重复、间隔和方向变化，哪怕只是几条线，也能让画面像音乐一样有拍子。",
        references: [
          {
            src: "/lesson-1/排线案例.jpg",
            title: "排线节奏",
            caption: "排线的密度和方向不同，就会形成不同的画面节奏。"
          },
          {
            src: "/lesson-1/虚线案例.jpg",
            title: "虚线变化",
            caption: "线条断开以后，画面会更轻、更跳，也更有装饰感。"
          },
          {
            src: "/lesson-1/各种线条案例.jpg",
            title: "装饰边框",
            caption: "边框、卷线和重复花纹都能训练孩子对视觉节奏的感受。"
          }
        ],
        image: "/lesson-1/排线案例.jpg",
        accent: "RHYTHM",
        color: "bg-primary-container"
      },
      {
        id: "balance",
        title: "身体怎么拼出来",
        content: "一个角色能不能“活”，不只看脸，还要看头、身体、四肢和重心怎么配合。学会用最简单的身体结构组织动作，角色才会像真的站着、跑着、挥手着。",
        focus: "角色要能站稳，也要能让人一眼读懂动作。",
        prompt: "先看头朝哪边、身体往哪边倾，再决定手脚怎么支撑，动作就会更清楚。",
        keywords: ["头身", "支撑", "动作"],
        knowledgePoints: [
          {
            title: "重心决定角色站不站得住",
            detail: "身体往哪边倾，脚就要往哪边支撑，角色才不会像飘在空中。"
          },
          {
            title: "动作来自方向变化",
            detail: "头、身体、四肢如果朝不同方向，就会比笔直站着更有生命感。"
          },
          {
            title: "角色是结构加表情一起工作",
            detail: "一个动作配上合适的眼睛和嘴巴，孩子会更容易把“情绪中的角色”画完整。"
          }
        ],
        microTask: "先给小角色画一个站姿，再把它改成挥手或奔跑的动作。",
        referenceLead: "角色不是一根线，而是由头、身体、四肢和表情一起配合。结构清楚，再简单也会活起来。",
        references: [
          {
            src: "/lesson-1/动作和表情分解.png",
            title: "动作和表情分解",
            caption: "身体姿态和表情符号一起变化，角色的状态就会更明确。"
          },
          {
            src: "/lesson-1/让它变活小IP.png",
            title: "小角色拼装",
            caption: "眼睛、腿和身体比例一加上去，乱线就能变成真正的角色。"
          },
          {
            src: "/lesson-1/人物表情素材2.jpg",
            title: "表情和头部方向",
            caption: "头部倾斜、眼睛方向和嘴角变化，都会影响人物动作的阅读方式。"
          }
        ],
        image: "/lesson-1/动作和表情分解.png",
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
        title: "抓特征，不抄细节",
        content: "自画像和人物画像最重要的不是把五官一个一个抄准，而是先抓住轮廓、比例和最显眼的个人特征。会概括，人物才会更像，也更有自己的画法。",
        focus: "先抓大轮廓和最显眼的比例差，不必一开始就追求像照片一样细。",
        prompt: "别急着画细节，先问自己：这个人的脸是圆还是长？头发是贴还是炸？肩膀宽不宽？",
        keywords: ["头身比", "轮廓", "特征"],
        knowledgePoints: [
          {
            title: "相似感来自识别度",
            detail: "发型、脸型、眼镜、刘海这些明显特征，比睫毛和阴影更重要。"
          },
          {
            title: "先画外轮廓更容易成功",
            detail: "先把头型和发型包起来，再决定五官位置，人物会更稳。"
          },
          {
            title: "人物设定是选择，不是复制",
            detail: "你要决定哪些信息最值得留下，这就是开始做“人设”的第一步。"
          }
        ],
        microTask: "先用一个大外轮廓画出同学头像，再只加 3 个最明显特征。",
        referenceLead: "这一组图最适合讲“抓大特征，不抄所有细节”。人物设定不是复制，而是抓住最能说明这个人的地方。",
        references: [
          {
            src: "/lesson-2/图片 1.png",
            title: "为什么先看图再画",
            caption: "先被图像吸引、再开口描述，孩子会更快抓到人物最显眼的特征。"
          },
          {
            src: "/lesson-2/自画像案例，不用画很多细节，只要抓住特点。.png",
            title: "自画像示范",
            caption: "头型、发型和五官位置抓准了，人物就会像。"
          },
          {
            src: "/lesson-2/像我一样，你也可以画出来.png",
            title: "学生作品示例",
            caption: "线条并不复杂，但“我是谁”已经被清楚地表达出来了。"
          },
          {
            src: "/lesson-2/画成这样也不要怕，大胆开始创作吧.png",
            title: "先敢画，再慢慢像",
            caption: "画像课最重要的是先开始。敢概括、敢夸张，人物特征才会慢慢清楚。"
          }
        ],
        image: "/lesson-2/自画像案例，不用画很多细节，只要抓住特点。.png",
        accent: "ANATOMY",
        color: "bg-primary-container"
      },
      {
        id: "action",
        title: "动作的张力",
        content: "奔跑、跳跃、思考、沮丧。学习如何通过脊柱的弧度和四肢的角度，精准捕捉人类的动态。让你的火柴人不再僵硬，而是充满动感。",
        focus: "观察姿势和站姿，比脸更能说明一个人当下在做什么。",
        prompt: "让同学轮流做模特，看肩膀高低、手臂弯曲、身体倾斜这些动作信息。",
        keywords: ["姿态", "站姿", "动作"],
        knowledgePoints: [
          {
            title: "姿态会先讲故事",
            detail: "不看脸，只看站姿和手脚位置，你通常已经能猜到人物在干什么。"
          },
          {
            title: "重心决定动作真假",
            detail: "身体如果向前冲，腿和脚就要给出支撑，不然动作会像要摔倒。"
          },
          {
            title: "快写比慢描更会抓动态",
            detail: "短时间连画很多张，往往更能训练孩子抓住动作主线。"
          }
        ],
        microTask: "给同一个同学画 2 个姿势：站立版和动作版。",
        referenceLead: "从班级真人到纸上人物，动作信息会让角色马上活起来，也会让画像更像“这个人正在发生什么”。",
        references: [
          {
            src: "/lesson-2/大家轮流做模特.jpeg",
            title: "轮流做模特",
            caption: "真实观察比凭空想象，更容易画出生动的姿态。"
          },
          {
            src: "/lesson-2/我眼中的同学案例1.JPG",
            title: "同伴画像墙",
            caption: "同一个主题，每个孩子都会抓住不同的动作和神态。"
          },
          {
            src: "/lesson-2/我眼中的同学案例2.JPG",
            title: "同伴画像墙 2",
            caption: "有人先抓眼镜，有人先抓发型，人物动作和标志会一起形成识别度。"
          },
          {
            src: "/lesson-2/我眼中的同学案例3.JPG",
            title: "同伴画像墙 3",
            caption: "连续观察多个同学以后，孩子会更快学会“抓大形、抓姿态、抓标志”。"
          }
        ],
        image: "/lesson-2/大家轮流做模特.jpeg",
        accent: "MOTION",
        color: "bg-secondary-container"
      },
      {
        id: "face",
        title: "表情的极简主义",
        content: "两点一线就能表达喜怒哀乐。学习如何用最少的笔触，勾勒出最生动的神情。眼神的方向和嘴角的弧度，隐藏着无尽的故事。",
        focus: "五官不用多，抓住最关键的表情符号就够了。",
        prompt: "先看眼睛和嘴，再问自己：这个人最容易被记住的神态是什么？",
        keywords: ["眼睛", "嘴角", "神态"],
        knowledgePoints: [
          {
            title: "眼睛和嘴角最先决定情绪",
            detail: "哪怕眉毛和鼻子还没加，只要眼睛、嘴角方向对了，人物情绪就出来了。"
          },
          {
            title: "极简画法也要留住标志",
            detail: "脸型、刘海、眼镜这些标志一留下，线条再少也能让人认出是谁。"
          },
          {
            title: "照片对照能帮你学会取舍",
            detail: "把照片和自画像放一起看，你会更清楚哪些细节其实可以大胆省掉。"
          }
        ],
        microTask: "把同一个人画 3 个表情：平静、开心、惊讶。",
        referenceLead: "把照片和自画像放在一起看，最能理解“相似”并不等于“把每根头发都画出来”。",
        references: [
          {
            src: "/lesson-2/约翰列侬.jpg",
            title: "人物照片参考",
            caption: "先找刘海、脸型、鼻子和嘴角这些最有辨识度的部分。"
          },
          {
            src: "/lesson-2/约翰列侬的自画像.jpg",
            title: "约翰列侬自画像",
            caption: "线条极少，但因为抓住了脸型和发型，人物仍然一眼可认。"
          },
          {
            src: "/lesson-2/更多画像练习.jpg",
            title: "更多画像练习",
            caption: "不断比较“哪张更像，为什么更像”，孩子会越来越会删掉无关细节。"
          }
        ],
        image: "/lesson-2/约翰列侬的自画像.jpg",
        accent: "EMOTION",
        color: "bg-tertiary-container"
      },
      {
        id: "persona",
        title: "人设不只是头像",
        content: "当人物旁边开始出现爱好、房间、常去的地方、代表道具和别人对他的印象时，画像就从“长得像”变成了“这个人是谁”。这一步，才是真正进入人物设定。",
        focus: "从一张脸走向一个完整的人。",
        prompt: "如果别人从没见过这个人，你最想在画面里补哪 3 条信息，让他立刻认识 TA？",
        keywords: ["身份", "习惯", "空间"],
        knowledgePoints: [
          {
            title: "人设等于外貌加故事",
            detail: "长相只能说明“像谁”，习惯、场景和关系才能说明“他是谁”。"
          },
          {
            title: "道具和空间会补全性格",
            detail: "一个人的背包、房间、运动器材和常去地点，都是人物设定的重要线索。"
          },
          {
            title: "文字标签也是画面的一部分",
            detail: "把关键词写进版面里，孩子会更容易把观察到的信息组织成角色档案。"
          }
        ],
        microTask: "给你画的人物补 3 个标签：一个爱好、一个常去的地方、一个代表物件。",
        referenceLead: "当人物旁边出现房间、习惯、朋友关系和别人对他的评价时，人设就不再只是头像，而会变成一个完整的小故事。",
        references: [
          {
            src: "/lesson-2/人物设定作品1.jpg",
            title: "人物设定卡",
            caption: "人物、房间、爱好和评价放在同一张纸里，角色就会更完整。"
          },
          {
            src: "/lesson-2/什么是人设1.png",
            title: "人设结构图",
            caption: "年龄、标识、发型、衣服和职业，都是构成人设的线索。"
          },
          {
            src: "/lesson-2/什么是人设2.png",
            title: "人设关键词",
            caption: "把能说明人物的关键词列出来，再决定哪些信息要画进去。"
          },
          {
            src: "/lesson-2/我眼中的同学案例4.JPG",
            title: "同学档案开始长出来了",
            caption: "当人物旁边出现昵称、态度和象征物，人设就开始从头像变成故事角色。"
          }
        ],
        inspirationLinks: [
          {
            type: "世界名画",
            title: "弗里达·卡罗《Self-Portrait with Cropped Hair》",
            href: "https://www.moma.org/collection/works/78333",
            note: "这幅自画像最适合拿来讲“人设不只是脸”，衣服、剪掉的头发和坐姿都在讲她是谁。"
          },
          {
            type: "延伸音频",
            title: "MoMA 音频导览：Self-Portrait with Cropped Hair",
            href: "https://www.moma.org/audio/playlist/3/4293",
            note: "老师备课时可以先听几分钟，把“外貌 + 选择 + 立场”讲得更具体。"
          }
        ],
        image: "/lesson-2/人物设定作品1.jpg",
        accent: "PERSONA",
        color: "bg-primary-container"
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
      { number: "01", title: "名字造型练习", time: "10 分钟", desc: "把自己的名字拆成点、线、面和几何块，尝试画出 3 种不同的名字造型。" },
      { number: "02", title: "同伴画像卡", time: "20 分钟", desc: "观察一位同伴，用最少的线条画出他的特点，再在旁边加上名字和一个代表符号。" }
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
      { number: "01", title: "动作拆解练习", time: "10 分钟", desc: "选一个火柴人动作，分别画出头、躯干、四肢的连接关系，看看每一段是怎么配合发力的。" },
      { number: "02", title: "图标到人物", time: "30 分钟", desc: "参考运动图标或木头人的姿势，画出 6 个不同动作的火柴人，并尝试让他们连成一组动作序列。" }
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
      { number: "01", title: "图文速记卡", time: "10 分钟", desc: "用小图标、箭头、关键词和简笔画，记录今天课堂里的 3 个关键信息。" },
      { number: "02", title: "记录一天", time: "15 分钟", desc: "用视觉笔记的方式，画出你今天最难忘的一件事，并补上时间顺序和情绪提示。" }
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

  return (
    <div ref={containerRef} className="relative min-h-screen bg-surface selection:bg-primary/30">
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-2 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Hero Section */}
      <section className="min-h-[85vh] pt-14 pb-8 px-6 relative overflow-hidden bg-surface md:pt-[4.5rem] flex flex-col justify-center">
        <Link
          to="/"
          className="absolute top-5 left-5 z-30 md:top-8 md:left-8"
          aria-label="回到首页"
        >
          <div className="flex flex-col items-center gap-1 rounded-[1.4rem] border-4 border-on-surface bg-white/92 px-4 py-3 shadow-[6px_6px_0px_0px_rgba(31,41,55,0.16)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_0px_rgba(31,41,55,0.18)]">
            <Home className="w-6 h-6 text-on-surface" />
            <span className="text-[10px] font-black tracking-[0.18em] text-on-surface/65">
              回到首页
            </span>
          </div>
        </Link>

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
                    {lesson.introHook.description ? (
                      <p className="text-base md:text-lg leading-relaxed text-on-surface/70 max-w-xl">
                        {lesson.introHook.description}
                      </p>
                    ) : null}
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
          <WaterfallSection
            key={`${lesson.id}-${section.id}`}
            section={section}
            index={index}
            lessonId={lesson.id}
            lessonTitle={lesson.title}
          />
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
                status={idx === activeActivity ? 'active' : 'available'}
                onClick={() => setActiveActivity(idx)}
                dark
              />
            ))}
          </div>

          <PracticeCanvas
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            activity={lesson.activities[activeActivity]}
          />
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

    </div>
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
        status === 'active' && "ring-8 ring-primary ring-offset-4 ring-offset-on-surface scale-105 z-10 shadow-2xl",
        status === 'completed' && "opacity-90",
        status === 'available' && "opacity-85 hover:opacity-100 hover:-translate-y-1"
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

function PaperPracticeUploadCard({
  lessonId,
  lessonTitle,
  section,
}: {
  lessonId: string;
  lessonTitle: string;
  section: any;
}) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(
    () => findPaperPracticeUpload(lessonId, section.id)?.image ?? null,
  );
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    setIsUploading(true);
    reader.onload = () => {
      const image = typeof reader.result === 'string' ? reader.result : '';
      if (!image) {
        setIsUploading(false);
        return;
      }

      const createdAt = new Date().toISOString();
      const uploadId = `paper-photo-${lessonId}-${section.id}`;
      setUploadedImage(image);
      upsertPaperPracticeUpload({
        id: uploadId,
        lessonId,
        lessonTitle,
        sectionId: section.id,
        sectionTitle: section.title,
        image,
        createdAt,
      });
      upsertPortfolioWork({
        id: uploadId,
        image,
        title: `${lessonTitle} · ${section.title}`,
        description: section.microTask ?? section.focus ?? '纸上练习拍照上传',
        layout: 'classic',
        rotation: 0,
        sticker: 'star',
        lessonId,
        lessonTitle,
        sectionId: section.id,
        activityTitle: section.title,
        source: 'paper-photo',
        createdAt,
      });
      setIsUploading(false);
      event.target.value = '';
    };
    reader.onerror = () => {
      setIsUploading(false);
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-5 space-y-3">
      <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-white/40 bg-white/5 hover:bg-white/15 hover:border-white transition-all cursor-pointer group">
        <Camera className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
        <span className="text-sm font-bold text-white/80 group-hover:text-white">
          {isUploading ? '正在整理照片...' : uploadedImage ? '重新上传纸上练习' : '拍下你的纸上练习'}
        </span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      {uploadedImage ? (
        <div className="rounded-[1.4rem] border-2 border-white/20 bg-white/10 p-3 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white/20 bg-white/90">
              <img src={uploadedImage} alt={`${section.title} 纸上练习缩略图`} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-black text-white">已生成缩略图</p>
              <p className="text-xs leading-relaxed text-white/75">
                这张照片已经同步到作品集，去“作品成果汇报画册”里也能看到大图。
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function WaterfallSection({ section, index, lessonId, lessonTitle }: any) {
  const hasKnowledge = Boolean(section.knowledgePoints?.length);
  const hasPromptOrPractice = Boolean(section.prompt || section.microTask);

  return (
    <section className={cn(
      "px-6 py-20 lg:py-24 relative overflow-hidden",
      section.color
    )}>
      {/* Decorative Doodles */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        {index % 3 === 0 ? <Cloud className="absolute top-20 left-20 w-40 h-40" /> : <Star className="absolute bottom-20 right-20 w-32 h-32" />}
        {index % 2 === 0 ? <Zap className="absolute top-1/2 right-10 w-24 h-24" /> : <Heart className="absolute bottom-1/2 left-10 w-20 h-20" />}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(320px,1.05fr)]">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-6 lg:row-start-1 lg:col-start-1"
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, type: "spring" }}
            className="relative group lg:col-start-2"
          >
            <div className="absolute inset-0 bg-on-surface rounded-[3rem] translate-x-4 translate-y-4 group-hover:translate-x-6 group-hover:translate-y-6 transition-transform"></div>
            <div className="relative border-4 border-on-surface rounded-[3rem] overflow-hidden shadow-2xl bg-[#f8f8f8] min-h-[360px] sm:min-h-[420px] lg:min-h-[390px] xl:min-h-[430px] flex items-center justify-center">
              {section.id === "dot-line" && section.gifs ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-white">
                  <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-2 p-2 opacity-40">
                    <img src={section.gifs[0]} className="w-full h-full object-cover rounded-xl" alt="gif1" />
                    <img src={section.gifs[1]} className="w-full h-full object-cover rounded-xl" alt="gif2" />
                    <img src={section.gifs[1]} className="w-full h-full object-cover rounded-xl" alt="gif2-diag" />
                    <img src={section.gifs[0]} className="w-full h-full object-cover rounded-xl" alt="gif1-diag" />
                  </div>
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1.08, opacity: 1 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className="relative z-10 w-3/5 drop-shadow-[0_20px_50px_rgba(239,68,68,0.3)]"
                  >
                    <img src={section.gifs[2]} className="w-full h-full object-contain" alt="红色主角" />
                  </motion.div>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(255,255,255,0.6)_100%)] pointer-events-none"></div>
                </div>
              ) : (
                <img 
                  src={section.image} 
                  alt={section.title} 
                  className="w-full h-full object-contain p-4 md:p-6 group-hover:scale-[1.03] transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none"></div>
            </div>
            <div className="absolute -bottom-6 -right-6 bg-primary-container border-4 border-on-surface px-6 py-3 rounded-2xl shadow-xl rotate-3 font-black font-headline text-lg group-hover:rotate-0 transition-transform">
              STEP 0{index + 1}
            </div>
          </motion.div>

          {(hasKnowledge || hasPromptOrPractice) ? (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.55 }}
              className="grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(260px,0.88fr)] lg:col-span-2"
            >
              {section.knowledgePoints?.length ? (
                <div className="bg-white/78 border-4 border-on-surface rounded-[2rem] p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)] space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">
                      知识点拆解
                    </p>
                    <p className="text-base leading-relaxed text-on-surface/70 wawa-text">
                      这一段不只要“看懂图片”，还要抓住能立刻拿去画的规律。
                    </p>
                  </div>

                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {section.knowledgePoints.map((point: any) => (
                      <div
                        key={`${section.id}-${point.title}`}
                        className="rounded-[1.5rem] border-3 border-on-surface bg-surface-container-lowest px-4 py-4 shadow-[4px_4px_0px_0px_rgba(31,41,55,0.08)]"
                      >
                        <h3 className="text-lg font-black font-headline text-on-surface leading-snug">
                          {point.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-on-surface/75">
                          {point.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <div />}

              {hasPromptOrPractice ? (
                <div className="bg-on-surface text-white border-4 border-on-surface rounded-[2rem] p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)] flex min-h-[320px] h-full flex-col justify-between">
                  <div className="space-y-4">
                    {section.prompt ? (
                      <div className="rounded-[1.4rem] border-2 border-white/15 bg-white/8 px-4 py-3">
                        <p className="text-[11px] font-black uppercase tracking-[0.24em] text-primary-container/90 mb-2">
                          观察提示
                        </p>
                        <p className="text-sm leading-relaxed text-white/78 wawa-text">
                          {section.prompt}
                        </p>
                      </div>
                    ) : null}

                    {section.microTask ? (
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-primary-container mb-3 flex items-center justify-between">
                          小练习
                          <span className="bg-primary-container text-on-surface px-2 py-0.5 rounded-full text-[10px] tracking-wider">PRACTICE</span>
                        </p>
                        <p className="text-lg leading-relaxed text-white/90 wawa-text">
                          {section.microTask}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <PaperPracticeUploadCard
                    lessonId={lessonId}
                    lessonTitle={lessonTitle}
                    section={section}
                  />
                </div>
              ) : null}
            </motion.div>
          ) : null}

          {(section.referenceLead || section.references?.length || section.inspirationLinks?.length) ? (
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="bg-white/75 border-4 border-on-surface rounded-[2rem] p-5 shadow-[8px_8px_0px_0px_rgba(31,41,55,0.12)] space-y-5 lg:col-span-2"
            >
              <div className="space-y-3">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">
                  案例拆解
                </p>
                {section.referenceLead ? (
                  <p className="text-lg leading-relaxed text-on-surface wawa-text">
                    {section.referenceLead}
                  </p>
                ) : null}
              </div>

              {section.references?.length ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {section.references.map((reference: any) => (
                    <div
                      key={`${section.id}-${reference.src}`}
                      className="overflow-hidden rounded-[1.6rem] border-3 border-on-surface bg-white shadow-[4px_4px_0px_0px_rgba(31,41,55,0.1)]"
                    >
                      <div className="aspect-[5/4] bg-surface-container-lowest p-4 flex items-center justify-center">
                        <img
                          src={reference.src}
                          alt={reference.title}
                          className="w-full h-full object-contain"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="border-t-3 border-on-surface/10 px-4 py-4 space-y-2">
                        <h3 className="text-lg font-black font-headline text-on-surface leading-snug">
                          {reference.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-on-surface/70">
                          {reference.caption}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {section.inspirationLinks?.length ? (
                <div className="space-y-3">
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-on-surface/55">
                    延伸灵感
                  </p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {section.inspirationLinks.map((item: any) => (
                      <a
                        key={`${section.id}-${item.href}`}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-[1.5rem] border-3 border-on-surface bg-surface-container-lowest px-5 py-4 shadow-[4px_4px_0px_0px_rgba(31,41,55,0.08)] transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(31,41,55,0.12)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-2">
                            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-primary">
                              {item.type}
                            </p>
                            <h3 className="text-lg font-black font-headline text-on-surface leading-snug">
                              {item.title}
                            </h3>
                          </div>
                          <ExternalLink className="w-5 h-5 text-on-surface/55 shrink-0" />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-on-surface/72">
                          {item.note}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.div>
          ) : null}

          <div className="pt-2 lg:col-span-2">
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
        </div>
      </div>
    </section>
  );
}
