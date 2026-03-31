import { Project, User, UserRole } from './types';

// 项目 ID 常量
export const PROJECT_IDS = {
  SMART_GREENHOUSE: '1',
  HEXAPOD_ROBOT: '2',
  AI_ASSISTANT: '4',
  CAMPUS_DESIGNER: '5',
  STICKMAN_VISUALIZATION: '6',
  STEAM_PAINTING: '7',
  PIY_DRONE: '8',
  EMOTION_TREE: '9',
} as const;

// 默认项目 ID（六足机器人）
export const DEFAULT_PROJECT_ID = PROJECT_IDS.HEXAPOD_ROBOT;

export const ENABLED_PROJECT_CONTENT_IDS = [
  PROJECT_IDS.HEXAPOD_ROBOT,
  PROJECT_IDS.CAMPUS_DESIGNER,
] as const;

export const isProjectContentEnabled = (projectId: string) =>
  ENABLED_PROJECT_CONTENT_IDS.includes(projectId as typeof ENABLED_PROJECT_CONTENT_IDS[number]);

export const CURRENT_USER: User = {
  id: 'STU-0001',
  name: "Alex Smith",
  studentId: 'STU-0001',
  gender: '其他',
  age: 14,
  level: 5,
  role: UserRole.STUDENT,
  permissions: {
    canCreateCourse: false,
    canEditOwnCourse: false,
    canViewPublicCourse: true,
    canManageCategories: false,
    canSubmitWork: true,
  },
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDO3ZarqdWLVQowpOzSaxe8p_K0heCMgAxFvHZ3a-m856UFGx5z9jOv5rlbAX9JT4k3m-JmEQBuMVrSCMSxEA8iz2y4GuCdn1AMNLkhfpWofqNhubN-jj7F6NlIVeoJ457VRpunB8ep1YfWnHnQ8HFLCU8VOxhTgzx_RAehQUYk1oKlEEVKsakc2Zjnq2ibiF41lzyT76YrVA9rrDB-xq8a2LnplYf_KdztXBZEmaLvFETRdzwt692yV-caIwwpIA1I_IDdDUQ5RXg",
  points: 850,
  projectsCompleted: 12,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const IMAGES = {
    landingHero: "https://lh3.googleusercontent.com/aida-public/AB6AXuCEbtQjqM2lJoTFK2UeDSDQzzRdAZcgwRkoQ7S84xqQNTXYMcdldTnXspAwNUxz6wU875heYc_wP8J-nsMQzm6H7T_4eKbs3vTha9GOTdnfnn_Rw71dO8BFkANyq6vHKBNHf3NacPrZ1pXfNIkUh8x085M2S-brPw3ndyRy0OlgGkA-Z8zkS7jpdCva6D0DraZukzK0KrERP9kqlx6HZlNFr_aXxuDB0JWOPnd-53wFjFb57bY2mGa424R70libianEgDl2gLY6tMc",
    brainstorm: "https://lh3.googleusercontent.com/aida-public/AB6AXuDe0YFqyLMK2hFJV3IWiuYZ16lbkqnLGnEceivV8zvAuuCACQwJpAB-yq5eue7EfLfzdjKNNnq3nA_0AxEQ27demTIlD_izqRK3H6GgjE3TBeCIukbqQsUKDpDJqSRS3agXxhNuYlo8P3C0aD3FgSd3unuLzogGYDRBxSbKzlLDdA7UG6N5s8xwlkThjDixCpdsYoPB_K3Vol0z-w5CXerPqZAZoDnHrKcTKVEEmYe1LREXgmXItvlBP5nWO6I17qh7eJ1BPr5Bzvk",
    coding: "https://lh3.googleusercontent.com/aida-public/AB6AXuDWdQUJE30_lZVgUy1gmUp4r1WW5xMjU8G9Q7LhR0f7Rw84C6gFUHZRKQ1wr4dYaoN03AE9rhbIvWFqLP0jX7fvN2HwKxU1CXPPdhwtYSjAXXXvbZ2Amvmg5foBU8Qz630GggQL9Zn-2Kqic8tCyehD3ichyimKzzGS1ZySVlftuGXUrlTIFGuQy3nR4mM4sjXpOPbEchfFAyx_lVFYX1fM5KNHAnbC4MiPksEYgEZBZmJEsZaFkbxCtuJY1iGZ-lLrhj64dp5PI1Q",
    simulation: "https://lh3.googleusercontent.com/aida-public/AB6AXuCHH18lyE65Eta1z5CmXcQw1TrmYumKkHjPeaGtirLgZEazUB6lSRLfWjgB7tB_K4BUaIMW_5E_G01cAJMKSGVX19Y4wx7Jz_EzMm4ierRZ3Uzwa-L6jyOIYjQ-rxyISTG-k_sCGUD7D0luFuvBLDL1-mzvDPcKYBZwiSu7yNebDBlbh-YvS_74jRwrNQaLVrJb0SVqv0PnYfo4WsYW7smQdfKwj4TPW0-XeoApemADkSKZqQnQX3Cf0ANnpBhIPEMD-NVZMiQCD0o",
    robotArm: "https://images.unsplash.com/photo-1563206767-5b1cd6453bf9?q=80&w=1000&auto=format&fit=crop", 
    hexapod: "https://plus.unsplash.com/premium_photo-1682124752476-40db22034a58?q=80&w=1000&auto=format&fit=crop" // Walker robot
};

export const PROJECTS: Project[] = [
  {
    id: '2',
    title: '六足机器人',
    category: 'robotics',
    image: '/六足机器人案例.png',
    progress: 25,
    timeEstimate: '16小时',
    status: '进行中',
    difficulty: '挑战',
    totalStages: 4
  },
  {
    id: '4',
    title: '友好型 AI 助手',
    category: 'ai',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD7EqJNnPiqTYTv8fQnkdZRPlTkIwfvozGgawKdcQI7wFp6o3MYGHaxT5qkmmDMkzBjSXWEv1LacM0iyV91FgDk_4q35FDGQg8p1kpvWy-NGBh_x4H2rdMpf6D80mGX-lK6BXH1oLADk_--r9DTauokA4ZWCYhvYK465glgFR5awsWpmUof6ou-fsl_vxLYZRrvPe8Xp4fKUmdg7PA7y6DeaTANcqTlqphI2qgsAm5r3isE8vT1vLRxJzlZWgTcqymiaX3QUhiMzRk',
    progress: 0,
    timeEstimate: '2小时',
    status: '进行中',
    difficulty: '初级'
  },
  {
    id: '5',
    title: '未来校园设计师',
    category: 'design',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
    progress: 0,
    timeEstimate: '8小时',
    status: '进行中',
    difficulty: '高级'
  },
  {
    id: '1',
    title: '智能温室大棚',
    category: 'iot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3HckzAMmS8PI1JCjlpt_yFK_vh3t6vVuaajOsH85ayZYitYO2gK9-DLbs9SYBHy3cEKJ_zNf4ZI9HBVu5HqNit8EfAE_mfhkjKi3uAg50Z7fakFJz99qQQzKSG5F9uEYV1AcorqQD_hId2ZJs2WaEGka3ErIigLLlfoZ6nS-UjFlVEfwgWPv2eD-iyz663hDnWjkNQQFbdhw2meOrLJch63-Or9LqIpRBpRWDguIixhqS08-wyL4kspK0kWq9avzFeV6kPH2C6yo',
    progress: 100,
    timeEstimate: '3小时',
    status: '已完成',
    difficulty: '中级'
  },
  {
    id: '6',
    title: '火柴人可视化思维',
    category: 'visualization',
    image: '/火柴人可视化思维.png',
    progress: 0,
    timeEstimate: '4小时',
    status: '进行中',
    difficulty: '中级'
  },
  {
    id: '7',
    title: 'Steam创意绘画',
    category: 'art',
    image: '/Steam创意绘画.jpg',
    progress: 0,
    timeEstimate: '3小时',
    status: '进行中',
    difficulty: '初级'
  },
  {
    id: '8',
    title: 'Piy无人机智造',
    category: 'drone',
    image: '/PIY.jpg',
    progress: 0,
    timeEstimate: '12小时',
    status: '进行中',
    difficulty: '挑战'
  },
  {
    id: '9',
    title: '会呼吸的音乐情感树',
    category: 'interaction',
    image: '/会呼吸的情感树.jpg',
    progress: 0,
    timeEstimate: '6小时',
    status: '进行中',
    difficulty: '中级'
  }
];
