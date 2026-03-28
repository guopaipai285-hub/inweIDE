import { CourseConfig, CourseVisibility } from '../../types/course';

export const hexapodRobotCourse: CourseConfig = {
  id: '2',
  title: '六足机器人',
  category: '机器人工程',
  description: '通过设计和制作六足机器人，学习仿生学、机械结构、电子控制等知识',
  image: '/六足机器人案例.png',
  difficulty: '中级',
  totalWeeks: 4,
  totalLessons: 16,
  estimatedHours: 12,
  author: 'PIY Studio',
  authorId: 'system',
  authorName: 'PIY Studio',
  visibility: CourseVisibility.PUBLIC,
  enrolledCount: 0,
  viewCount: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  status: 'published',
  weeks: [
    {
      id: 'week1',
      weekNumber: 1,
      title: '第 1 周：未来工程师启航——科技之巅的足迹',
      description: '建立职业归属感，打破对"高科技"的敬畏心，进入造物心流',
      duration: '4 课时 / 180分钟',
      difficulty: '初级',
      theme: {
        primary: 'blue',
        gradient: ['from-blue-500', 'to-blue-600']
      },
      lessons: [
        {
          id: 'lesson1',
          title: '视觉冲击与认知启蒙',
          timeRange: '0-45\'',
          badge: '认知启蒙',
          gradientColors: ['from-yellow-500', 'to-orange-500'],
          sections: [
            {
              timeRange: '0-8\'',
              title: '视觉冲击①：宇树科技 Go2',
              badge: '四足机器人',
              blocks: [
                {
                  type: 'link',
                  title: '宇树科技官网',
                  url: 'https://www.unitree.com/',
                  description: '查看 Go2 四足机器人',
                  icon: 'open_in_new',
                  badge: '官网'
                },
                {
                  type: 'text',
                  content: '这只"机器狗"和真正的狗有什么相似和不同？',
                  className: 'text-gray-600 text-sm mb-2'
                },
                {
                  type: 'textarea',
                  id: 'impression',
                  label: '提交：第一印象（点亮第一课时）',
                  placeholder: '例如：像狗一样会走路、会避障；但它不会"疼"，需要电池和程序…',
                  rows: 3
                }
              ]
            },
            {
              timeRange: '8-15\'',
              title: '知识拓展：什么是仿生机器人？',
              badge: '百科学习',
              blocks: [
                {
                  type: 'link',
                  title: '百度百科：仿生机器人',
                  url: 'https://baike.baidu.com/item/%E4%BB%BF%E7%94%9F%E6%9C%BA%E5%99%A8%E4%BA%BA/2904356',
                  description: '了解仿生机器人的定义、分类和发展历史',
                  icon: 'menu_book',
                  badge: '百科'
                },
                {
                  type: 'checkbox',
                  id: 'bionic_traits',
                  label: '仿生机器人模仿的是生物的哪些特征？（选择所有正确答案）',
                  options: ['外形结构', '运动方式', '感知能力', '行为模式']
                }
              ]
            },
            {
              timeRange: '15-25\'',
              title: '案例分析：波士顿动力 Spot',
              blocks: [
                {
                  type: 'text',
                  content: '波士顿动力的 Spot 机器人是世界上最先进的四足机器人之一。',
                  className: 'text-gray-700 mb-2'
                },
                {
                  type: 'video',
                  src: 'https://www.youtube.com/watch?v=wlkCQXHEgjA',
                  title: 'Spot 机器人演示'
                },
                {
                  type: 'textarea',
                  id: 'spot_analysis',
                  label: '观察 Spot 的运动方式，它是如何保持平衡的？',
                  placeholder: '描述你的观察...',
                  rows: 4
                }
              ]
            }
          ],
          requiredFields: ['impression', 'spot_analysis']
        },
        {
          id: 'lesson2',
          title: '战队组建与项目启动',
          timeRange: '45-90\'',
          badge: '团队协作',
          gradientColors: ['from-green-500', 'to-green-600'],
          sections: [
            {
              title: '组建你的工程师战队',
              blocks: [
                {
                  type: 'text',
                  content: '一个优秀的机器人项目需要团队协作。现在，让我们组建你的战队！',
                  className: 'text-gray-700 mb-3'
                },
                {
                  type: 'textarea',
                  id: 'team_name',
                  label: '战队名称',
                  placeholder: '例如：机械先锋队、智能创客团...',
                  rows: 1
                },
                {
                  type: 'textarea',
                  id: 'team_members',
                  label: '团队成员及分工',
                  placeholder: '列出团队成员和各自的职责...',
                  rows: 4
                },
                {
                  type: 'textarea',
                  id: 'team_goal',
                  label: '项目目标',
                  placeholder: '你们希望设计一个什么样的六足机器人？',
                  rows: 3
                }
              ]
            }
          ],
          requiredFields: ['team_name', 'team_members', 'team_goal']
        },
        {
          id: 'lesson3',
          title: '仿生学原理探索',
          timeRange: '90-135\'',
          badge: '科学探究',
          gradientColors: ['from-purple-500', 'to-purple-600'],
          sections: [
            {
              title: '昆虫的运动机制',
              blocks: [
                {
                  type: 'text',
                  content: '六足机器人的设计灵感来自昆虫。让我们研究昆虫是如何行走的。',
                  className: 'text-gray-700 mb-3'
                },
                {
                  type: 'image',
                  src: '/insect-locomotion.jpg',
                  alt: '昆虫运动示意图',
                  caption: '昆虫的三角步态'
                },
                {
                  type: 'textarea',
                  id: 'insect_observation',
                  label: '观察并描述昆虫的步态特点',
                  placeholder: '昆虫是如何协调六条腿的运动的？',
                  rows: 4
                }
              ]
            }
          ],
          requiredFields: ['insect_observation']
        },
        {
          id: 'lesson4',
          title: '设计草图与创意展示',
          timeRange: '135-180\'',
          badge: '创意设计',
          gradientColors: ['from-pink-500', 'to-pink-600'],
          sections: [
            {
              title: '绘制你的机器人设计',
              blocks: [
                {
                  type: 'text',
                  content: '现在，把你的创意画出来！',
                  className: 'text-gray-700 mb-3'
                },
                {
                  type: 'upload',
                  id: 'design_sketch',
                  label: '上传设计草图',
                  accept: 'image/*'
                },
                {
                  type: 'textarea',
                  id: 'design_description',
                  label: '设计说明',
                  placeholder: '描述你的设计理念、特色功能等...',
                  rows: 5
                }
              ]
            }
          ],
          requiredFields: ['design_description']
        }
      ]
    },
    // Week 2, 3, 4 可以类似地添加...
    {
      id: 'week2',
      weekNumber: 2,
      title: '第 2 周：机械结构设计与制作',
      description: '学习机械原理，设计并制作机器人的机械结构',
      duration: '4 课时 / 180分钟',
      difficulty: '中级',
      theme: {
        primary: 'orange',
        gradient: ['from-orange-500', 'to-orange-600']
      },
      lessons: [
        {
          id: 'lesson5',
          title: '机械结构基础',
          timeRange: '0-45\'',
          gradientColors: ['from-orange-500', 'to-orange-600'],
          sections: [
            {
              title: '认识舵机',
              blocks: [
                {
                  type: 'text',
                  content: '舵机是机器人的"肌肉"，让我们了解它的工作原理。',
                  className: 'text-gray-700'
                }
              ]
            }
          ],
          requiredFields: []
        },
        {
          id: 'lesson6',
          title: '腿部结构设计',
          timeRange: '45-90\'',
          gradientColors: ['from-orange-500', 'to-orange-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson7',
          title: '机身组装',
          timeRange: '90-135\'',
          gradientColors: ['from-orange-500', 'to-orange-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson8',
          title: '结构测试',
          timeRange: '135-180\'',
          gradientColors: ['from-orange-500', 'to-orange-600'],
          sections: [],
          requiredFields: []
        }
      ]
    },
    {
      id: 'week3',
      weekNumber: 3,
      title: '第 3 周：电子控制与编程',
      description: '学习电子电路和编程，让机器人动起来',
      duration: '4 课时 / 180分钟',
      difficulty: '中级',
      theme: {
        primary: 'indigo',
        gradient: ['from-indigo-500', 'to-indigo-600']
      },
      lessons: [
        {
          id: 'lesson9',
          title: '控制板介绍',
          timeRange: '0-45\'',
          gradientColors: ['from-indigo-500', 'to-indigo-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson10',
          title: '基础编程',
          timeRange: '45-90\'',
          gradientColors: ['from-indigo-500', 'to-indigo-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson11',
          title: '步态编程',
          timeRange: '90-135\'',
          gradientColors: ['from-indigo-500', 'to-indigo-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson12',
          title: '调试优化',
          timeRange: '135-180\'',
          gradientColors: ['from-indigo-500', 'to-indigo-600'],
          sections: [],
          requiredFields: []
        }
      ]
    },
    {
      id: 'week4',
      weekNumber: 4,
      title: '第 4 周：测试与展示',
      description: '完善机器人功能，准备最终展示',
      duration: '4 课时 / 180分钟',
      difficulty: '高级',
      theme: {
        primary: 'red',
        gradient: ['from-red-500', 'to-red-600']
      },
      lessons: [
        {
          id: 'lesson13',
          title: '功能测试',
          timeRange: '0-45\'',
          gradientColors: ['from-red-500', 'to-red-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson14',
          title: '性能优化',
          timeRange: '45-90\'',
          gradientColors: ['from-red-500', 'to-red-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson15',
          title: '展示准备',
          timeRange: '90-135\'',
          gradientColors: ['from-red-500', 'to-red-600'],
          sections: [],
          requiredFields: []
        },
        {
          id: 'lesson16',
          title: '项目答辩',
          timeRange: '135-180\'',
          gradientColors: ['from-red-500', 'to-red-600'],
          sections: [],
          requiredFields: []
        }
      ]
    }
  ]
};
