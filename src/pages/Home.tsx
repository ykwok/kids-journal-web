import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChildrenStore } from '../stores/children';
import { useDiariesStore } from '../stores/diaries';
import { useConversationsStore } from '../stores/conversations';
import { usePointsStore } from '../stores/points';
import { calculateAge, formatDisplayDate, getMoodColor, getMoodLabel } from '../utils/age';
import ShapesBg from '../components/ShapesBg';
import PointsModal from '../components/PointsModal';

export default function Home() {
  const navigate = useNavigate();
  const [showPointsModal, setShowPointsModal] = useState(false);
  const { children, activeChildId } = useChildrenStore();
  const { getDiariesByChild } = useDiariesStore();
  const { startConversation } = useConversationsStore();
  const { getTotalPoints, getStreak, getRecordsByChild } = usePointsStore();

  // 如果没有儿童档案，跳转到设置页
  useEffect(() => {
    if (children.length === 0) {
      navigate('/setup');
    }
  }, [children.length, navigate]);

  const activeChild = children.find((c) => c.id === activeChildId) || children[0];
  const childDiaries = activeChild ? getDiariesByChild(activeChild.id) : [];
  const age = activeChild ? calculateAge(activeChild.birthday) : 0;
  const totalPoints = activeChild ? getTotalPoints(activeChild.id) : 0;
  const currentStreak = activeChild ? getStreak(activeChild.id) : 0;
  const pointsRecords = activeChild ? getRecordsByChild(activeChild.id) : [];

  const today = new Date();
  const todayStr = `${today.getMonth() + 1}月${today.getDate()}日`;

  const handleStartToday = () => {
    if (!activeChild) return;
    const conversation = startConversation(activeChild.id);
    navigate('/chat', { state: { conversationId: conversation.id } });
  };

  if (children.length === 0) {
    return null; // 会跳转到 setup
  }

  return (
    <div className="min-h-screen bg-bg pb-6">
      <ShapesBg />
      {/* Header */}
      <div className="relative z-10 pt-4 px-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-[52px] h-[52px] rounded-3xl bg-greenLight flex items-center justify-center text-2xl border-3 border-green">
              {activeChild?.avatar || '🐻'}
            </div>
            <div>
              <div className="text-xl font-extrabold text-text">
                {activeChild?.nickname}
              </div>
              <div className="text-xs text-textLight font-medium">
                {todayStr} · {age}岁
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* 积分显示 */}
            <div
              onClick={() => setShowPointsModal(true)}
              className="flex items-center gap-1 bg-yellowLight rounded-2xl px-4 py-2 border-2 border-yellow cursor-pointer active:scale-95 transition-transform"
            >
              <span className="text-xl">⭐</span>
              <span className="text-yellow font-extrabold">{totalPoints}</span>
            </div>
            <button className="w-11 h-11 rounded-[14px] bg-white border-2 border-border shadow-card-sm text-xl cursor-pointer flex items-center justify-center">
              ⚙️
            </button>
          </div>
        </div>

        {/* CTA Card */}
        <div
          onClick={handleStartToday}
          className="relative bg-green rounded-3xl p-6 cursor-pointer overflow-hidden shadow-[0_6px_0_#16A34A] active:translate-y-[2px] active:shadow-none transition-transform"
        >
          {/* Decorative shapes */}
          <div className="absolute -top-[15px] right-[15px] w-[70px] h-[70px] rounded-full bg-white/15" />
          <div className="absolute -bottom-5 right-20 w-[50px] h-[50px] rounded-[14px] bg-white/10 rotate-[20deg]" />
          <div className="absolute top-5 -left-[10px] w-[30px] h-[30px] rounded-full bg-white/10" />

          <div className="relative z-1">
            <div className="text-sm text-white/80 font-semibold mb-1">
              今天还没写日记哦 ✏️
            </div>
            <div className="text-2xl font-extrabold text-white mb-[18px]">
              开始今天的日记
            </div>
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-[14px] px-5 py-3 text-sm font-bold text-white">
              和小星星聊聊天 ⭐
            </div>
          </div>
        </div>

        {/* Streak */}
        <div className="flex items-center gap-2 bg-white rounded-2xl px-[18px] py-[14px] mt-[14px] border-2 border-border shadow-card-sm">
          <span className="text-2xl">🔥</span>
          <span className="text-sm font-bold text-orange">连续 {currentStreak} 天</span>
          <span className="text-xs text-textLight font-medium">写日记啦！继续保持！</span>
        </div>

        {/* Section header */}
        <div className="flex items-center justify-between mt-6 mb-[14px]">
          <h2 className="text-lg font-extrabold text-text">最近的日记</h2>
          <button className="text-sm text-blue font-bold bg-transparent border-none cursor-pointer">
            全部 →
          </button>
        </div>
      </div>

      {/* Diary List */}
      <div className="relative z-10 px-5 flex flex-col gap-[10px]">
        {childDiaries.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="text-textSub">还没有日记哦，快来写第一篇吧！</p>
          </div>
        ) : (
          childDiaries.map((diary, i) => {
            const color = getMoodColor(diary.moodEmoji);
            const moodLabel = getMoodLabel(diary.moodEmoji);
            return (
              <div
                key={diary.id}
                onClick={() => navigate(`/diary/${diary.id}`)}
                className="bg-white rounded-[18px] p-4 border-2 border-border shadow-card-sm cursor-pointer transition-transform hover:translate-y-[-2px] animate-pop-in"
                style={{ animationDelay: `${i * 0.06}s`, animationFillMode: 'both' }}
              >
                <div className="flex items-center gap-[14px]">
                  <div
                    className="w-[50px] h-[50px] rounded-2xl flex-shrink-0 flex items-center justify-center text-2xl"
                    style={{ backgroundColor: color.light, border: `2px solid ${color.main}33` }}
                  >
                    {diary.moodEmoji || '😊'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-text">
                        {formatDisplayDate(diary.date)}
                      </span>
                      <span
                        className="text-xs px-[10px] py-[3px] rounded-lg font-bold"
                        style={{ backgroundColor: color.light, color: color.dark }}
                      >
                        {moodLabel}
                      </span>
                    </div>
                    <p className="text-sm text-textSub leading-6 line-clamp-2 m-0">
                      {diary.content}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 积分说明弹窗 */}
      {showPointsModal && (
        <PointsModal
          totalPoints={totalPoints}
          currentStreak={currentStreak}
          pointsRecords={pointsRecords}
          onClose={() => setShowPointsModal(false)}
        />
      )}
    </div>
  );
}
