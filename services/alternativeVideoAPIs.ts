// 可选的视频生成 API 平台

/**
 * 1. 阿里云 - 通义千问视频生成
 * 官网: https://www.aliyun.com/product/ai
 * 优点: 国内访问快，中文支持好
 * 价格: 按次计费
 */

/**
 * 2. 腾讯云 - 智影视频生成
 * 官网: https://cloud.tencent.com/product/zyvideo
 * 优点: 稳定，有免费额度
 * 价格: 按时长计费
 */

/**
 * 3. 百度智能云 - 文心一格视频
 * 官网: https://cloud.baidu.com/product/wenxin
 * 优点: 中文理解好
 * 价格: 按次计费
 */

/**
 * 4. Runway ML (国际)
 * 官网: https://runwayml.com/
 * 优点: 专业视频生成，效果好
 * 价格: 订阅制
 */

/**
 * 5. Pika Labs (国际)
 * 官网: https://pika.art/
 * 优点: 简单易用
 * 价格: 免费 + 付费
 */

// 示例：通用 API 接口封装
export const generateVideo = async (prompt: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_VIDEO_API_KEY;
  const apiEndpoint = import.meta.env.VITE_VIDEO_API_ENDPOINT;

  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      prompt: prompt,
      // 根据不同平台调整参数
    })
  });

  const data = await response.json();
  return data.videoUrl;
};
