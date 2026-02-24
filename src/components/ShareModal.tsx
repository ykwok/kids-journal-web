import { useEffect, useState } from 'react';
import { useShare } from '../hooks/useShare';

interface ShareModalProps {
  childName: string;
  date: string;
  content: string;
  moodEmoji?: string;
  onClose: () => void;
}

export default function ShareModal({ childName, date, content, moodEmoji, onClose }: ShareModalProps) {
  const [visible, setVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { share, copyToClipboard, generateShareText, canNativeShare } = useShare();

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  };

  const handleShare = async () => {
    const result = await share({ childName, date, content, moodEmoji });
    if (result.success) {
      if (result.method === 'clipboard') {
        showToast('已复制到剪贴板！');
      }
      handleClose();
    } else {
      showToast('分享失败，请重试');
    }
  };

  const handleCopy = async () => {
    const text = generateShareText({ childName, date, content, moodEmoji });
    const success = await copyToClipboard(text);
    if (success) {
      showToast('已复制到剪贴板！');
      setTimeout(handleClose, 500);
    } else {
      showToast('复制失败，请重试');
    }
  };

  const shareData = { childName, date, content, moodEmoji };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[32px] overflow-hidden transition-transform duration-300 ${
          visible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 bg-border rounded-full" />
        </div>

        {/* Content */}
        <div className="px-5 pb-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-text">分享日记</h2>
            <button
              onClick={handleClose}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* 分享预览 */}
          <div className="bg-bg rounded-2xl p-4 mb-6 border-2 border-border">
            <p className="text-xs text-textLight mb-2">预览分享内容：</p>
            <p className="text-sm text-text whitespace-pre-wrap line-clamp-4">
              {generateShareText(shareData)}
            </p>
          </div>

          {/* 分享选项 */}
          <div className="space-y-3">
            {canNativeShare() && (
              <button
                onClick={handleShare}
                className="w-full card py-4 px-5 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-blueLight flex items-center justify-center text-2xl">
                  📤
                </div>
                <div className="text-left">
                  <div className="font-bold text-text">分享给朋友</div>
                  <div className="text-xs text-textSub">通过系统分享菜单</div>
                </div>
              </button>
            )}

            <button
              onClick={handleCopy}
              className="w-full card py-4 px-5 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-greenLight flex items-center justify-center text-2xl">
                📋
              </div>
              <div className="text-left">
                <div className="font-bold text-text">复制内容</div>
                <div className="text-xs text-textSub">复制到剪贴板后粘贴</div>
              </div>
            </button>

            <button
              className="w-full card py-4 px-5 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform opacity-60"
              disabled
            >
              <div className="w-12 h-12 rounded-2xl bg-green flex items-center justify-center text-2xl">
                💬
              </div>
              <div className="text-left">
                <div className="font-bold text-text">微信好友</div>
                <div className="text-xs text-textSub">即将上线</div>
              </div>
            </button>

            <button
              className="w-full card py-4 px-5 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform opacity-60"
              disabled
            >
              <div className="w-12 h-12 rounded-2xl bg-orange flex items-center justify-center text-2xl">
                🟢
              </div>
              <div className="text-left">
                <div className="font-bold text-text">朋友圈</div>
                <div className="text-xs text-textSub">即将上线</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] bg-black/80 text-white px-6 py-3 rounded-xl font-medium animate-pop-in">
          {toast}
        </div>
      )}
    </div>
  );
}
