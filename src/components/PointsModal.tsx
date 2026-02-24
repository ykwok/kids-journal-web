import { useEffect, useState } from 'react';
import { PointsRecord } from '../types';

interface PointsModalProps {
  totalPoints: number;
  currentStreak: number;
  pointsRecords: PointsRecord[];
  onClose: () => void;
}

export default function PointsModal({ totalPoints, currentStreak, pointsRecords, onClose }: PointsModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case 'daily':
        return '完成日记';
      case 'streak':
        return '连续奖励';
      case 'redeem':
        return '积分兑换';
      default:
        return '其他';
    }
  };

  const getReasonEmoji = (reason: string) => {
    switch (reason) {
      case 'daily':
        return '📝';
      case 'streak':
        return '🔥';
      case 'redeem':
        return '🎁';
      default:
        return '⭐';
    }
  };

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
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[32px] max-h-[85vh] overflow-hidden transition-transform duration-300 ${
          visible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 bg-border rounded-full" />
        </div>

        {/* Content */}
        <div className="px-5 pb-8 overflow-y-auto max-h-[calc(85vh-40px)]">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-text">我的积分</h2>
            <button
              onClick={handleClose}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Stats Cards */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 bg-yellowLight rounded-2xl p-4 border-2 border-yellow">
              <div className="text-3xl mb-1">⭐</div>
              <div className="text-2xl font-extrabold text-yellow">{totalPoints}</div>
              <div className="text-xs text-yellowDark font-bold">总积分</div>
            </div>
            <div className="flex-1 bg-orangeLight rounded-2xl p-4 border-2 border-orange">
              <div className="text-3xl mb-1">🔥</div>
              <div className="text-2xl font-extrabold text-orange">{currentStreak}</div>
              <div className="text-xs text-orangeDark font-bold">连续天数</div>
            </div>
          </div>

          {/* Rules */}
          <div className="bg-blueLight rounded-2xl p-4 mb-6 border-2 border-blue">
            <h3 className="text-sm font-extrabold text-blueDark mb-3">📋 积分规则</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-green">✓</span>
                <span className="text-text">单日完成日记：<span className="font-bold text-green">+10 积分</span></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green">✓</span>
                <span className="text-text">连续 3 天及以上：<span className="font-bold text-green">额外 +5 积分</span></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue">i</span>
                <span className="text-textLight">每天只能获得一次积分哦！</span>
              </li>
            </ul>
          </div>

          {/* History */}
          <div>
            <h3 className="text-sm font-extrabold text-text mb-3">📜 积分记录</h3>
            {pointsRecords.length === 0 ? (
              <div className="text-center py-8 text-textLight">
                还没有积分记录哦！
              </div>
            ) : (
              <div className="space-y-2">
                {pointsRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center gap-3 bg-white rounded-xl p-3 border-2 border-border"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl">
                      {getReasonEmoji(record.reason)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm font-bold text-text">
                          {getReasonLabel(record.reason)}
                        </span>
                        <span className={`text-sm font-extrabold ${record.amount > 0 ? 'text-green' : 'text-red'}`}>
                          {record.amount > 0 ? '+' : ''}{record.amount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-textLight truncate">
                          {record.description}
                        </span>
                        <span className="text-xs text-textLight flex-shrink-0 ml-2">
                          {formatDate(record.date)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
