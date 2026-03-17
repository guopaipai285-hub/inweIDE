import imageCompression from 'browser-image-compression';

/**
 * 压缩图片文件
 * @param file 原始图片文件
 * @returns 压缩后的 base64 DataURL
 */
export async function compressImage(file: File): Promise<string> {
  // 检查文件大小（最大 10MB）
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('图片文件不能超过 10MB');
  }

  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    throw new Error('只能上传图片文件');
  }

  const options = {
    maxSizeMB: 0.5, // 压缩到 500KB
    maxWidthOrHeight: 1920, // 最大尺寸
    useWebWorker: true, // 使用 Web Worker
    fileType: 'image/webp' as const // 转换为 WebP
  };

  try {
    const compressed = await imageCompression(file, options);

    // 转换为 base64 DataURL
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(compressed);
    });
  } catch (error) {
    console.error('图片压缩失败:', error);
    throw new Error('图片压缩失败，请重试');
  }
}

/**
 * 获取文件大小的可读格式
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
