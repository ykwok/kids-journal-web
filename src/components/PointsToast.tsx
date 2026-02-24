import { useEffect, useState } from 'react';

interface PointsToastProps {
  dailyPoints: number;
  streakPoints: number;
  totalPoints: number;
  onClose: () => void;
}

export default function PointsToast({ dailyPoints, streakPoints, totalPoints, onClose }: PointsToastProps) {
  const [visible, setVisible] = useState(false);
  const [showStreak, setShowStreak] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);

    const timer1 = setTimeout(() => {
      if (streakPoints > 0) {
        setShowStreak(true);
      }
    }, 800);

    const timer2 = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [streakPoints, onClose]);

  return (
    <div
      className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 transition-all duration-300 ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
      }`}
    >
      <div className="bg-white rounded-3xl p-6 shadow-2xl border-4 border-yellow text-center min-w-[280px]">
        <div className="text-5xl mb-4 animate-bounce">⭐</div>
        <h2 className="text-xl font-extrabold text-text mb-4">获得积分！</h2>

        <div className="space-y-3">
          <div
            className={`flex items-center justify-between bg-greenLight rounded-2xl px-4 py-3 transition-all duration-500 ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <span className="text-greenDark font-bold">完成日记</span>
            <span className="text-greenDark font-extrabold text-lg">+{dailyPoints}</span>
          </div>

          {streakPoints > 0 && (
            <div
              className={`flex items-center justify-between bg-yellowLight rounded-2xl px-4 py-3 transition-all duration-500 ${
                showStreak ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
              }`}
            >
              <span className="text-yellowDark font-bold">🔥 连续奖励</span>
              <span className="text-yellowDark font-extrabold text-lg">+{streakPoints}</span>
            </div>
          )}

          <div className="h-[3px] rounded-full bg-border" />

          <div className="flex items-center justify-between">
            <span className="text-text font-bold">总计</span>
            <span className="text-2xl font-extrabold text-yellow">+{totalPoints}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
