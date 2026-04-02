import { Module } from "./types";

export const MODULES: Module[] = [
  {
    id: "thought-setting-sail",
    number: "01",
    title: "思想启航",
    subtitle: "洞悉未来趋势，奠定工匠基础",
    description: "探索无人机技术的演变，理解工匠精神在现代制造中的核心地位。",
    articleUrl: "/无人机发展历史.md",
    articleTitle: "无人机发展历史",
    level: "等级 01: 基础理论",
    progress: 100,
    image: "/无人机行业发展.JPG",
    status: "completed",
    icon: "psychology",
    content: {
      heroImage: "/无人机行业发展.JPG",
      heroAlt: "无人机概览",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1Yy4y1r791",
      videoTitle: "无人机应用场景汇总",
      summary: [
        "无人机的多种应用场景和功能变化",
        "从传统侦察向航拍、物流、搜救等多领域演变",
        "关键技术突破：GPS 定位、陀螺仪稳定与智能避障",
        "中国无人机产业的崛起与全球市场的定义"
      ],
      questions: [
        "为什么在数字化时代，亲手组装无人机依然重要？",
        "无人机在未来城市生活中的最大应用潜力是什么？"
      ],
      sections: [
        {
          type: "info",
          title: "什么是无人机？",
          content: "无人机（Unmanned Aerial Vehicle，简称UAV）是一种不需要飞行员在机内驾驶的飞行器，通过遥控或自主程序控制飞行。从最初的人类飞行梦想到现代的智能化飞行器，它彻底改变了我们观察世界的视角。"
        },
        {
          type: "bento",
          title: "核心价值与演变",
          content: [
            {
              title: "应用爆发",
              description: "从 2010 年 AR.Drone 到 2013 年大疆 Phantom 系列，开启了消费级无人机时代。",
              icon: "flight_takeoff",
              color: "primary"
            },
            {
              title: "技术底座",
              description: "锂电池、GPS、高精陀螺仪与 AI 避障，构成了现代无人机的四大技术支柱。",
              icon: "memory",
              color: "secondary"
            }
          ]
        },
        {
          type: "info",
          title: "无人机发展历史：人类飞行的延伸",
          content: "1917年，第一架无人机'凯特林虫'诞生。经过冷战时期的军事侦察演化，进入 21 世纪后，随着传感器技术微型化，无人机迅速扩展到航拍、农业植保、快递服务等千行百业。"
        },
        {
          type: "diagram",
          title: "从有人到无人的演变之路",
          content: [
            {
              title: "军事起源",
              description: "1910s-1940s，用于射击训练与早期侦察。",
              icon: "psychology",
              note: "早期探索"
            },
            {
              title: "实战演炼",
              description: "1960s-1990s，海湾战争中发挥关键作用。",
              icon: "architecture",
              note: "技术积累"
            },
            {
              title: "民用爆发",
              description: "2010s，DJI 开启消费级航拍影像时代。",
              icon: "videocam",
              note: "全球领先"
            },
            {
              title: "智慧未来",
              description: "人工智能、5G 协同与大规模集群作业。",
              icon: "bolt",
              note: "无限可能"
            }
          ]
        }
      ]
    }
  },
  {
    id: "electronic-craftsman",
    number: "02",
    title: "电子工匠初体验",
    subtitle: "电路焊接与电子徽章",
    description: "动手实践基础焊接技术，制作属于你的第一个电子徽章。",
    articleUrl: "/基础焊接与电子徽章学习文档.md",
    articleTitle: "基础焊接与电子徽章学习文档",
    level: "等级 01: 基础理论",
    progress: 100,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA8bAi5xglNODQU6pt2gloN6Yu3FpFvg3GAZ8tzjGS3yZzzp0Iiru5pB9oJx2i3xMDofDhPu0JHDUbqXRmsK-nXcnvuJNmKBQUHzNPfaHPH5M0QppEVNakgsGSD4mPMCty-C-GBqjyoTNtVsCGgXhwM8NoU1wVxZUK64xQDmHzW3BD4fQ3JrbnIK8n7K5Ukqw2TmZp45q0tJXbdLAsNcGwEhrZD4STrMtS76BvH1o0YcUrXHs3U2w08h6n9zK-MpjHN0Tm64MvPXIg",
    status: "completed",
    icon: "hardware",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuA8bAi5xglNODQU6pt2gloN6Yu3FpFvg3GAZ8tzjGS3yZzzp0Iiru5pB9oJx2i3xMDofDhPu0JHDUbqXRmsK-nXcnvuJNmKBQUHzNPfaHPH5M0QppEVNakgsGSD4mPMCty-C-GBqjyoTNtVsCGgXhwM8NoU1wVxZUK64xQDmHzW3BD4fQ3JrbnIK8n7K5Ukqw2TmZp45q0tJXbdLAsNcGwEhrZD4STrMtS76BvH1o0YcUrXHs3U2w08h6n9zK-MpjHN0Tm64MvPXIg",
      heroAlt: "焊接工具",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV12E411u7QC",
      videoTitle: "零基础电子制作——电烙铁焊接练习",
      summary: [
        "焊接温度控制在 330°C-360°C 之间最为理想",
        "预上锡 (Tinning) 是保证焊接质量的关键第一步",
        "合格焊点应呈光滑圆锥状，无虚焊现象"
      ],
      questions: [
        "为什么不能用烙铁头长时间加热焊盘？",
        "如果焊点表面发乌、不光滑，可能是什么原因？"
      ],
      sections: [
        {
          type: "info",
          title: "焊接工艺指南",
          content: "焊接是无人机组装中最重要的技能。一个虚焊点可能导致飞行中突然断电坠机。我们将从 350°C 的恒温控制开始，学习如何让焊锡像水一样流向焊盘。"
        },
        {
          type: "bento",
          title: "焊接技术要点",
          content: [
            {
              title: "温度管理",
              description: "建议温度：330°C-360°C。过高会损坏焊盘，过低会导致冷焊（虚焊）。",
              icon: "bolt",
              color: "primary"
            },
            {
              title: "焊锡选择",
              description: "使用 63/37 铅锡丝或高质量无铅锡丝，含助焊剂芯可提高流动性。",
              icon: "hardware",
              color: "secondary"
            },
            {
              title: "焊点检查",
              description: "合格的焊点应呈圆锥形，表面光滑闪亮，无拉尖或球状突起。",
              icon: "check_circle",
              color: "primary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "core-components",
    number: "03",
    title: "FPV 核心部件解析",
    subtitle: "深入理解飞行控制系统",
    description: "拆解 FPV 无人机，分析飞控、电调、图传等核心组件的工作原理。",
    articleUrl: "/FPV核心部件解析学习文档.md",
    articleTitle: "FPV核心部件解析学习文档",
    level: "等级 02: 系统原理",
    progress: 100,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtHwnrFDMSRURHNCnJtvrQPOco3JH0uKJvEGPJHTYtq4tC7hZbphdTQmL-0shyNPYVadkNQuGsUvbostEH9PtB8jTxwmIEolYTWdVvn_jj46E3NuUEUB4norsIjuV6B99R2db4rfNImze7qSyTIvWbMZZwiD3yMd8eSDEWRhnSvAFUeRWkNzER5jKlejXyTaXHlGNrc-KUVUi-i5k___jyhW1huaad_WYYrNa5Zok2Ws15lCWv6W8tus4IyzK3gPF5PRV15AlPLGY",
    status: "completed",
    icon: "memory",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtHwnrFDMSRURHNCnJtvrQPOco3JH0uKJvEGPJHTYtq4tC7hZbphdTQmL-0shyNPYVadkNQuGsUvbostEH9PtB8jTxwmIEolYTWdVvn_jj46E3NuUEUB4norsIjuV6B99R2db4rfNImze7qSyTIvWbMZZwiD3yMd8eSDEWRhnSvAFUeRWkNzER5jKlejXyTaXHlGNrc-KUVUi-i5k___jyhW1huaad_WYYrNa5Zok2Ws15lCWv6W8tus4IyzK3gPF5PRV15AlPLGY",
      heroAlt: "飞控板",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1br4y1c7Kn",
      videoTitle: "了解FPV穿越机的组成部件与工作原理!",
      summary: [
        "姿态模式 (Angle) 与手动模式 (Acro) 的本质区别",
        "PID 控制算法如何实时修正飞行姿态",
        "Betaflight 调参软件的基础连接与备份"
      ],
      questions: [
        "为什么新手建议先从姿态模式开始练习？",
        "如果无人机在空中发生抖动，可能需要调整 PID 的哪个参数？"
      ],
      sections: [
        {
          type: "info",
          title: "电子系统架构",
          content: "FPV 无人机是一个高度集成的实时系统。飞控 (FC) 负责计算，电调 (ESC) 负责驱动，图传 (VTX) 负责传输。理解它们之间的通信协议（如 DShot, CSRF）是调试的基础。"
        },
        {
          type: "bento",
          title: "硬件堆栈",
          content: [
            {
              title: "飞控 (FC)",
              description: "内置陀螺仪与加速度计，每秒进行上千次姿态修正计算。",
              icon: "memory",
              color: "primary"
            },
            {
              title: "电调 (ESC)",
              description: "将直流电转换为三相交流电，精准控制电机转速。",
              icon: "bolt",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "mechanical-beauty",
    number: "04",
    title: "机械之美",
    subtitle: "机架组装与结构设计",
    description: "学习碳纤维机架的组装技巧，理解结构强度与重量平衡的艺术。",
    articleUrl: "/机架组装与结构设计学习文档.md",
    articleTitle: "机架组装与结构设计学习文档",
    level: "等级 02: 系统原理",
    progress: 100,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDj3nTj6iVXL78YlNTWaZamsXSCOPIJ4RkRGrfKUefh3_-XgYIG8aktblXauaXzJRp7Kat0DGRfyKsQp3z0hq-nlyxeAmvosDYqYLOXYaFGvnAw5vGXvBcAucn62EM8qVT7ysU2ItZ2rxSXP4yO4o78zjQF9-dcO2C5P3CKip2ByyW_FeHvl4o4gAWqvj_Nq6eWywxsymPdLZp599FfI_X5ePXrM_ATHyCk8KJOeEtbe-gcvkCLCaPz0Q3d2D07hNIWsWFDrKfa7OI",
    status: "completed",
    icon: "architecture",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDj3nTj6iVXL78YlNTWaZamsXSCOPIJ4RkRGrfKUefh3_-XgYIG8aktblXauaXzJRp7Kat0DGRfyKsQp3z0hq-nlyxeAmvosDYqYLOXYaFGvnAw5vGXvBcAucn62EM8qVT7ysU2ItZ2rxSXP4yO4o78zjQF9-dcO2C5P3CKip2ByyW_FeHvl4o4gAWqvj_Nq6eWywxsymPdLZp599FfI_X5ePXrM_ATHyCk8KJOeEtbe-gcvkCLCaPz0Q3d2D07hNIWsWFDrKfa7OI",
      heroAlt: "机架组装",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1AChzzLEYp",
      videoTitle: "机械之美：机架组装与结构设计",
      summary: [
        "碳纤维材料的强度与导电特性分析",
        "螺丝胶 (Threadlocker) 在抗震中的关键作用",
        "合理的理线布局对重心平衡的影响"
      ],
      questions: [
        "为什么碳纤维机架需要进行边缘打磨？",
        "如何判断机架组装后的结构强度是否合格？"
      ],
      sections: [
        {
          type: "info",
          title: "结构工程学",
          content: "碳纤维不仅轻，而且极强。但在组装时，螺丝的紧固程度和垫圈的使用直接影响振动过滤。我们将学习如何构建一个刚性十足且重心完美的机架。"
        },
        {
          type: "bento",
          title: "组装细节",
          content: [
            {
              title: "螺丝胶应用",
              description: "在金属对金属的螺丝连接处使用中强度螺丝胶，防止高频振动导致松动。",
              icon: "build",
              color: "primary"
            },
            {
              title: "重心 (CoG)",
              description: "电池位置应确保重心位于四个电机的几何中心，以获得最佳飞行性能。",
              icon: "architecture",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "power-system",
    number: "05",
    title: "动力系统集成",
    subtitle: "电机与电调焊接",
    description: "掌握高电流动力系统的焊接工艺，确保飞行的动力输出稳定可靠。",
    articleUrl: "/动力系统集成学习文档.md",
    articleTitle: "动力系统集成学习文档",
    level: "等级 03: 深度集成",
    progress: 100,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAF9QjV5F3EZKZ1RXoct_lUHhWCzkIRhOYoTAaGUNOXtwG0G9YasFsWX-0qbY9YnvLN28qQpTRWp8NWETblIyif26mEP4V_yScG484_DBljyqOlf6-Nn8OQUo9BKmIG-kxaKVMd5AO_4rudPGjTNk6uvhGPExSBbVb-w77dfrVRf5irJSMvl95mFbZ3Bzg9_7RPDTv47UOGL2auBLB5qewI8uDMrP9bgBiBlJbvqihtA3SIPW899tz4Z0OxXNTl_KM103cs7RoIL6E",
    status: "completed",
    icon: "bolt",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuAF9QjV5F3EZKZ1RXoct_lUHhWCzkIRhOYoTAaGUNOXtwG0G9YasFsWX-0qbY9YnvLN28qQpTRWp8NWETblIyif26mEP4V_yScG484_DBljyqOlf6-Nn8OQUo9BKmIG-kxaKVMd5AO_4rudPGjTNk6uvhGPExSBbVb-w77dfrVRf5irJSMvl95mFbZ3Bzg9_7RPDTv47UOGL2auBLB5qewI8uDMrP9bgBiBlJbvqihtA3SIPW899tz4Z0OxXNTl_KM103cs7RoIL6E",
      heroAlt: "电机焊接",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1oLnXzyEXz",
      videoTitle: "动力系统集成：电机与电调焊接",
      summary: [
        "电机线预上锡是应对大电流导线的必要步骤",
        "螺丝长度检查：严禁触碰电机绕组，防止短路",
        "使用万用表进行绝缘测试是起飞前的最后保障"
      ],
      questions: [
        "如果电机螺丝过长触碰了绕组，通电后会发生什么？",
        "为什么动力系统的焊点需要比信号线焊点更大的热量？"
      ],
      sections: [
        {
          type: "info",
          title: "动力线焊接规范",
          content: "电机线通常较粗，需要更多的热量。焊接前必须对电机线和电调焊盘进行预上锡。注意：电机螺丝长度绝对不能触碰到电机内部的漆包线绕组，否则会造成短路烧毁电调。"
        },
        {
          type: "bento",
          title: "动力组装检查单",
          content: [
            {
              title: "预上锡 (Tinning)",
              description: "给焊盘和线头涂上一层均匀的焊锡，这是实现高质量焊接的关键步骤。",
              icon: "hardware",
              color: "primary"
            },
            {
              title: "绝缘检查",
              description: "使用万用表测量电机线与机架碳纤板之间是否导通，确保无短路风险。",
              icon: "bolt",
              color: "secondary"
            },
            {
              title: "线缆理顺",
              description: "使用胶带或扎带固定电机线，防止在飞行中被螺旋桨割伤。",
              icon: "build",
              color: "primary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "piy-overview",
    number: "06",
    title: "Piy 飞行器导学",
    subtitle: "Piy Python 无人机整体介绍",
    description: "认识 Piy Python 无人机的整体结构、主板布局与核心工作逻辑，建立完整的装机认知。",
    articleUrl: "/Piy无人机组装流程.pdf",
    articleTitle: "Piy无人机组装流程",
    level: "等级 03: 深度集成",
    progress: 100,
    image: "/成品机.jpg",
    status: "completed",
    icon: "rocket_launch",
    content: {
      heroImage: "/成品机.jpg",
      heroAlt: "Piy 无人机整体结构",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1iFn9zyEBa",
      videoTitle: "01_Piy Studio 飞行器整体介绍",
      videos: [
        {
          group: "Piy 飞行器导学",
          title: "Piy 飞行器导学 01",
          url: "https://player.bilibili.com/player.html?bvid=BV1iFn9zyEBa"
        },
        {
          group: "Piy 飞行器导学",
          title: "Piy 飞行器导学 02",
          url: "https://player.bilibili.com/player.html?bvid=BV1vAn9zkEub"
        }
      ],
      summary: [
        "认识机架、飞控、主板、动力、遥控与图传之间的整体关系",
        "先看整体布局，再理解单个部件，装机效率会高很多",
        "主板接口方向与线材路径决定后续调试是否顺手"
      ],
      questions: [
        "为什么装机学习最好先从整体结构认知开始，而不是直接焊接？",
        "你认为哪一个部件最容易在组装初期被装错方向？为什么？"
      ],
      sections: [
        {
          type: "info",
          title: "先建立整体视角",
          content: "Piy Python 无人机不是零件的堆叠，而是一套彼此配合的系统。学习组装时，先看清整机结构、接口方向和功能分区，再进入具体安装，会大幅降低返工率。"
        },
        {
          type: "bento",
          title: "整体认知重点",
          content: [
            {
              title: "结构总览",
              description: "先区分机架、动力、主控、遥控与供电模块的相对位置。",
              icon: "rocket_launch",
              color: "primary"
            },
            {
              title: "主板布局",
              description: "主板接口朝向和安装方向会直接影响走线与后期维护。",
              icon: "memory",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "piy-assembly",
    number: "07",
    title: "Piy 组装实战",
    subtitle: "Piy Python 无人机装配流程",
    description: "按照标准流程完成 Piy Python 无人机的组装准备、部件定位与关键装配检查。",
    articleUrl: "/Piy无人机组装流程.pdf",
    articleTitle: "Piy无人机组装流程",
    level: "等级 03: 深度集成",
    progress: 100,
    image: "/主板.png",
    status: "completed",
    icon: "build",
    content: {
      heroImage: "/主板.png",
      heroAlt: "Piy 无人机主板与装配流程",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1f9nXzUEvd",
      videoTitle: "Piy 组装实战 01",
      videos: [
        {
          group: "Piy 组装实战",
          title: "Piy 组装实战 01",
          url: "https://player.bilibili.com/player.html?bvid=BV1f9nXzUEvd"
        },
        {
          group: "Piy 组装实战",
          title: "Piy 组装实战 02",
          url: "https://player.bilibili.com/player.html?bvid=BV1oLnXzyEXz"
        },
        {
          group: "Piy 组装实战",
          title: "Piy 组装实战 03",
          url: "https://player.bilibili.com/player.html?bvid=BV1dEnXzkEWR"
        }
      ],
      summary: [
        "先定位主板和机架孔位，再做固定与理线，装配会更稳",
        "装机过程中保留可维护空间，比一味压缩结构更重要",
        "每完成一个环节都做一次方向与接口复核"
      ],
      questions: [
        "如果主板安装方向错了，后续最容易连带影响哪些部分？",
        "装配过程中为什么建议边装边检查，而不是全部装完再统一排错？"
      ],
      sections: [
        {
          type: "info",
          title: "流程化装配思维",
          content: "装配不是一口气拧完所有零件，而是按顺序完成定位、固定、走线、检查和复核。流程清晰，后面调试和维护才会轻松。"
        },
        {
          type: "bento",
          title: "装配流程重点",
          content: [
            {
              title: "定位优先",
              description: "先确认主板、飞控、遥控和动力部件的准确安装位置，再开始固定。",
              icon: "architecture",
              color: "primary"
            },
            {
              title: "检查闭环",
              description: "每完成一步就复核一次接口、方向和螺丝长度，避免后面整体返工。",
              icon: "check_circle",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "visual-extension",
    number: "08",
    title: "视觉延伸",
    subtitle: "FPV 图传理论与预留接口",
    description: "学习模拟与数字图传技术，配置摄像头与发射器，实现第一视角飞行。",
    articleUrl: "/FPV图传理论学习文档.md",
    articleTitle: "FPV图传理论学习文档",
    level: "等级 03: 深度集成",
    progress: 100,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCfcssDPtLlCAqf_AQIvISniA7-58ddl41xuHDNlbNuVI4pC6RWG1EHmK85528IWZTn9irDpy0NK_UikTmSaNQpfH1Min85YAgXmaUSwLncf5O5-wZBqAVISp5GkQV79A8zdN9ToCeo2V0G9BQZUa3hEBifMfwq4smpqcYdK9ZaP5LG9NLpbMWqOl5BwLBxhVBdcZQtNiVZIzLXqOe6R23h2Sb6G1l-WJbdQsO7T7Xv7kSoU6NkcitMRMM8jQIjJNIpoEeTflxSEM4",
    status: "completed",
    icon: "videocam",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuCfcssDPtLlCAqf_AQIvISniA7-58ddl41xuHDNlbNuVI4pC6RWG1EHmK85528IWZTn9irDpy0NK_UikTmSaNQpfH1Min85YAgXmaUSwLncf5O5-wZBqAVISp5GkQV79A8zdN9ToCeo2V0G9BQZUa3hEBifMfwq4smpqcYdK9ZaP5LG9NLpbMWqOl5BwLBxhVBdcZQtNiVZIzLXqOe6R23h2Sb6G1l-WJbdQsO7T7Xv7kSoU6NkcitMRMM8jQIjJNIpoEeTflxSEM4",
      heroAlt: "FPV 图传",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1eW411W7aq",
      videoTitle: "FPV 图传理论视频",
      summary: [
        "模拟图传与数字图传的延迟与画质权衡",
        "天线极化方向对信号传输距离的影响",
        "多机飞行时的频道管理与干扰规避"
      ],
      questions: [
        "为什么在没有安装天线的情况下严禁给图传模块通电？",
        "如何通过 OSD 菜单实时监控电池电压？"
      ],
      sections: [
        {
          type: "info",
          title: "图传系统解析",
          content: "图传是飞行员的眼睛。我们将探讨模拟图传的低延迟优势与数字图传的高清体验，并学习如何正确安装天线以获得最大的信号覆盖范围。"
        },
        {
          type: "bento",
          title: "信号优化",
          content: [
            {
              title: "天线极化",
              description: "确保发射端与接收端天线极化方向一致（如均为 LHCP），以减少信号损耗。",
              icon: "signal_cellular_alt",
              color: "primary"
            },
            {
              title: "频道管理",
              description: "学习如何避开干扰频道，在多人飞行时合理分配频点。",
              icon: "videocam",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "3d-printing",
    number: "09",
    title: "3D 打印与工业设计",
    subtitle: "个性化配件定制",
    description: "利用 3D 打印技术设计并制造无人机保护罩、天线支架等个性化配件。",
    articleUrl: "/3D打印与工业设计学习文档.md",
    articleTitle: "3D打印与工业设计学习文档",
    level: "等级 04: 进阶开发",
    progress: 100,
    image: "/飞控3视图.png",
    status: "completed",
    icon: "3d_rotation",
    content: {
      heroImage: "/飞控3视图.png",
      heroAlt: "3D 打印配件",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1vPnHzQEh9",
      videoTitle: "3D 打印与工业设计：个性化配件定制",
      videos: [
        {
          group: "3D 打印",
          title: "3D 打印与工业设计 01",
          url: "https://player.bilibili.com/player.html?bvid=BV1vPnHzQEh9"
        },
        {
          group: "3D 打印",
          title: "个性化配件定制 02",
          url: "https://player.bilibili.com/player.html?bvid=BV1tJnHzrEk3"
        }
      ],
      summary: [
        "TPU 材料在 FPV 保护件中的吸能优势",
        "切片软件中的填充密度与打印强度的关系",
        "工业设计如何提升无人机的空气动力学性能"
      ],
      questions: [
        "为什么摄像头支架通常建议使用柔性材料打印？",
        "如何通过减轻 3D 打印件重量来提升飞行效率？"
      ],
      sections: [
        {
          type: "info",
          title: "快速原型设计",
          content: "无人机在碰撞中容易损坏。通过 3D 打印，你可以随时制造备件。我们将学习使用 TPU 材料打印柔性保护套，这种材料能有效吸收冲击力。"
        },
        {
          type: "bento",
          title: "材料与切片",
          content: [
            {
              title: "TPU 打印技巧",
              description: "降低打印速度，增加回抽距离，确保柔性材料不堵头。",
              icon: "3d_rotation",
              color: "primary"
            },
            {
              title: "结构减重",
              description: "优化填充率 (Infill)，在保证强度的前提下尽可能减轻重量。",
              icon: "architecture",
              color: "secondary"
            }
          ]
        }
      ]
    }
  },
  {
    id: "programming-empowerment",
    number: "10",
    title: "编程赋能",
    subtitle: "ESP32-S3 传感器编程与固件刷写",
    description: "使用 Piy-Python 编写代码控制无人机，学习固件刷写流程，赋予无人机智能灵魂。",
    articleUrl: "/ESP32-S3与Piy-Python学习文档.md",
    articleTitle: "ESP32-S3与Piy-Python学习文档",
    level: "等级 04: 进阶开发",
    progress: 65,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDH-579juyXK9VBwwWg2HbynvPOu3ujVU-e-rjkCTv8_fbt8DVKDe6f60UkJ2NsqOgvt7suIV5zw8zvjUT0w4HkKMpvsXFGgqim3UnD1e7Mfxha4Ui4Nc5fZhPFKMDr5LzdVZW8_M-c3jf7EK7_1PVa6tU48oQ_RHEQQ4IDQNYn7GgJ9-uHuI1p9AIH73zllDkZDwzmj3GyBoOsZqz3K9D0R4fhkCmmL2dOEOt2Jgq4bIlNjEsNk_hVjksNiXL16VORaDoLW7ois2A",
    status: "in-progress",
    icon: "code",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDH-579juyXK9VBwwWg2HbynvPOu3ujVU-e-rjkCTv8_fbt8DVKDe6f60UkJ2NsqOgvt7suIV5zw8zvjUT0w4HkKMpvsXFGgqim3UnD1e7Mfxha4Ui4Nc5fZhPFKMDr5LzdVZW8_M-c3jf7EK7_1PVa6tU48oQ_RHEQQ4IDQNYn7GgJ9-uHuI1p9AIH73zllDkZDwzmj3GyBoOsZqz3K9D0R4fhkCmmL2dOEOt2Jgq4bIlNjEsNk_hVjksNiXL16VORaDoLW7ois2A",
      heroAlt: "ESP32 编程",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1uenXzYEWE",
      videoTitle: "飞行器刷固件教程",
      videos: [
        {
          group: "飞行器",
          title: "飞行器刷固件教程",
          url: "https://player.bilibili.com/player.html?bvid=BV1uenXzYEWE"
        },
        {
          group: "飞行器",
          title: "飞行器程序写入教程",
          url: "https://player.bilibili.com/player.html?bvid=BV12qnXz8EQd"
        },
        {
          group: "遥控器",
          title: "遥控器刷固件教程",
          url: "https://player.bilibili.com/player.html?bvid=BV1ELnRznEsT"
        },
        {
          group: "遥控器",
          title: "遥控器程序写入教程",
          url: "https://player.bilibili.com/player.html?bvid=BV1wMnXznEL6"
        }
      ],
      summary: [
        "ESP32-S3 双核架构支持高速遥测与实时反馈",
        "Piy-Python 简化了底层硬件驱动的编写流程",
        "心跳信号是系统稳定运行的视觉化保障"
      ],
      questions: [
        "为什么在刷写固件前必须拆除螺旋桨？",
        "Piy-Python 相比传统 C++ 编程在无人机开发中有哪些优势？"
      ],
      sections: [
        {
          type: "info",
          title: "模块简介",
          content: "欢迎来到 Piy Studio 实验室。今天我们将从硬件组装转向无人机的大脑。ESP32-S3 不仅仅是一个微控制器，它是一个双核动力源，能够处理高速遥测数据和实时 LED 反馈。我们将使用 Piy-Python 这一直观的语言来驱动它。"
        },
        {
          type: "bento",
          title: "视觉逻辑指南",
          content: [
            {
              title: "心跳信号",
              description: "定义核心循环，告诉系统“我还活着”。该信号在待机期间以 1Hz 的频率脉动。",
              icon: "favorite",
              color: "primary"
            },
            {
              title: "IMU 数据读取",
              description: "实时获取陀螺仪与加速度计数据，为飞行姿态控制提供原始输入。",
              icon: "signal_cellular_alt",
              color: "secondary",
              image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCo4vd5Pt1CMcUfs97NfiXia3ZFXSdqXsOjOsbCl5oKRDkrRjGaiYkE-p55vNTE88c7B2lj6IA_KK2qBTEZ7sXg9jUREvf7bbGB_OrRuAHvKNPBJzr063OQdMZZxCuLJDMh4K9Onh585xHh2XNJoGHyqpgZY0vPPMThrB1z-s3sX3Wlv1TbF4KzYyp7oidp2eKC8D-2XxjBSMZzNqUMn7iVdNwVD7GgKVh2c1VDvvaBwFR16rronwj8YMEK_0crSmkzagaC2IQ1Pxk"
            }
          ]
        },
        {
          type: "code",
          title: "编写心跳逻辑",
          subtitle: "使用 Piy-Python 编写以下代码片段，初始化 LED 库并设置主遥测循环。",
          content: {
            filename: "piy_heartbeat.py",
            code: `import machine
import time
from piy_studio import DroneControl

# 初始化板载 RGB LED
led = machine.Pin(12, machine.Pin.OUT)
drone = DroneControl()

def main():
    print("Piy-Python 系统启动...")
    
    while True:
        # 读取电池电压
        voltage = drone.get_battery_voltage()
        
        if voltage < 3.5:
            # 低电量警告：快速闪烁红色
            led.value(1)
            time.sleep(0.1)
            led.value(0)
            time.sleep(0.1)
        else:
            # 正常心跳：呼吸蓝色
            led.value(1)
            time.sleep(0.5)
            led.value(0)
            time.sleep(0.5)

if __name__ == "__main__":
    main()`
          }
        }
      ]
    }
  },
  {
    id: "outdoor-flight",
    number: "11",
    title: "梦想腾飞",
    subtitle: "户外飞行与操控",
    description: "走出实验室，在广阔的天空下体验飞行的快感，掌握基础飞行技巧与安全规范。",
    articleUrl: "/户外飞行与操控学习文档.md",
    articleTitle: "户外飞行与操控学习文档",
    level: "等级 05: 飞行实践",
    progress: 40,
    image: "/操控起飞.png",
    status: "in-progress",
    icon: "flight_takeoff",
    content: {
      heroImage: "/操控起飞.png",
      heroAlt: "飞行中的无人机",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV1cVnRzREGS",
      videoTitle: "梦想腾飞：户外飞行与操控",
      videos: [
        {
          group: "户外飞行",
          title: "梦想腾飞：户外飞行与操控 01",
          url: "https://player.bilibili.com/player.html?bvid=BV1cVnRzREGS"
        },
        {
          group: "户外飞行",
          title: "梦想腾飞：户外飞行与操控 02",
          url: "https://player.bilibili.com/player.html?bvid=BV1nVnRzREiq"
        }
      ],
      summary: [
        "首飞前的全系统安全检查清单 (Pre-flight Checklist)",
        "失控保护 (Failsafe) 的设置与测试流程",
        "起飞后的悬停测试与基本航线练习"
      ],
      questions: [
        "如果首飞时发现电机转向反了，应该如何修正？",
        "在室内进行动力测试时有哪些必须遵守的安全规范？"
      ],
      sections: [
        {
          type: "info",
          title: "首飞准备",
          content: "首飞应选择开阔、无人的草地。在起飞前，必须进行“起飞前检查单”核对，包括螺旋桨方向、电池电压、图传信号以及失控保护设置。"
        }
      ]
    }
  },
  {
    id: "maintenance",
    number: "12",
    title: "长久守护",
    subtitle: "日常维护与桨叶安装",
    description: "进阶飞行技巧训练，学习事故处理与日常维护，成为一名真正的 FPV 飞行员。",
    articleUrl: "/日常维护与桨叶安装学习文档.md",
    articleTitle: "日常维护与桨叶安装学习文档",
    level: "等级 05: 飞行实践",
    progress: 20,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUHhvAkhNWzlcbGvQ5xGvIUuwIv1g_vlHANDlnK9eqqcguyPFhwDpuWFX4Usa7hWCEv7mWViT8btdKJDf5bf3FwBr3rhKg3WVYM8gCNQpfUKvqTMEMuQOG0STH9Vp1ZOXBdMI7NRo2qeGlDq7Nxc0cssxD2UIPf-bQKcgxhmlZNfAQ4h48Lfjr0kI8XUkywXIHJDxoXvCjbc5qWgKnzfA9aDlsJ9o289ba3CIKBp6U6zGawLP4fHhIR63S1-jjC2ePnNO9e_6wPIY",
    status: "in-progress",
    icon: "build",
    content: {
      heroImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUHhvAkhNWzlcbGvQ5xGvIUuwIv1g_vlHANDlnK9eqqcguyPFhwDpuWFX4Usa7hWCEv7mWViT8btdKJDf5bf3FwBr3rhKg3WVYM8gCNQpfUKvqTMEMuQOG0STH9Vp1ZOXBdMI7NRo2qeGlDq7Nxc0cssxD2UIPf-bQKcgxhmlZNfAQ4h48Lfjr0kI8XUkywXIHJDxoXvCjbc5qWgKnzfA9aDlsJ9o289ba3CIKBp6U6zGawLP4fHhIR63S1-jjC2ePnNO9e_6wPIY",
      heroAlt: "无人机维护",
      videoUrl: "https://player.bilibili.com/player.html?bvid=BV14c411h7SM",
      videoTitle: "无人机维护视频",
      summary: [
        "正反桨 (CW/CCW) 的视觉识别与安装位置",
        "防松螺母的正确紧固力度与检查方法",
        "桨叶动平衡对飞行震动的影响"
      ],
      questions: [
        "如果桨叶装反了，无人机起飞时会表现出什么状态？",
        "为什么每次飞行后都要检查桨叶是否有裂纹？"
      ],
      sections: [
        {
          type: "info",
          title: "螺旋桨安装规范",
          content: "螺旋桨分为正桨 (CW) 和反桨 (CCW)。安装错误会导致无人机无法起飞甚至翻滚。请务必确认桨叶上的标识与电机转向一致，并使用专用扳手紧固螺母，防止飞行中射桨。"
        },
        {
          type: "bento",
          title: "维护检查单",
          content: [
            {
              title: "桨叶检查",
              description: "每次飞行后检查桨叶是否有裂纹或缺口，受损桨叶会引起剧烈振动。",
              icon: "build",
              color: "primary"
            },
            {
              title: "电机清理",
              description: "定期清理电机内部的沙尘和杂物，确保旋转顺畅无阻力。",
              icon: "bolt",
              color: "secondary"
            }
          ]
        }
      ]
    }
  }
];
