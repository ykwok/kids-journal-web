import { formatDisplayDate } from '../utils/age';

interface ShareContent {
  childName: string;
  date: string;
  content: string;
  moodEmoji?: string;
}

export function useShare() {
  // 生成分享文本
  const generateShareText = (data: ShareContent): string => {
    return `📖 ${data.childName}的日记 - ${formatDisplayDate(data.date)}

${data.content}

—— 来自「小日记 Lite」`;
  };

  // 复制到剪贴板
  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // 降级方案：使用传统的 document.execCommand
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '0';
        textArea.style.top = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      } catch (fallbackErr) {
        console.error('Failed to copy:', fallbackErr);
        return false;
      }
    }
  };

  // 检查是否支持 Web Share API
  const canNativeShare = (): boolean => {
    return typeof navigator !== 'undefined' && !!navigator.share;
  };

  // 原生分享（Web Share API）
  const nativeShare = async (data: ShareContent): Promise<boolean> => {
    if (!canNativeShare()) {
      return false;
    }

    try {
      await navigator.share({
        title: `${data.childName}的日记`,
        text: generateShareText(data),
      });
      return true;
    } catch (err) {
      // 用户取消分享不算错误
      if ((err as Error)?.name !== 'AbortError') {
        console.error('Failed to share:', err);
      }
      return false;
    }
  };

  // 分享主函数
  const share = async (data: ShareContent): Promise<{ success: boolean; method: 'native' | 'clipboard' | 'none' }> => {
    // 优先尝试原生分享
    if (canNativeShare()) {
      const success = await nativeShare(data);
      if (success) {
        return { success: true, method: 'native' };
      }
    }

    // 降级到复制到剪贴板
    const text = generateShareText(data);
    const copySuccess = await copyToClipboard(text);
    if (copySuccess) {
      return { success: true, method: 'clipboard' };
    }

    return { success: false, method: 'none' };
  };

  return {
    share,
    copyToClipboard,
    nativeShare,
    generateShareText,
    canNativeShare,
  };
}
