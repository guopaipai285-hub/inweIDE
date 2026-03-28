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
    maxSizeMB: 1, // 压缩到 1MB，兼顾质量与体积
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    initialQuality: 0.85,
    fileType: 'image/webp' as const,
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
 * 从 URL 下载图片并压缩（适用于 AI 生图、Bing 搜索等外部图片）
 * @param url 图片 URL
 * @returns 压缩后的 base64 DataURL
 */
export async function compressImageFromUrl(url: string): Promise<string> {
  // 如果已经是压缩过的 base64 WebP，直接返回
  if (url.startsWith('data:image/webp;')) return url;

  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const file = new File([blob], 'image.jpg', { type: blob.type || 'image/jpeg' });
    return compressImage(file);
  } catch (error) {
    console.error('URL 图片压缩失败:', error);
    // 压缩失败时返回原 URL，不阻断流程
    return url;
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
