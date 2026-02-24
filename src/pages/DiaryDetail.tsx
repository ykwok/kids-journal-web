import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useChildrenStore } from '../stores/children';
import { useDiariesStore } from '../stores/diaries';
import { useConversationsStore } from '../stores/conversations';
import { calculateAge, formatDisplayDate, getMoodLabel } from '../utils/age';
import { reviseDiary } from '../services/ark';
import ShareModal from '../components/ShareModal';

type ViewMode = 'viewing' | 'editing' | 'revising' | 'comparing';

export default function DiaryDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { children } = useChildrenStore();
  const { diaries, deleteDiary, updateDiary } = useDiariesStore();
  const { conversations } = useConversationsStore();

  const [viewMode, setViewMode] = useState<ViewMode>('viewing');
  const [showConv, setShowConv] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [originalContent, setOriginalContent] = useState('');
  const [currentContent, setCurrentContent] = useState('');
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [error, setError] = useState<string | null>(null);

  const diary = diaries.find((d) => d.id === id);
  const child = diary ? children.find((c) => c.id === diary.childId) : undefined;
  const conversation = diary ? conversations.find((c) => c.id === diary.conversationId) : undefined;
  const moodLabel = diary ? getMoodLabel(diary.moodEmoji) : '开心';

  // 构建对话历史（如果有的话）
  const conversationHistory = conversation && child
    ? conversation.messages
        .map((m) => `${m.role === 'assistant' ? 'AI' : child.nickname}: ${m.content}`)
        .join('\n')
    : '';

  const startEditing = () => {
    if (!diary) return;
    setOriginalContent(diary.content);
    setCurrentContent(diary.content);
    setRevisionFeedback('');
    setViewMode('editing');
  };

  const cancelEditing = () => {
    setViewMode('viewing');
    setRevisionFeedback('');
    setError(null);
  };

  const handleRevise = async () => {
    if (!revisionFeedback.trim() || !diary || !child) return;

    setViewMode('revising');
    setError(null);

    try {
      const age = calculateAge(child.birthday);
      const revisedContent = await reviseDiary(
        originalContent,
        revisionFeedback,
        conversationHistory,
        age
      );

      setCurrentContent(revisedContent);
      setViewMode('comparing');
    } catch (err) {
      setError('修改日记时出错了，请重试');
      console.error('Failed to revise diary:', err);
      setViewMode('editing');
    }
  };

  const acceptRevision = () => {
    if (!diary) return;
    updateDiary(diary.id, { content: currentContent, isEdited: true });
    setViewMode('viewing');
  };

  const rejectRevision = () => {
    setCurrentContent(originalContent);
    setViewMode('viewing');
  };

  const handleDelete = () => {
    if (!diary) return;
    if (window.confirm('确定要删除这篇日记吗？')) {
      deleteDiary(diary.id);
      navigate('/');
    }
  };

  if (!diary) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-textSub mb-4">找不到这篇日记</p>
          <button
            onClick={() => navigate('/')}
            className="pill-btn pill-btn-primary"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  // 修改中状态
  if (viewMode === 'revising') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg relative">
        <div className="relative z-10 text-center">
          <div className="w-22 h-22 rounded-[28px] bg-blueLight border-3 border-blue flex items-center justify-center text-[44px] mx-auto mb-6 animate-spin">
            ⭐
          </div>
          <h2 className="text-xl font-extrabold text-text mb-2">正在修改日记…</h2>
          <p className="text-textSub text-sm">小星星正在根据你的反馈修改</p>
        </div>
      </div>
    );
  }

  // 编辑状态
  if (viewMode === 'editing') {
    return (
      <div className="min-h-screen p-5 bg-bg">
        <div className="max-w-[420px] mx-auto">
          <div className="card p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">✏️</div>
              <h2 className="text-xl font-bold text-text">修改日记</h2>
              <p className="text-textSub mt-2">告诉 AI 哪些地方需要修改</p>
            </div>

            {/* 原始日记（只读） */}
            <div className="bg-bg rounded-xl p-4 mb-6">
              <p className="text-textSub text-xs mb-2">当前日记：</p>
              <div className="whitespace-pre-wrap text-text text-sm">{diary.content}</div>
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

            {error && (
              <div className="mb-6 p-4 bg-redLight rounded-xl text-red">
                {error}
              </div>
            )}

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
        </div>
      </div>
    );
  }

  // 对比状态
  if (viewMode === 'comparing') {
    return (
      <div className="min-h-screen p-5 bg-bg">
        <div className="max-w-[420px] mx-auto space-y-6">
          {/* 原始版本 */}
          <div className="card p-6 opacity-70">
            <div className="flex items-center justify-between mb-4">
              <span className="text-textSub font-medium">原始版本</span>
            </div>
            <div className="whitespace-pre-wrap text-text text-sm">{originalContent}</div>
          </div>

          {/* 修改版本 */}
          <div className="card p-6 border-green">
            <div className="flex items-center justify-between mb-4">
              <span className="text-text font-bold">✨ 修改版本</span>
            </div>
            <div className="whitespace-pre-wrap text-text text-base leading-relaxed">
              {currentContent}
            </div>
          </div>

          {/* 选择按钮 */}
          <div className="space-y-3">
            <button onClick={acceptRevision} className="w-full pill-btn pill-btn-primary">
              ✅ 保存修改
            </button>
            <button onClick={rejectRevision} className="w-full pill-btn pill-btn-secondary">
              ❌ 取消修改
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 查看模式（主要设计）
  return (
    <div className="min-h-screen bg-bg">
      {/* Hero */}
      <div
        className="bg-gradient-to-br from-green to-blue px-5 pt-[18px] pb-11 rounded-b-[32px] relative overflow-hidden"
      >
        {/* Decorative shapes */}
        <div className="absolute -top-[10px] right-5 w-20 h-20 rounded-full bg-white/12" />
        <div className="absolute bottom-[10px] left-[10px] w-[50px] h-[50px] rounded-[14px] bg-white/8 rotate-[15deg]" />

        <div className="relative z-1">
          <button
            onClick={() => navigate('/')}
            className="bg-white/20 border-none rounded-[10px] px-4 py-[9px] text-sm font-bold text-white cursor-pointer backdrop-blur-md"
          >
            ← 返回
          </button>

          <div className="flex items-end justify-between mt-5">
            <div>
              <div className="text-2xl font-extrabold text-white">
                {formatDisplayDate(diary.date)}
              </div>
              <div className="flex items-center gap-2 mt-[6px]">
                <span className="text-xs text-white/80 font-semibold">☀️ 晴天</span>
                <span className="text-xs px-[10px] py-[3px] rounded-lg bg-white/20 text-white font-bold">
                  {moodLabel}
                </span>
              </div>
            </div>
            <div className="text-[52px] leading-none">
              {diary.moodEmoji || '😊'}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 -mt-5 relative z-10">
        <div className="card p-[22px] px-5">
          <div className="flex items-center gap-2 mb-[14px]">
            <div className="w-7 h-7 rounded-[10px] bg-greenLight border-2 border-green/30 flex items-center justify-center text-sm">
              {child?.avatar || '🐻'}
            </div>
            <span className="text-sm font-bold text-text">{child?.nickname}的日记</span>
          </div>
          <p className="text-base leading-loose text-text font-medium m-0 whitespace-pre-wrap">
            {diary.content}
          </p>
        </div>

        {/* Conversation toggle */}
        {conversation && conversation.messages.length > 0 && (
          <button
            onClick={() => setShowConv(!showConv)}
            className="w-full mt-[10px] card py-[14px] px-[18px] flex items-center justify-between cursor-pointer text-sm font-bold text-textSub"
          >
            <span>💬 查看原始对话</span>
            <span
              className="text-xs transition-transform"
              style={{ transform: showConv ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              ▼
            </span>
          </button>
        )}

        {showConv && conversation && (
          <div className="card p-[14px] px-4 mt-[6px] animate-slide-up">
            {conversation.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2 mb-[10px] ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-[26px] h-[26px] rounded-lg flex-shrink-0 flex items-center justify-center text-sm ${
                    msg.role === 'user' ? 'bg-greenLight' : 'bg-blueLight'
                  }`}
                >
                  {msg.role === 'user' ? child?.avatar || '🐻' : '⭐'}
                </div>
                <div
                  className={`px-[13px] py-[9px] rounded-xl text-sm leading-6 text-text font-medium max-w-[78%] ${
                    msg.role === 'user' ? 'bg-greenLight' : 'bg-bg'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-[14px] pb-6">
          <button
            onClick={startEditing}
            className="flex-1 card py-[13px] text-sm font-bold text-textSub flex items-center justify-center gap-1 cursor-pointer"
          >
            ✏️ 编辑
          </button>
          <button
            onClick={() => setShowShareModal(true)}
            className="flex-1 card py-[13px] text-sm font-bold text-textSub flex items-center justify-center gap-1 cursor-pointer"
          >
            📤 分享
          </button>
          {import.meta.env.DEV && (
            <button
              onClick={handleDelete}
              className="flex-1 card py-[13px] text-sm font-bold text-textSub flex items-center justify-center gap-1 cursor-pointer"
            >
              🗑️ 删除
            </button>
          )}
        </div>
      </div>

      {/* 分享弹窗 */}
      {showShareModal && diary && child && (
        <ShareModal
          childName={child.nickname}
          date={diary.date}
          content={diary.content}
          moodEmoji={diary.moodEmoji}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
