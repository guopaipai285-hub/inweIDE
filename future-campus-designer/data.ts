import { Module, Resource, Badge } from './types';

const STYLE_CAROUSEL_IMAGES = {
  wangjingSkyline: new URL('./photo/望京SOHO.jpeg', import.meta.url).href,
  wangjingLandscape: new URL('./photo/望京soho1.jpeg', import.meta.url).href,
  dongtanAerial: new URL('./photo/崇明东滩湿地科研宣教中心1.jpg', import.meta.url).href,
  dongtanWaterscape: new URL('./photo/崇明东滩湿地科研宣教中心2.jpg', import.meta.url).href,
  bambooInterior: new URL('./photo/竹藤馆1.jpg', import.meta.url).href,
  bambooExterior: new URL('./photo/竹藤馆2.jpg', import.meta.url).href,
};

export const CURRICULUM_MODULES: Module[] = [
  {
    id: 'P1',
    phase: '第一阶段：认知与定义',
    title: '从数字孪生到设计语言',
    icon: 'auto_awesome',
    color: 'bg-steam-red',
    duration: '2 课时',
    objectives: [
      '理解数字孪生与“先在电脑里试错”的工程逻辑',
      '认识中国建筑三大流派并形成审美判断',
      '完成小组设计风格定位'
    ],
    deliverables: ['项目小组名单与角色分工', '设计意向单（风格+关键词）'],
    tools: ['TinkerCAD', '案例库'],
    lessons: [
      {
        id: 1,
        title: '从数字孪生到设计语言',
        duration: '45min',
        description: '用真实案例理解“数字孪生”，完成软件初体验与小组启动。',
        segments: [
          {
            id: 'l1-m1',
            title: '导入：看不见的“双胞胎”',
            duration: '10min',
            description: '展示巴黎圣母院火灾与数字化复原案例，引出数字孪生定义。',
            resources: [
              {
                title: '数字孪生对文物保护的意义',
                url: 'https://www.bilibili.com/video/BV1bb411j7bF/?vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              },
              {
                title: '上海智慧城市案例',
                url: 'https://www.bilibili.com/video/av1355184194/?vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              },
              {
                title: '沉浸式探索巴黎圣母院',
                url: 'https://www.bilibili.com/video/BV1nT42167WU/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            qa: {
              question: '数字孪生最核心的价值是什么？',
              options: ['直接施工', '先建模再验证', '只画效果图', '只做手工模型'],
              answerIndex: 1,
              explanation: '数字孪生强调“先在数字世界验证”，再进入实体世界落地。'
            }
          },
          {
            id: 'l1-m2',
            title: '体验：初探 3D 世界（分流）',
            duration: '15min',
            description: '全体使用 TinkerCAD：拖拽一个“盒子”并改变尺寸，理解 3D 空间（X/Y/Z）。',
            resources: [
              {
                title: 'TinkerCAD 入门建模（官网）案例',
                url: 'https://www.tinkercad.com/learn/designs/collection/OSZ5W2BL1W5N51F',
                note: '直接使用官网案例库做课堂演示与练习。'
              }
            ],
            submission: {
              label: '软件初体验记录',
              placeholder: '写下你完成了什么操作（例如：拖拽盒子/改尺寸/旋转视角），以及最难的一步是什么。'
            }
          },
          {
            id: 'l1-m3',
            title: '挑战：三层“积木塔”快建赛',
            duration: '10min',
            description: '用最快速度搭建一个至少 3 层高的积木塔，理解对齐与尺寸控制。',
            game: {
              prompt: '选出“快建积木塔”最关键的操作（多选）',
              options: ['对齐（Align）', '复制（Duplicate）', '随机旋转', '尺寸标注/输入数值'],
              correct: [0, 1, 3],
              explanation: '对齐与复制能显著提速，输入尺寸能保证结构稳定与一致。'
            }
          },
          {
            id: 'l1-m4',
            title: '分组与项目启动',
            duration: '10min',
            description: '发布《校园微更新》任务书；4 人小组分工：项目经理/测量师/建模师/发言人。',
            submission: {
              label: '小组名单与角色分工',
              placeholder: '填入成员姓名 + 角色分工，并写一句你们要改造的校园角落（先写一个候选）。'
            }
          }
        ]
      },
      {
        id: 2,
        title: '中国建筑流派与审美',
        duration: '45min',
        description: '通过“快闪案例 + 连连看游戏 + 深度解析”，完成风格定调与设计意向单。',
        segments: [
          {
            id: 'l2-m1',
            title: '视觉冲击：流派大赏 + 连连看',
            duration: '10min',
            description: '',
            carousel: {
              label: '流派大赏',
              slides: [
                {
                  title: '社会派',
                  subtitle: '望京 SOHO · 城市地标',
                  tags: ['摩天楼', '曲线', '商业'],
                  theme: 'red',
                  image: STYLE_CAROUSEL_IMAGES.wangjingSkyline,
                  imageAlt: '望京SOHO航拍图'
                },
                {
                  title: '社会派',
                  subtitle: '望京 SOHO · 公共景观',
                  tags: ['效率', '城市空间', '人流'],
                  theme: 'red',
                  image: STYLE_CAROUSEL_IMAGES.wangjingLandscape,
                  imageAlt: '望京SOHO景观空间'
                },
                {
                  title: '设计院派',
                  subtitle: '东滩湿地宣教中心 · 航拍',
                  tags: ['公共形象', '秩序', '空间组织'],
                  theme: 'blue',
                  image: STYLE_CAROUSEL_IMAGES.dongtanAerial,
                  imageAlt: '崇明东滩湿地科研宣教中心航拍图'
                },
                {
                  title: '设计院派',
                  subtitle: '东滩湿地宣教中心 · 水岸',
                  tags: ['庄重', '秩序', '公共空间'],
                  theme: 'blue',
                  image: STYLE_CAROUSEL_IMAGES.dongtanWaterscape,
                  imageAlt: '崇明东滩湿地科研宣教中心水岸视角'
                },
                {
                  title: '学院派',
                  subtitle: '扬州园博会国际竹藤馆 · 外部',
                  tags: ['文脉', '材料', '场所精神'],
                  theme: 'green',
                  image: STYLE_CAROUSEL_IMAGES.bambooExterior,
                  imageAlt: '扬州园博会国际竹藤馆外观'
                },
                {
                  title: '学院派',
                  subtitle: '扬州园博会国际竹藤馆 · 内部',
                  tags: ['文脉', '记忆', '材料'],
                  theme: 'green',
                  image: STYLE_CAROUSEL_IMAGES.bambooInterior,
                  imageAlt: '扬州园博会国际竹藤馆内部空间'
                }
              ]
            }
          },
          {
            id: 'l2-m2',
            title: '案例拆解（一）：社会派与地标',
            duration: '10min',
            description: '看看望京 SOHO 的外形，聊一聊它是不是好看、好用、建起来省不省时间。',
            resources: [
              {
                title: '望京SOHO景观设计',
                url: 'https://www.gooood.cn/landscape-design-of-wangjing-soho-china-by-ecoland.htm'
              },
              {
                title: '望京soho 延时摄影',
                url: 'https://www.bilibili.com/video/BV1Et411w7Y8/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            qa: {
              question: '“社会派”常被用来塑造什么？',
              options: ['社区记忆', '商业地标', '古典礼制', '校园作息'],
              answerIndex: 1,
              explanation: '社会派常服务于商业与城市地标需求。'
            }
          },
          {
            id: 'l2-m3',
            title: '案例拆解（二）：学院派与文脉',
            duration: '10min',
            description: '看清华大学建筑设计研究院的文化建筑案例，理解“建筑要有文化故事，也要好用”。',
            resources: [
              {
                title: '清华大学建筑设计研究院',
                url: 'https://www.thad.com.cn/front/page/allWorks?des_type=%E6%96%87%E5%8C%96%E5%BB%BA%E7%AD%91',
                note: '说明：这是清华院“文化建筑”作品总览，可横向对比博物馆/展馆等案例。学习方向：观察建筑如何把“文化表达”与“人流组织、功能分区”结合。'
              },
              {
                title: '扬州园博会国际竹藤馆',
                url: 'https://www.thad.com.cn/front/page/roll_info?id=160958',
                note: '说明：园博会展馆案例强调竹藤材料与曲面空间体验。学习方向：重点看“材料选择（竹藤）-结构实现-参观动线”三者如何互相配合。'
              }
            ],
            qa: {
              question: '“学院派”更强调哪类价值？',
              options: ['流量与热搜', '文脉与记忆', '纯参数效率', '随机拼贴'],
              answerIndex: 1,
              explanation: '学院派常以材料、场所精神与记忆为核心。'
            }
          },
          {
            id: 'l2-m4',
            title: '案例拆解（三）：东滩湿地宣教中心',
            duration: '15min',
            description: '通过东滩湿地宣教中心，理解“建筑—人—环境”怎么互相支持：建筑服务人的学习与参观，也尽量不打扰候鸟和湿地生态。',
            resources: [
              {
                title: '东滩湿地宣教中心（视频案例）- B 站',
                url: 'https://www.bilibili.com/video/BV1S5411T7ms/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '说明：用视频快速看“人怎么进入、怎么观察、怎么离开”这条参观动线。教学引导：先让学生回答“人从哪里走、在哪里停、看到什么自然信息”。'
              },
              {
                title: '东滩湿地宣教中心专题解析 - gooood',
                url: 'https://www.gooood.cn/topic-dongtan-research-and-education-center.htm',
                note: '说明：案例位于崇明东滩湿地区域，强调与芦苇湿地共存、尽量少打扰生态。学习方向：按“建筑空间-人的活动-生态影响”做三栏观察。'
              }
            ],
            submission: {
              label: '看图写三句（这个建筑怎么帮人和环境）',
              placeholder: '按顺序写 3 句：1) 这个地方是谁在用；2) 他们在这里做什么；3) 怎样做才不打扰湿地和鸟类。'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'P2',
    phase: '第二阶段：逆向工程——从现实到数字模型',
    title: '像工程师一样测绘与制图',
    icon: 'straighten',
    color: 'bg-steam-blue',
    duration: '4 课时',
    objectives: [
      '掌握现场测量、安全规范与素材采集',
      '绘制可用于建模的平面/立面草图',
      '完成现状模型骨架与关键细节'
    ],
    deliverables: ['测量记录表', '比例尺草图 JPG', '现状模型（骨架+门窗）'],
    tools: ['激光测距仪', '手机/相机', '方格纸', 'TinkerCAD'],
    lessons: [
      {
        id: 3,
        title: '像工程师一样测绘与制图',
        duration: '45min',
        description: '通过“精度之战 + 校园行走 + 检查前后是否说得通”，完成数据与素材采集。',
        segments: [
          {
            id: 'l3-m1',
            title: '工具技能包：精度之战',
            duration: '10min',
            description: '卷尺 vs 激光测距仪测量耗时与精度对比；安全教育：禁止激光直射眼睛。',
            resources: [
              {
                title: '激光测距仪使用教学（中文）- B 站案例',
                url: 'https://search.bilibili.com/all?keyword=%E6%BF%80%E5%85%89%E6%B5%8B%E8%B7%9D%E4%BB%AA%20%E4%BD%BF%E7%94%A8%20%E6%95%99%E7%A8%8B',
                note: '用于课堂对比实验与安全规范演示。'
              }
            ],
            qa: {
              question: '激光测距仪安全规范中最重要的一条是？',
              options: ['对准同学眼睛更精准', '严禁激光直射眼睛', '越近越不准', '不需要记录数据'],
              answerIndex: 1,
              explanation: '激光直射眼睛有安全风险，必须禁止。'
            }
          },
          {
            id: 'l3-m2',
            title: '摄影技巧：正立面拍摄法',
            duration: '10min',
            description: '蹲下平视拍正立面，为后续贴图/AI 垫图做准备。',
            game: {
              prompt: '哪些做法更适合拍“正立面贴图”（多选）',
              options: ['蹲下平视', '尽量让边缘垂直水平', '随便仰拍', '避免强烈透视'],
              correct: [0, 1, 3],
              explanation: '贴图需要尽量减少透视变形，保持立面正对。'
            }
          },
          {
            id: 'l3-m3',
            title: '校园行走：数据采集计划',
            duration: '15min',
            description: '分组前往目标区域；测量师记录长宽/层高/柱距/台阶高；摄影师拍全景/近景/正立面。',
            submission: {
              label: '测量与拍摄清单（计划版）',
              placeholder: '写下你们要测的 6 个关键尺寸 + 要拍的 6 张照片类型（全景/材质/正立面）。'
            }
          },
          {
            id: 'l3-m4',
            title: '数据回看：前后对不对',
            duration: '10min',
            description: '检查总长度是否等于分段之和；误差超过 5cm 标记“需复测”。',
            submission: {
              label: '测量记录表（复盘版）',
              placeholder: '记录：你们发现了哪些不自洽的数据？需要复测哪些尺寸？'
            }
          }
        ]
      },
      {
        id: 4,
        title: '工程制图——从数据到平面',
        duration: '45min',
        description: '用比例尺把真实世界压扁成可建模图纸，并完成数字化扫描上传。',
        segments: [
          {
            id: 'l4-m1',
            title: '把想法变成图：比例尺的魔法',
            duration: '10min',
            description: '1:50 的意义与换算练习：现实 1m 在纸上是多少？',
            resources: [
              {
                title: '比例尺（知识点）- 百度百科',
                url: 'https://baike.baidu.com/item/%E6%AF%94%E4%BE%8B%E5%B0%BA',
                note: '国内可访问，便于学生课后查阅。'
              }
            ],
            qa: {
              question: '1:50 的比例尺代表什么？',
              options: ['图上 1cm 代表实物 50cm', '图上 1cm 代表实物 1cm', '图上 50cm 代表实物 1cm', '图上 1m 代表实物 50m'],
              answerIndex: 0,
              explanation: '1:50 表示图上 1cm 对应实物 50cm。'
            }
          },
          {
            id: 'l4-m2',
            title: '手绘草图：现状平面图（上半）',
            duration: '15min',
            description: '在方格纸上绘制平面轮廓，标注门/窗/柱子位置，写上关键尺寸。',
            submission: {
              label: '平面草图进度（上半）',
              placeholder: '写下你已经标注的要素（门/窗/柱/台阶）与已录入的尺寸。'
            }
          },
          {
            id: 'l4-m3',
            title: '手绘草图：现状平面图（下半）',
            duration: '10min',
            description: '补齐细节与尺寸；强调“实事求是”，数据造假会导致模型无法闭合。',
            game: {
              prompt: '哪些做法更符合“实事求是”的工程态度（多选）',
              options: ['不确定就标记需复测', '凭感觉补一个数', '记录误差范围', '对照照片核对门窗位置'],
              correct: [0, 2, 3],
              explanation: '工程记录允许不确定，但必须明确标注与复核。'
            }
          },
          {
            id: 'l4-m4',
            title: '数字化准备：拍照扫描并上传',
            duration: '10min',
            description: '用扫描 App/相机拍清晰 JPG，上传至电脑桌面/共享文件夹，准备导入建模。',
            submission: {
              label: '草图 JPG 文件名记录',
              placeholder: '写下你上传的文件名与存放位置（例如：班级共享盘/你的电脑桌面）。'
            }
          }
        ]
      },
      {
        id: 5,
        title: '数字孪生（一）——骨架搭建',
        duration: '45min',
        description: '针对“数据粗糙但要快”的情况，用体块堆砌/减法建模快速还原大场景（目标：LOD 200 体量模型）。',
        segments: [
          {
            id: 'l5-m0',
            title: '兴趣引导：3D 打印对青少年的意义',
            duration: '5min',
            description: '先想清楚“为什么要做 3D 打印”：把想法变成真实物品，并学会用工程方法解决真实问题。',
            resources: [
              {
                title: '3D打印对青少年到底有什么意义？（视频）',
                url: 'https://www.bilibili.com/video/BV1VoHZeiEUQ/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '用 2-3 分钟片段带出“从想法到实物”的成就感。'
              }
            ],
            qa: {
              question: '对你来说，3D 打印最吸引人的一点是？',
              options: ['把脑海里的想法做成真实物品', '只需要看视频不用动手', '越复杂越好不管能不能做出来', '只为了拿高分'],
              answerIndex: 0,
              explanation: '本课程的核心体验就是：把“想法”用工程方法变成“可制造的实物”。'
            },
            game: {
              prompt: '以下哪些属于 3D 打印项目学习的“真实收获”（多选）',
              options: ['把问题拆成步骤', '学会试错和反复改', '只追求外观不管结构', '团队分工协作'],
              correct: [0, 1, 3],
              explanation: '工程项目的收获来自“拆开做—反复改—一起合作”，而不是只看外观。'
            }
          },
          {
            id: 'l5-m1',
            title: '做法选择：体块堆砌 vs 减法建模',
            duration: '10min',
            description: '先选一个“最快能成功”的方法：TinkerCAD 体块堆砌或 TinkerCAD 减法建模（先出体量，再逐步精修）。',
            workflow: {
              storageKey: 'fc-workflow-massing-subtractive',
              prompt: '你的数据很粗糙、但要快速出模型，选哪条路线？',
              options: [
                {
                  id: 'tinkercad_fast',
                  title: '最快：TinkerCAD 体块堆砌',
                  subtitle: '容错高、像堆积木 + 挖洞，适合粗糙数据快速出壳',
                  toolchain: ['TinkerCAD', '导出 STL'],
                  steps: [
                    '先堆出“最大外壳体块”（楼/走廊/教室的大形）。',
                    '用“空心/洞”做减法：挖出中庭、走廊、门窗大洞（位置可粗略）。',
                    '导出 STL，进入后续修改和制作流程。'
                  ],
                  tips: ['粗数据先别追细节：先把体量/高度/开洞做对。', '在 TinkerCAD 里“墙歪一点也能做”，先让学生有成就感。']
                },
                {
                  id: 'tinkercad_subtractive',
                  title: '同样快：TinkerCAD 减法建模',
                  subtitle: '先做大实心块，再用空心盒“套进去”挖出空间',
                  toolchain: ['TinkerCAD', 'Solid + Hole', 'Group'],
                  steps: [
                    '先做一个“大实心盒子”（最大长宽高）。',
                    '做一个更小的“空心盒子（Hole）”，居中对齐后 Group 一次挖空（得到墙体/楼板）。',
                    '做“窗洞块（Hole）”，复制阵列，对齐后一次 Group 批量挖洞。'
                  ],
                  tips: ['别纠结窗洞精确位置：先保证“有洞”，后面再微调。', '先对齐，再复制；最后一次性 Group。']
                }
              ]
            },
            resources: [
              {
                title: '积木搭建课桌（TinkerCAD）教学示范（堆叠1）',
                url: 'https://www.bilibili.com/video/BV15J41167CW?spm_id_from=333.788.videopod.episodes&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '堆叠1：从最基础的积木堆叠开始，适合新手热身。'
              },
              {
                title: '积木搭建课桌（TinkerCAD）教学示范（堆叠2）',
                url: 'https://www.bilibili.com/video/BV15J41167CW?spm_id_from=333.788.videopod.episodes&vd_source=ea3c3e7192d3cf6f43207d4e63977044&p=2',
                note: '堆叠2：积木堆叠做一个课桌，适合“体块堆砌”训练。'
              }
            ],
            qa: {
              question: '为什么粗糙数据更适合“体块/减法建模”？',
              options: ['因为能忽略尺寸', '因为容错高、先出体量再逐步精修', '因为不需要思考', '因为渲染更快'],
              answerIndex: 1,
              explanation: '先把体量与开洞做对，速度快且不易卡在细节里。'
            }
          },
          {
            id: 'l5-m2',
            title: '工程思维：取整与标准化（Rounding）',
            duration: '10min',
            description: '把“3452mm”变成“3500mm”。用模数（100mm/300mm）提升速度与规范性。',
            roundingTrainer: {
              storageKey: 'fc-rounding-trainer-l5',
              title: '取整训练器（输入一次，就能得到建议尺寸）',
              unit: 'mm',
              bases: [100, 300],
              placeholder: '例如：3452mm',
              note: '提示：建筑常用模数 100/300 的倍数，粗测量先对齐模数再建。'
            },
            game: {
              prompt: '下面哪些“取整规则”更合理（多选）',
              options: ['3452mm -> 3500mm', '7820mm -> 8m（≈8000mm）', '门高 2.01m -> 5m', '层高 3.18m -> 3.2m'],
              correct: [0, 1, 3],
              explanation: '取整要“接近真实 + 对齐模数”，不能夸张偏离。'
            }
          },
          {
            id: 'l5-m3',
            title: '减法建模流：Box → Shell → Cut',
            duration: '10min',
            description: '像雕刻家一样做减法：先做最大实体块，再挖空、再挖洞（门窗位置允许粗略）。',
            checklist: {
              storageKey: 'fc-checklist-subtractive-l5',
              title: '减法建模三步走（LOD 200）',
              note: '勾完这些就算“合格体量模型”。',
              items: [
                { id: 'box', text: '已用 Box/体块建立最大长宽高（整体体量已出）。' },
                { id: 'shell', text: '已抽壳 Shell（形成墙/顶/底，厚度取整）。' },
                { id: 'cut_doors', text: '已挖出门洞（大致位置正确）。' },
                { id: 'cut_windows', text: '已挖出窗洞（数量与大致位置正确）。' }
              ]
            },
            submission: {
              label: '建模方法记录',
              placeholder: '写下你选择的路线（体块堆砌/减法建模），以及你完成了哪一步（体块/挖空/挖洞）。'
            }
          },
          {
            id: 'l5-m4',
            title: '成果标准：LOD 200 验收（粗而准）',
            duration: '10min',
            description: '不追细节，只追“空间尺度感”。进教室像真的：大小差不多、门窗大致对、能做光照模拟。',
            checklist: {
              storageKey: 'fc-checklist-lod200-l5',
              title: 'LOD 200 体量模型验收',
              note: '目标：能走动查看、能模拟、能快速修改。',
              items: [
                { id: 'scale_ok', text: '空间尺度感觉正确（走进去不“离谱”）。' },
                { id: 'height_ok', text: '天花/层高大致正确（允许少量误差）。' },
                { id: 'holes_ok', text: '门窗开洞存在且位置大致对（影响光照）。' },
                { id: 'no_details', text: '已刻意忽略细节（踢脚线/门把手/窗框厚度）。' }
              ]
            },
            submission: {
              label: '互查与误差记录',
              placeholder: '写下：你们最大误差大概多少？你们决定用哪些“取整值”统一？（例如：层高统一 3200mm）'
            }
          }
        ]
      },
      {
        id: 6,
        title: '数字孪生（二）——还原真实场景',
        duration: '45min',
        description: '用“开洞 + 贴图”让白模快速变成“像照片的模型”，并保持 LOD 200 的速度优势。',
        segments: [
          {
            id: 'l6-m1',
            title: '挖洞做法：先粗后准（Cut/Boolean）',
            duration: '10min',
            description: '先保证“有洞”，再追位置。用复制阵列快速挖窗洞，避免逐个画草图。 ',
            resources: [
              {
                title: 'TinkerCAD：Hole/Group 布尔开洞（教学示范）',
                url: 'https://www.bilibili.com/video/BV1bE411M7wm/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: 'Hole + Group 一步开洞，适合课堂直接演示。'
              },
              {
                title: '搭建房子 + 挖洞（TinkerCAD）教学示范',
                url: 'https://www.bilibili.com/video/BV1rJ411t7w2?spm_id_from=333.788.videopod.episodes&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '对应“搭建房子并挖洞”的完整示范。'
              }
            ],
            game: {
              prompt: '哪些属于“布尔运算”的典型用途（多选）',
              options: ['挖门洞/窗洞', '把两块体合并成一体', '随机上色', '删掉测量数据'],
              correct: [0, 1],
              explanation: '布尔运算解决“加/减/交”的实体关系。'
            }
          },
          {
            id: 'l6-m2',
            title: '窗洞批量复制：阵列思维',
            duration: '10min',
            description: '把一个“窗洞块”复制成一排，再整体对齐推进墙体，一次切除。',
            game: {
              prompt: '快速挖一排窗洞的更优做法是？（多选）',
              options: ['做一个窗洞块，复制/阵列', '一个窗一个窗手画草图', '先对齐再切除', '随便摆位置靠运气'],
              correct: [0, 2],
              explanation: '阵列 + 对齐能显著提速并减少出错。'
            },
            submission: {
              label: '窗洞阵列记录',
              placeholder: '写下：你做了几排窗洞？窗洞的间距你用什么方式统一（取整/模数）？'
            }
          },
          {
            id: 'l6-m3',
            title: '贴图加速：照片让白模“秒变真实”',
            duration: '15min',
            description: '细节不建模，用“颜色逼近 + 参考照片对照”做视觉跃迁：白模 → “像真实场景”。',
            resources: [
              {
                title: '十分钟带你建成精致房屋场景模型~（视频）',
                url: 'https://www.bilibili.com/video/BV1KZ1yBHE2k?spm_id_from=333.788.videopod.sections&vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '替换案例：更直观展示“快速做出像样场景”的方法。'
              }
            ],
            qa: {
              question: '材质/外观还原最主要服务于什么？',
              options: ['让模型更卡通', '帮助对照真实场景与方案表达', '替代测量数据', '让文件更大'],
              answerIndex: 1,
              explanation: '材质/外观帮助“看起来像”，也便于后续 AI 垫图与方案沟通。'
            }
          },
          {
            id: 'l6-m4',
            title: '里程碑验收：LOD 200 + 贴图完成',
            duration: '10min',
            description: '左边现场照片，右边模型截图：体量像、门窗像、贴图像，就够了（细节不追）。',
            checklist: {
              storageKey: 'fc-checklist-lod200-l6',
              title: '本课验收（快速产出）',
              note: '如果时间不够：优先门窗开洞，其次贴图。细节最后。',
              items: [
                { id: 'holes_done', text: '门窗开洞完成（能影响光照/通风判断）。' },
                { id: 'texture_done', text: '至少贴了 2 张现场照片材质（墙面/地面）。' },
                { id: 'massing_ok', text: '体量尺度仍然合理（没有越改越离谱）。' }
              ]
            },
            submission: {
              label: '验收截图与一句总结',
              placeholder: '粘贴/记录你的模型截图文件名，并写一句话总结“最像的一点”和“最需要改的一点”。'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'P3',
    phase: '第三阶段：智能分析与痛点挖掘',
    title: '用 AI 找到真实问题',
    icon: 'psychology',
    color: 'bg-steam-yellow',
    duration: '2 课时',
    objectives: ['学会 Prompt 工程', '完成 AI 找问题并挑出重点', '形成《现状问题总结单》'],
    deliverables: ['现状问题总结单（单页）', '三条核心问题清单'],
    tools: ['ChatGPT Vision / 场景分析 AI', '截图素材', '角色卡'],
    lessons: [
      {
        id: 7,
        title: '用 AI 找到真实问题',
        duration: '45min',
        description: '用更清楚的提问方式让 AI 说出有用结论，并学会检查对不对再选重点。',
        segments: [
          {
            id: 'l7-m1',
            title: '喂养 AI：Prompt 工程',
            duration: '10min',
            description: '对比“错误提问 vs 正确提问”，加入角色设定、地点、时间和要看的几个方面。',
            qa: {
              question: '更专业的 Prompt 通常需要包含哪些信息？',
              options: ['角色设定/专业身份', '地点与朝向', '时间与季节', '越短越好不需要细节'],
              answerIndex: 0,
              explanation: '专业 Prompt 往往包含角色、环境条件与任务边界；并非越短越好。'
            }
          },
          {
            id: 'l7-m2',
            title: '试着找问题：上传截图并提取关键词',
            duration: '15min',
            description: '上传模型截图/现场照片到 AI；提取“眩光/热岛/积水风险”等关键词。',
            actions: [
              {
                label: '进入IDE',
                href: 'http://127.0.0.1:5173/',
                variant: 'ide'
              }
            ],
            submission: {
              label: 'AI 回复关键词摘录',
              placeholder: '复制 6-10 个关键词，并写一句“AI 的结论是否符合你在学校的体验”。'
            }
          },
          {
            id: 'l7-m3',
            title: '检查再挑重点：AI 说的对吗？',
            duration: '10min',
            description: '结合生活经验与现场观察，判断哪些是“真知灼见”，哪些可能是“瞎编”。',
            game: {
              prompt: '哪些属于“可验证”的 AI 结论（多选）',
              options: ['西晒眩光明显', '通风受阻', '同学星座导致拥堵', '地面容易积水'],
              correct: [0, 1, 3],
              explanation: '物理环境结论可以用观察/数据验证；星座与拥堵无关。'
            }
          },
          {
            id: 'l7-m4',
            title: '结论：确认 3 个核心问题',
            duration: '10min',
            description: '把问题写成可解决的句子：热（西晒）/挤（动线）/丑（材质色彩）。',
            submission: {
              label: '三条核心问题',
              placeholder: '写下 3 条可落地的问题描述（每条一句话）。'
            }
          }
        ]
      },
      {
        id: 8,
        title: '以人为本——调研与总结报告',
        duration: '45min',
        description: '角色扮演访谈 + 单页问题总结单 + 1 分钟汇报。',
        segments: [
          {
            id: 'l8-m1',
            title: '换位思考：角色扮演调研',
            duration: '15min',
            description: '先看“4个更专业的校园更新案例”，再用三步提问法：谁在用？哪里不方便？怎么改更好？',
            resources: [
              {
                title: '4个更专业的校园更新案例',
                url: 'https://www.bilibili.com/video/BV1mjRAYcEnp/?vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '先说“我们不急着画图，先看别人怎么改校园”；再问“这个改造帮到了谁”；最后追问“如果放在我们学校，最先改哪一处”。学习方向：把“感觉不舒服”改写成“可执行的问题句”。'
              }
            ],
            game: {
              prompt: '把反馈归类到“热/挤/丑”（多选）',
              options: ['下午太晒', '没有座位', '色彩单调', '手机没电'],
              correct: [0, 1, 2],
              explanation: '热、挤、丑是空间体验问题；手机没电不是空间痛点。'
            }
          },
          {
            id: 'l8-m2',
            title: '报告撰写：现状诊断书（模板）',
            duration: '10min',
            description: '单页结构：现状照片 + AI 分析要点 + 用户痛点 + 结论。',
            qa: {
              question: '诊断报告中最不能缺少的是？',
              options: ['证据（照片/数据/访谈）', '花哨封面', '随机表情', '越多页越好'],
              answerIndex: 0,
              explanation: '报告的说服力来自证据，而不是装饰。'
            }
          },
          {
            id: 'l8-m3',
            title: '报告提交：单页完成',
            duration: '10min',
            description: '把本组“证据 + 结论”写完整，准备 1 分钟汇报。',
            submission: {
              label: '单页诊断报告要点',
              placeholder: '写下：1) 现状一句话 2) AI 结论 3) 访谈痛点 4) 改造方向。'
            }
          },
          {
            id: 'l8-m4',
            title: '汇报路演：1 分钟陈述',
            duration: '10min',
            description: '每组 1 分钟说明“为什么要改造这里”。',
            submission: {
              label: '1 分钟汇报稿',
              placeholder: '写 6 句话以内：问题是什么？证据是什么？你们要怎么改？'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'P4',
    phase: '第四阶段：AI 反复修改与设计做细',
    title: '从灵感到可行方案',
    icon: 'auto_fix_high',
    color: 'bg-steam-green',
    duration: '3 课时',
    objectives: ['掌握图生图反复改', '完成能不能做检查', '建立改造方案模型'],
    deliverables: ['AI 方案图 8 张', '元素清单', 'V2 改造模型'],
    tools: ['AI 提示词生图', '混元 3D 建模', 'TinkerCAD'],
    lessons: [
      {
        id: 9,
        title: '从灵感到可行方案',
        duration: '45min',
        description: '不背难词，直接勾选关键词生成提示词，跑图后圈重点并选出主图。',
        segments: [
          {
            id: 'l9-m1',
            title: '一步到位：勾选词语自动生成提示词',
            duration: '15min',
            description: '每栏勾选 1-2 个词，系统自动拼成完整提示词；不用手写长句也能开始跑图。',
            promptBuilder: {
              storageKey: 'fc-prompt-builder-l9',
              title: '勾一勾，自动生成建筑提示词',
              note: '先选词，再点“一键复制”，粘贴到 IDE 跑图。',
              ideUrl: 'http://127.0.0.1:3000/',
              groups: [
                {
                  id: 'scene',
                  label: '改造地点',
                  options: ['校园入口', '教学楼走廊', '图书角', '操场边休息区', '湿地科普步道']
                },
                {
                  id: 'style',
                  label: '整体风格',
                  options: ['真实校园照片感', '现代简洁', '自然生态', '温暖木质', '明亮友好']
                },
                {
                  id: 'materials',
                  label: '主要材料（可多选）',
                  multiple: true,
                  options: ['木材', '钢结构', '玻璃', '透水砖', '竹藤', '绿植']
                },
                {
                  id: 'lighting',
                  label: '时间与光线',
                  options: ['上午自然光', '下午柔光', '阴天均匀光', '傍晚暖光']
                },
                {
                  id: 'function',
                  label: '要解决的功能（可多选）',
                  multiple: true,
                  options: ['遮阳避雨', '休息座椅', '导视标识', '无障碍通行', '观察自然']
                },
                {
                  id: 'camera',
                  label: '镜头视角',
                  options: ['人眼视角', '俯视全景', '近景看细节']
                }
              ]
            },
            resources: [
              {
                title: '别再乱写描述了！AI绘画专业级提示词公式',
                url: 'https://www.bilibili.com/video/BV11BVrzyEBb/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ]
          },
          {
            id: 'l9-m2',
            title: '跑图实践：复制提示词并生成图片',
            duration: '10min',
            description: '把生成的提示词粘贴到 IDE 跑图，上传你们最满意的 2-4 张结果图。',
            actions: [
              { label: '打开 IDE 跑图', href: 'http://127.0.0.1:3000/', variant: 'ide' }
            ],
            submission: {
              label: '本组跑图记录（可选）',
              placeholder: '写一句：你们用了哪组关键词，最满意的是第几张图。'
            }
          },
          {
            id: 'l9-m3',
            title: '圈出重点：上传图片后直接画圈标注',
            duration: '10min',
            description: '把 AI 图或本地图片上传进来，用画笔圈出“想保留的亮点”。',
            imageAnnotator: {
              storageKey: 'fc-image-annotator-l9',
              title: '图片圈画板（圈出保留亮点）',
              note: '支持上传图片、圈画标注、清除标注、下载标注图。'
            },
            submission: {
              label: '圈画结论',
              placeholder: '写 3 个你圈出来的亮点（例如：遮阳棚、座椅、绿化带）。'
            }
          },
          {
            id: 'l9-m4',
            title: '选出主图：说明为什么选它',
            duration: '10min',
            description: '每组选一张最想继续做的主图，用最简单的话说清“好在哪里、能不能做”。',
            submission: {
              label: '我们选中的主图（写图号）',
              placeholder: '写 3 句：1) 选了哪张图；2) 这张图哪里好；3) 为什么我们做得出来。'
            }
          }
        ]
      },
      {
        id: 10,
        title: '大家一起想办法并检查能不能做',
        duration: '45min',
        description: '全班找茬，挑出能做的元素，并写清模型怎么做的步骤。',
        segments: [
          {
            id: 'l10-m1',
            title: '找茬大会：AI 的幻觉',
            duration: '15min',
            description: '投影 AI 美图，全班一起找 bug：无支撑屋顶、楼梯通向空气、树长在混凝土里。',
            game: {
              prompt: '哪些更可能属于 AI 幻觉/不可落地（多选）',
              options: ['悬空屋顶没有柱子', '标准尺寸座椅', '植物违背重力漂浮', '可落地格栅遮阳棚'],
              correct: [0, 2],
              explanation: '结构与重力必须成立，否则无法施工/制造。'
            }
          },
          {
            id: 'l10-m2',
            title: '元素提取：取其精华',
            duration: '10min',
            description: '把图片上传到画板里，圈出你们想保留的设计点（例如长椅、遮阳、绿化）。',
            imageAnnotator: {
              storageKey: 'fc-image-annotator-l10',
              title: '上传图片并圈出保留点',
              note: '圈完后可下载图片，直接作为汇报页素材。'
            },
            submission: {
              label: '我们要保留的设计点',
              placeholder: '写 3-5 条：每条都用“保留什么 + 为什么”来写。'
            }
          },
          {
            id: 'l10-m3',
            title: '转化策略：怎么建？',
            duration: '10min',
            description: '讨论怎么在软件里做出来：先画轮廓、再拉伸、再切割，哪种最快最稳。',
            qa: {
              question: '要做弧形长椅，哪种做法更靠谱？',
              options: ['先画轮廓，再拉出形状', '随便拉一个方块', '只换颜色就算完成', '把细节全删掉'],
              answerIndex: 0,
              explanation: '先画轮廓再建形状，更容易做出准确、能落地的弧形。'
            }
          },
          {
            id: 'l10-m4',
            title: '建模计划提交',
            duration: '10min',
            description: '把元素分配到成员：谁做长椅/谁做遮阳棚/谁做绿化与配景。',
            submission: {
              label: '建模分工与时间表',
              placeholder: '写下本课后你们的分工（至少 3 项）与预计完成时间。'
            }
          }
        ]
      },
      {
        id: 11,
        title: '设计重构——新方案建模',
        duration: '45min',
        description: '版本管理另存为 V2，进行深度建模，并做人体工学自检。',
        segments: [
          {
            id: 'l11-m1',
            title: '版本管理：另存为 V2',
            duration: '10min',
            description: '另存文件，保留骨架，清理旧门窗，准备改造建模。',
            qa: {
              question: '为什么要“另存为 V2”而不是直接改原文件？',
              options: ['为了让文件更乱', '为了可回滚与对比版本', '因为老师要求凑数', '因为原文件不能打开'],
              answerIndex: 1,
              explanation: '版本管理保证可回滚、可对比，减少返工风险。'
            }
          },
          {
            id: 'l11-m2',
            title: '混元 3D：快速把想法变成模型',
            duration: '15min',
            description: '使用混元 3D 或 TinkerCAD 对关键部件进行快速建模。',
            resources: [
              {
                title: '混元 3D 建模（建筑改造案例）- B 站搜索',
                url: 'https://search.bilibili.com/all?keyword=%E6%B7%B7%E5%85%83%203D%20%E5%BB%BA%E7%AD%91%20%E6%94%B9%E9%80%A0%20%E5%BB%BA%E6%A8%A1',
                note: '用于“文生3D/图生3D/快速建模”的课堂示范，并贴近课程案例场景。'
              }
            ],
            submission: {
              label: '关键部件建模进度',
              placeholder: '写下你用混元 3D 或 TinkerCAD 做了哪个关键部件（遮阳棚/座椅/绿化），以及你用的方式（提示词/体块/挖洞）。'
            }
          },
          {
            id: 'l11-m3',
            title: '深度建模（下）：连接关系与可打印性',
            duration: '10min',
            description: '检查连接处是否有厚度/支撑；考虑拆分打印与拼装方式。',
            game: {
              prompt: '为了“可打印/可组装”，哪些做法更合理（多选）',
              options: ['把超大模型拆分成可打印部件', '所有部件都做成薄片', '保留插接/定位结构', '忽略打印方向'],
              correct: [0, 2],
              explanation: '拆分与定位结构能提升打印成功率与装配效率。'
            }
          },
          {
            id: 'l11-m4',
            title: '人机工程自检：导入 1.7m 人偶',
            duration: '10min',
            description: '检查座面高度约 45cm、通道宽度能否并排通行。',
            qa: {
              question: '校园座椅适合的座面高度通常在？',
              options: ['20cm', '45cm 左右', '90cm', '150cm'],
              answerIndex: 1,
              explanation: '约 45cm 更符合大多数人的坐姿舒适区。'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'P5',
    phase: '第五阶段：实体制造与场景营造',
    title: '3D打印和实物呈现',
    icon: 'precision_manufacturing',
    color: 'bg-steam-blue',
    duration: '4 课时',
    objectives: ['完成 STL 导出与切片', '完成打印与后处理', '完成上色与配景'],
    deliverables: ['STL + G-code', '打印实体', '实体沙盘'],
    tools: ['拓竹切片（Bambu Studio）', 'FDM 3D 打印机', '丙烯颜料/草粉'],
    lessons: [
      {
        id: 12,
        title: '3D打印和实物呈现',
        duration: '45min',
        description: '模型体检（封闭实体）→ STL 导出 → 切片与支撑决策 → 上机准备。',
        segments: [
          {
            id: 'l12-m1',
            title: '模型体检：水密性检查',
            duration: '10min',
            description: '理解 3D 打印必须是封闭实体；检查破面/非封闭。',
            qa: {
              question: 'FDM 3D 打印模型最基本的要求之一是？',
              options: ['必须彩色', '必须封闭实体（无破面）', '必须很薄', '必须有动画'],
              answerIndex: 1,
              explanation: '非封闭模型会导致切片失败或生成错误路径。'
            }
          },
          {
            id: 'l12-m2',
            title: '拓竹切片：支撑与方向',
            duration: '15min',
            description: '层高 0.2mm，填充 15%-20%；判断横打/竖打与支撑位置。',
            resources: [
              {
                title: '3D打印4S核心特点',
                url: 'https://www.bilibili.com/video/BV1mRche8E5v?spm_id_from=333.788.videopod.sections&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              },
              {
                title: 'Bambu Studio模型摆放和切片',
                url: 'https://www.bilibili.com/video/BV1udwTeiEYR?spm_id_from=333.788.videopod.sections&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            game: {
              prompt: '哪些切片设置更适合课堂快速打印（多选）',
              options: ['层高 0.2mm', '填充 15%-20%', '把速度拉到极限', '必要时添加支撑'],
              correct: [0, 1, 3],
              explanation: '课堂打印追求稳定与效率的平衡，而不是极限参数。'
            }
          },
          {
            id: 'l12-m3',
            title: '预览检查：打印路线和容易出错的地方',
            duration: '10min',
            description: '拖动预览进度条，观察悬空区域、支撑接触面与薄壁位置。',
            submission: {
              label: '切片风险点记录',
              placeholder: '写下你发现的 2 个风险点（悬空/薄壁/支撑难拆）与 2 个对应修改办法。'
            }
          },
          {
            id: 'l12-m4',
            title: '上机准备：打印参数卡',
            duration: '10min',
            description: '记录层高/填充/支撑/打印方向/预计时间；导出 G-code。',
            submission: {
              label: '打印参数卡',
              placeholder: '写下：层高、填充率、支撑开关、打印方向、预计打印时长。'
            }
          }
        ]
      },
      {
        id: 13,
        title: '后处理工艺——打磨与组装',
        duration: '45min',
        description: '拆除支撑、打磨层纹、胶水组装，体验工匠精神与安全规范。',
        segments: [
          {
            id: 'l13-m1',
            title: '安全第一：工具规范',
            duration: '10min',
            description: '水口钳剪支撑不伤表面；砂纸打磨方向与力度。',
            qa: {
              question: '拆除支撑时最重要的要求是？',
              options: ['速度越快越好', '注意安全与保护手部', '不用工具', '无需打磨'],
              answerIndex: 1,
              explanation: '安全与保护模型表面同等重要。'
            }
          },
          {
            id: 'l13-m2',
            title: '拆弹专家：去除支撑',
            duration: '15min',
            description: '小心拆除支撑材料，避免撕裂/崩角；必要时分步剪除。',
            resources: [
              {
                title: '3D打印支撑去除！',
                url: 'https://www.bilibili.com/video/BV1KshYzPEVi?spm_id_from=333.788.videopod.sections&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            submission: {
              label: '支撑拆除记录',
              placeholder: '写下你最难拆的一处支撑位置，以及你用的解决方法。'
            }
          },
          {
            id: 'l13-m3',
            title: '表面处理：打磨层纹',
            duration: '10min',
            description: '从粗到细砂纸逐级打磨，减少层纹与毛刺。',
            game: {
              prompt: '哪些做法更能让表面更平整（多选）',
              options: ['逐级更换更细砂纸', '只用最粗砂纸猛磨', '沿同一方向轻磨', '不打磨直接上色'],
              correct: [0, 2],
              explanation: '逐级与轻磨更容易获得均匀表面。'
            }
          },
          {
            id: 'l13-m4',
            title: '拼装时刻：组装与补土',
            duration: '10min',
            description: '用 UHU/热熔胶拼装分件；缝隙用补土填平。',
            submission: {
              label: '组装清单',
              placeholder: '记录：哪些部件需要拼装？你们的定位/插接方式是什么？'
            }
          }
        ]
      },
      {
        id: 14,
        title: '场景营造（一）——色彩与质感',
        duration: '45min',
        description: '学习平涂和干扫两步上色法，让模型更清楚、更有层次。',
        segments: [
          {
            id: 'l14-m1',
            title: '技法演示：平涂、干扫',
            duration: '10min',
            description: '先平涂打底色，再用干扫让边角和纹理更明显。',
            resources: [
              {
                title: '3D打印丙烯马克笔上色方法',
                url: 'https://www.bilibili.com/video/BV1J24y1f78B?spm_id_from=333.788.recommend_more_video.0&trackid=web_related_0.router-related-2481894-htv68.1771388534147.29&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              },
              {
                title: '什么是干扫？干扫经验分享',
                url: 'https://www.bilibili.com/video/BV1WV4y1t7S3/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            qa: {
              question: '上色时，先做哪一步更合适？',
              options: ['先平涂打底色', '先干扫高光', '先贴树和草', '先混很多颜色'],
              answerIndex: 0,
              explanation: '先把底色刷均匀，再做干扫，效果更稳定。'
            }
          },
          {
            id: 'l14-m2',
            title: '配色决策：主色与辅色',
            duration: '10min',
            description: '确定木质/砖墙/金属的主色与阴影色，避免荧光色破坏真实感。',
            game: {
              prompt: '哪些更适合“木质遮阳棚”配色（多选）',
              options: ['原木色', '深棕色', '荧光粉', '灰褐色'],
              correct: [0, 1, 3],
              explanation: '自然色系更接近木材真实质感。'
            }
          },
          {
            id: 'l14-m3',
            title: '沉浸式涂装（上）：底色与分区',
            duration: '15min',
            description: '先把大分区底色刷均匀，再处理细节。',
            submission: {
              label: '上色进度（底色）',
              placeholder: '记录你完成的底色分区（木/砖/地面），以及最想加强的一个质感。'
            }
          },
          {
            id: 'l14-m4',
            title: '沉浸式涂装（下）：干扫增强质感',
            duration: '10min',
            description: '用干扫轻轻带过边角和凸起处，让细节更清楚。',
            submission: {
              label: '质感增强记录',
              placeholder: '写下你干扫了哪些位置（边角/纹理），前后有什么变化。'
            }
          }
        ]
      },
      {
        id: 15,
        title: '场景营造（二）——环境与配景',
        duration: '45min',
        description: '优先用半成品草皮、灌木和小树快速布景，再补充简单道具。',
        segments: [
          {
            id: 'l15-m1',
            title: '微缩绿化：半成品草皮与树木',
            duration: '10min',
            description: '用成品草皮、成品灌木和成品小树快速完成绿化，降低制作难度。',
            resources: [
              {
                title: '简易配套景观模型制作',
                url: 'https://www.bilibili.com/video/BV1s3411y7RK/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              },
              {
                title: '废纸箱手工DIY制作校园模型（案例）',
                url: 'https://www.bilibili.com/video/BV1Dp421m7Wt/?spm_id_from=333.337.search-card.all.click&vd_source=ea3c3e7192d3cf6f43207d4e63977044'
              }
            ],
            qa: {
              question: '课堂里想快速做出绿化效果，哪种做法更合适？',
              options: ['用半成品草皮和小树直接布置', '从零开始做每一根草', '只画在纸上不摆模型', '先不上绿化'],
              answerIndex: 0,
              explanation: '半成品材料更快、更稳，适合课堂时间。'
            }
          },
          {
            id: 'l15-m2',
            title: '讲故事的细节：氛围道具',
            duration: '15min',
            description: '用粘土捏人物/书本/水杯等，让空间“有人在使用”。',
            game: {
              prompt: '哪些配景更能增强“校园生活感”（多选）',
              options: ['人物', '书包与书本', '水杯', '机床零件'],
              correct: [0, 1, 2],
              explanation: '生活化道具让空间故事更真实。'
            }
          },
          {
            id: 'l15-m3',
            title: '最终总装：固定到底板',
            duration: '10min',
            description: '将模型固定在底板上，检查稳定性与整体构图。',
            submission: {
              label: '总装清单',
              placeholder: '写下你们固定了哪些部件，以及如何防止晃动/脱落。'
            }
          },
          {
            id: 'l15-m4',
            title: '完工验收：场地清理与垃圾分类',
            duration: '10min',
            description: '工具归位、桌面清洁、垃圾分类，把收尾工作全部做完。',
            submission: {
              label: '清理完成确认',
              placeholder: '写下你归位了哪些工具，并记录你们的垃圾分类做法。'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'P6',
    phase: '第六阶段：成果发布',
    title: '未来发布会',
    icon: 'campaign',
    color: 'bg-steam-red',
    duration: '1 课时',
    objectives: ['完成路演与展示', '从多个方面打分', '完成课程总结'],
    deliverables: ['展台布展清单', '路演讲稿要点', '评审反馈与反思'],
    tools: ['PPT', '展板', '实体沙盘'],
    lessons: [
      {
        id: 16,
        title: '未来发布会',
        duration: '45min',
        description: '按模板完成“虚拟展板”，再用30秒讲清方案，并完成互评与定稿提交。',
        segments: [
          {
            id: 'l16-m1',
            title: '第1步：填好虚拟展板（文字 + 图片）',
            duration: '15min',
            description: '按模板填 4 句话，再上传 3 张图（现状/方案/成果），先把展板做出来。',
            resources: [
              {
                title: '上海市实验学校校园更新',
                url: 'https://www.bilibili.com/video/BV1cr4y187F6/?vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '案例看点：先看“问题是什么”，再看“他们怎么改”，最后看“改完后学生体验有没有更好”。'
              },
              {
                title: '4个更专业的校园更新案例',
                url: 'https://www.bilibili.com/video/BV1mjRAYcEnp/?vd_source=ea3c3e7192d3cf6f43207d4e63977044',
                note: '先借鉴别人的做法，再改成你们学校能落地的版本。'
              }
            ],
            exhibitBoard: {
              storageKey: 'fc-exhibit-board-l16',
              title: '虚拟展板模板（填完即可展示）',
              note: '建议每句不超过 20 个字：短句更容易讲清楚。',
              imageSlots: [
                { id: 'before', label: '现状照片', hint: '上传改造前现场照片' },
                { id: 'plan', label: '方案草图', hint: '上传你们的方案图' },
                { id: 'result', label: '成果照片', hint: '上传模型或实物照片' }
              ]
            }
          },
          {
            id: 'l16-m2',
            title: '第2步：练30秒讲解（照着说）',
            duration: '10min',
            description: '用“问题—办法—好处”三句模板练习口头介绍。',
            submission: {
              label: '30秒讲解稿（3句）',
              placeholder: '第1句：我们发现...；第2句：我们打算...；第3句：改完后...。'
            }
          },
          {
            id: 'l16-m3',
            title: '第3步：互评打分（1优点+1建议）',
            duration: '10min',
            description: '两组互看展板，每组写“1条做得好 + 1条可改进”。',
            submission: {
              label: '互评反馈（对他组）',
              placeholder: '写下：1) 我最喜欢你们的... 2) 我建议你们再改...。'
            }
          },
          {
            id: 'l16-m4',
            title: '第4步：定稿提交',
            duration: '10min',
            description: '按清单检查后提交：标题、三段文字、三张图片都完整。',
            checklist: {
              storageKey: 'fc-checklist-l16-final-board',
              title: '定稿前检查清单',
              note: '只要 5 项都打勾，就可以提交虚拟展板。',
              items: [
                { id: 'title_done', text: '项目名称已填写（看得懂）。' },
                { id: 'problem_done', text: '问题描述已填写（不是空话）。' },
                { id: 'solution_done', text: '改造办法已填写（能执行）。' },
                { id: 'impact_done', text: '改造好处已填写（对谁更好）。' },
                { id: 'images_done', text: '已上传 3 张图（现状/方案/成果）。' }
              ]
            }
          }
        ]
      }
    ]
  }
];

export const TOOLBOX: Resource[] = [
  { name: 'TinkerCAD（官网）', url: 'https://www.tinkercad.com/', category: '3D', description: '小学组积木式建模，入门友好。' },
  { name: 'AI 提示词生图（课程 IDE）', url: 'http://127.0.0.1:3000/', category: 'AI', description: '直接进入课程 IDE，粘贴提示词并生成方案图。' },
  { name: '混元 3D（腾讯官网）', url: 'https://3d.hunyuan.tencent.com/', category: 'AI', description: '腾讯混元 3D 官网，进行文生3D/图生3D。' },
  { name: '拓竹切片（官网）', url: 'https://bambulab.com/zh-cn', category: '3D', description: '拓竹官网，查看 Bambu Studio 与设备资料。' },
  { name: '摄影测量/贴图', url: '#', category: 'Measurement', description: '多角度拍摄，辅助还原材质与建模参考。' },
  { name: '建筑案例（望京SOHO/东滩/竹藤馆）', url: 'https://search.bilibili.com/all?keyword=%E6%9C%9B%E4%BA%ACSOHO%20%E5%B4%87%E6%98%8E%E4%B8%9C%E6%BB%A9%20%E7%AB%B9%E8%97%A4%E9%A6%86%20%E5%BB%BA%E7%AD%91%20%E6%A1%88%E4%BE%8B', category: 'Reference', description: '用于课件同款案例拆解（社会派/学院派/设计院派，可筛选 3-5 分钟片段）。' },
];

export const BADGES: Badge[] = [
  { id: 'b1', name: '实事求是', icon: 'fact_check', color: 'text-steam-blue', image: '/badges/badge-1.png', unlocked: true, description: '完成测绘与数据自洽复盘' },
  { id: 'b2', name: 'AI找问题小能手', icon: 'psychology', color: 'text-steam-red', image: '/badges/badge-2.png', unlocked: true, description: '完成 AI 环境分析与筛选' },
  { id: 'b3', name: '制造工匠', icon: 'precision_manufacturing', color: 'text-steam-yellow', image: '/badges/badge-3.png', unlocked: false, description: '完成 3D 打印与后处理' },
  { id: 'b4', name: '发布会讲述者', icon: 'campaign', color: 'text-steam-green', image: '/badges/badge-4.png', unlocked: false, description: '完成成果路演展示' },
];
