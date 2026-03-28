// 静态视频服务 - 不需要 API
export const generateVideo = async (_prompt: string): Promise<string> => {
  // 模拟加载延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 返回预先准备好的视频 URL
  // 可以是本地视频或 CDN 视频
  const videos = [
    '/videos/intro-animation.mp4',  // 本地视频
    'https://your-cdn.com/intro.mp4',  // CDN 视频
    // 或使用免费视频素材网站
    'https://cdn.pixabay.com/vimeo/...',
  ];

  return videos[0];
};
