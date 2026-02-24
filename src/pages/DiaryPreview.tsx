import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useChildrenStore } from '../stores/children';
import { useConversationsStore } from '../stores/conversations';
import { useDiariesStore } from '../stores/diaries';
import { usePointsStore } from '../stores/points';
import { calculateAge, formatDate, formatDisplayDate, getMoodLabel } from '../utils/age';
import { generateDiary, reviseDiary } from '../services/ark';
import ShapesBg from '../components/ShapesBg';
import PointsToast from '../components/PointsToast';
import ShareModal from '../components/ShareModal';

type ViewMode = 'generating' | 'preview' | 'editing' | 'revising' | 'comparing';

export default function DiaryPreview() {
  const navigate = useNavigate();
  const location = useLocation();
  const { children, activeChildId } = useChildrenStore();
  const { conversations } = useConversationsStore();
  const { addDiary } = useDiariesStore();
  const { recordDiaryPoints } = usePointsStore();

  const [viewMode, setViewMode] = useState<ViewMode>('generating');
  const [originalDiary, setOriginalDiary] = useState('');
  const [currentDiary, setCurrentDiary] = useState('');
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pointsAward, setPointsAward] = useState<{ daily: number; streak: number; total: number } | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const conversationId = location.state?.conversationId;
  const conversation = conversations.find((c) => c.id === conversationId);
  const activeChild = children.find((c) => c.id === activeChildId) || children[0];

  // 从对话中提取情绪 emoji（简单方法：找第一条情绪消息或用第一条消息的情绪）
  const moodEmoji = conversation?.messages.find((m) => m.type === 'emotion')?.content?.[0] || '😊';
  const moodLabel = getMoodLabel(moodEmoji);

  // 构建对话历史字符串
  const conversationHistory = conversation
    ? conversation.messages
        .map((m) => `${m.role === 'assistant' ? 'AI' : activeChild?.nickname || '我'}: ${m.content}`)
        .join('\n')
    : '';

  useEffect(() => {
    if (!conversation || !activeChild) {
      navigate('/');
      return;
    }

    // 检查对话内容是否足够（同 Chat 页面的判断标准）
    const userMessages = conversation.messages.filter((m) => m.role === 'user');
    const userMessageCount = userMessages.length;
    const totalUserChars = userMessages.reduce((sum, m) => sum + m.content.length, 0);
    const hasEnoughContent = userMessageCount >= 2 && totalUserChars >= 20;

    if (!hasEnoughContent) {
      navigate('/');
      return;
    }

    generateDiaryContent();
  }, [conversation?.id, activeChild?.id, navigate]);

  const generateDiaryContent = async () => {
    if (!conversation || !activeChild) return;

    setViewMode('generating');
    setError(null);

    try {
      const age = calculateAge(activeChild.birthday);
      const content = await generateDiary(conversationHistory, age);

      setOriginalDiary(content);
      setCurrentDiary(content);
      setViewMode('preview');
    } catch (err) {
      setError('生成日记时出错了，请重试');
      console.error('Failed to generate diary:', err);
      setViewMode('preview');
    }
  };

  const startEditing = () => {
    setViewMode('editing');
    setRevisionFeedback('');
  };

  const cancelEditing = () => {
    setViewMode('preview');
    setRevisionFeedback('');
  };

  const handleRevise = async () => {
    if (!revisionFeedback.trim() || !conversation || !activeChild) return;

    setViewMode('revising');
    setError(null);

    try {
      const age = calculateAge(activeChild.birthday);
      const revisedContent = await reviseDiary(
        originalDiary,
        revisionFeedback,
        conversationHistory,
        age
      );

      setCurrentDiary(revisedContent);
      setViewMode('comparing');
    } catch (err) {
      setError('修改日记时出错了，请重试');
      console.error('Failed to revise diary:', err);
      setViewMode('editing');
    }
  };

  const acceptRevision = () => {
    setOriginalDiary(currentDiary);
    setViewMode('preview');
  };

  const rejectRevision = () => {
    setCurrentDiary(originalDiary);
    setViewMode('preview');
  };

  const handleSave = () => {
    if (!conversation || !activeChild || !currentDiary) return;

    const today = formatDate(new Date());
    addDiary({
      childId: activeChild.id,
      conversationId: conversation.id,
      date: today,
      content: currentDiary,
      moodEmoji,
    });

    const award = recordDiaryPoints(activeChild.id, today);
    if (award) {
      setPointsAward(award);
    } else {
      navigate('/');
    }
  };

  const handlePointsToastClose = () => {
    navigate('/');
  };

  if (!conversation || !activeChild) {
    return null;
  }

  // 生成中状态
  if (viewMode === 'generating' || viewMode === 'revising') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg relative">
        <ShapesBg />
        <div className="relative z-10 text-center">
          <div className="w-22 h-22 rounded-[28px] bg-blueLight border-3 border-blue flex items-center justify-center text-[44px] mx-auto mb-6 animate-spin">
            ⭐
          </div>
          <h2 className="text-xl font-extrabold text-text mb-2">
            {viewMode === 'generating' ? '正在生成日记…' : '正在修改日记…'}
          </h2>
          <p className="text-textSub text-sm mb-8">
            {viewMode === 'generating' ? '小星星正在整理今天的故事' : '小星星正在根据你的反馈修改'}
          </p>
          <div className="w-[220px] h-2 rounded-full bg-border mx-auto overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue to-green animate-loading-bar" />
          </div>
        </div>
      </div>
    );
  }

  // 预览状态（主要设计）
  return (
    <div className="min-h-screen p-5 bg-bg relative">
      <ShapesBg />
      <div className="relative z-10 max-w-[420px] mx-auto">
        {viewMode === 'preview' && (
          <>
            <div className="text-center mb-5 animate-pop-in">
              <div className="text-[48px] mb-2">🎉</div>
              <h2 className="text-xl font-extrabold text-text">日记写好啦！</h2>
            </div>

            <div className="card p-6 animate-pop-in" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-lg font-extrabold text-text">
                    {formatDisplayDate(formatDate(new Date()))}
                  </div>
                  <div className="text-xs text-textLight font-medium mt-[2px]">☀️ 晴天</div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-greenLight border-2 border-green/30 flex items-center justify-center text-2xl">
                  {moodEmoji}
                </div>
              </div>

              <div className="h-[3px] rounded-full bg-gradient-to-r from-green via-blue to-purple mb-[18px]" />

              <p className="text-base leading-loose text-text font-medium m-0 whitespace-pre-wrap">
                {currentDiary}
              </p>

              <div className="mt-[18px] pt-[14px] border-t-2 border-dashed border-border">
                <span className="inline-flex items-center gap-[6px] bg-greenLight rounded-[10px] px-[14px] py-[7px] text-sm text-greenDark font-bold">
                  今日心情：{moodEmoji} {moodLabel}
                </span>
              </div>
            </div>

            <div className="flex gap-[10px] mt-[18px] animate-pop-in" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
              <button
                onClick={generateDiaryContent}
                className="flex-1 pill-btn pill-btn-secondary text-sm"
              >
                🔄 重新生成
              </button>
              <button
                onClick={startEditing}
                className="flex-1 pill-btn pill-btn-secondary text-sm"
              >
                ✏️ 编辑
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="flex-1 pill-btn pill-btn-secondary text-sm"
              >
                📤 分享
              </button>
              <button onClick={handleSave} className="flex-2 pill-btn pill-btn-primary text-sm">
                保存到日记本 ✨
              </button>
            </div>
          </>
        )}

        {/* 错误状态 */}
        {error && viewMode === 'preview' && (
          <div className="card p-6 text-center">
            <div className="text-4xl mb-4">😢</div>
            <h2 className="text-xl font-bold text-text mb-2">哎呀，出错了</h2>
            <p className="text-textSub mb-6">{error}</p>
            <button
              onClick={generateDiaryContent}
              className="pill-btn pill-btn-primary"
            >
              再试一次
            </button>
          </div>
        )}

        {/* 编辑状态 */}
        {viewMode === 'editing' && (
          <div className="card p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">✏️</div>
              <h2 className="text-xl font-bold text-text">修改日记</h2>
              <p className="text-textSub mt-2">告诉 AI 哪些地方需要修改</p>
            </div>

            {/* 原始日记（只读） */}
            <div className="bg-bg rounded-xl p-4 mb-6">
              <p className="text-textSub text-xs mb-2">当前日记：</p>
              <div className="whitespace-pre-wrap text-text text-sm">{originalDiary}</div>
            </div>

            {/* 反馈输入 */}
            <div className="mb-6">
              <label className="block text-text font-medium mb-2">哪里写得不对？告诉我吧：</label>
              <textarea
                value={revisionFeedback}
                onChange={(e) => setRevisionFeedback(e.target.value)}
                placeholder="比如：把小明改成小红，今天玩的是积木不是滑滑梯..."
                className="w-full h-32 px-4 py-3 rounded-xl border-2 border-border bg-bg focus:border-green focus:outline-none text-text resize-none"
              />
            </div>

            {/* 操作按钮 */}
            <div className="space-y-3">
              <button
                onClick={handleRevise}
                disabled={!revisionFeedback.trim()}
                className="w-full pill-btn pill-btn-primary"
              >
                🔄 生成修改版本
              </button>
              <button onClick={cancelEditing} className="w-full pill-btn pill-btn-secondary">
                取消
              </button>
            </div>
          </div>
        )}

        {/* 对比状态 */}
        {viewMode === 'comparing' && (
          <div className="space-y-6">
            {/* 原始版本 */}
            <div className="card p-6 opacity-70">
              <div className="flex items-center justify-between mb-4">
                <span className="text-textSub font-medium">原始版本</span>
              </div>
              <div className="whitespace-pre-wrap text-text text-sm">{originalDiary}</div>
            </div>

            {/* 修改版本 */}
            <div className="card p-6 border-green">
              <div className="flex items-center justify-between mb-4">
                <span className="text-text font-bold">✨ 修改版本</span>
              </div>
              <div className="whitespace-pre-wrap text-text text-base leading-relaxed">
                {currentDiary}
              </div>
            </div>

            {/* 选择按钮 */}
            <div className="space-y-3">
              <button onClick={acceptRevision} className="w-full pill-btn pill-btn-primary">
                ✅ 用这个版本
              </button>
              <button onClick={rejectRevision} className="w-full pill-btn pill-btn-secondary">
                ❌ 还是用原来的
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 分享弹窗 */}
      {showShareModal && activeChild && currentDiary && (
        <ShareModal
          childName={activeChild.nickname}
          date={formatDate(new Date())}
          content={currentDiary}
          moodEmoji={moodEmoji}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {/* 积分获得提示 */}
      {pointsAward && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40" />
          <PointsToast
            dailyPoints={pointsAward.daily}
            streakPoints={pointsAward.streak}
            totalPoints={pointsAward.total}
            onClose={handlePointsToastClose}
          />
        </>
      )}
    </div>
  );
}
