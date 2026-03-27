import { tool } from 'ai';
import { z } from 'zod';
import type { DoubaoImageService } from '../doubao-image.service';

/**
 * 创建文生图工具。
 * 通过闭包注入 DoubaoImageService 和用户信息。
 */
export function createImageTools(
  imageService: DoubaoImageService,
  userId: string,
  userRole: string,
) {
  return {
    'text-to-image': tool({
      description: '根据文字描述生成图片。当用户请求画画、生成图片、创建插图时使用此工具。',
      inputSchema: z.object({
        prompt: z.string().describe('图片的详细描述，包括主题、风格、颜色、构图等'),
      }),
      execute: async ({ prompt }: { prompt: string }) => {
        try {
          const result = await imageService.textToImage(prompt, userId, userRole);
          return {
            success: true,
            imageUrl: result.imageUrl,
            size: result.size,
            description: prompt,
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message || '图片生成失败',
          };
        }
      },
    }),
  };
}
