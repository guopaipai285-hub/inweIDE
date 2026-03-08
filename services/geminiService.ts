import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = 'veo-3.1-generate-preview';

export const generateVideo = async (prompt: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    throw new Error('请配置有效的 Gemini API Key');
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    console.log("开始生成视频，提示词:", prompt);

    let operation = await ai.models.generateVideos({
      model: MODEL_NAME,
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    console.log("视频生成任务已启动:", operation);

    // 轮询检查生成状态
    while (!operation.done) {
      console.log("正在生成视频...");
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
      throw new Error(`视频生成失败: ${operation.error.message}`);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error("未返回视频链接");
    }

    const videoUrlWithKey = `${downloadLink}&key=${apiKey}`;
    return videoUrlWithKey;

  } catch (error: any) {
    console.error("Gemini Veo 错误:", error);
    throw error;
  }
};
