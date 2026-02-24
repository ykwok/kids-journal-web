import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useChildrenStore } from '../stores/children';
import { useConversationsStore } from '../stores/conversations';
import { calculateAge } from '../utils/age';
import { getChatSystemPrompt } from '../prompts/chat-system';
import { chatStream } from '../services/ark';
import type { ArkMessage } from '../types';
import { useSpeech } from '../hooks/useSpeech';
import ChatBubble from '../components/ChatBubble';
import EmotionPicker from '../components/EmotionPicker';

const MAX_TURNS = 5;

export default function Chat() {
  const navigate = useNavigate();
  const location = useLocation();
  const { children, activeChildId } = useChildrenStore();
  const { conversations, addMessage, endConversation } = useConversationsStore();
  const { speak, stop } = useSpeech({
    rate: 0.9,
    pitch: 1.1,
    lang: 'zh-CN',
  });

  const [inputText, setInputText] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [currentAiMessage, setCurrentAiMessage] = useState('');
  const [voiceEnabled] = useState(true);
  const [showEmotions, setShowEmotions] = useState(false);
  const [showEmptyDialog, setShowEmptyDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'empty' | 'not-enough'>('empty');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSpokenMessageIdRef = useRef<string | null>(null);
  const hasSentFirstMessageRef = useRef(false);

  // 获取当前对话
  const conversationId = location.state?.conversationId;
  const conversation = conversations.find((c) => c.id === conversationId);
  const activeChild = children.find((c) => c.id === activeChildId) || children[0];

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, currentAiMessage]);

  // 当有新的 AI 消息时自动播报
  useEffect(() => {
    if (!conversation || !voiceEnabled) return;

    const lastMessage = conversation.messages[conversation.messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant' && lastMessage.id !== lastSpokenMessageIdRef.current) {
      lastSpokenMessageIdRef.current = lastMessage.id;
      setTimeout(() => {
        speak(lastMessage.content);
      }, 300);
    }
  }, [conversation?.messages, voiceEnabled, speak]);

  // 如果没有对话或没有儿童，返回首页
  useEffect(() => {
    if (!conversation || !activeChild) {
      navigate('/');
    }
  }, [conversation, activeChild, navigate]);

  // 发送第一条消息（AI 开场白）
  useEffect(() => {
    if (conversation && conversation.messages.length === 0 && !isAiTyping && !hasSentFirstMessageRef.current) {
      hasSentFirstMessageRef.current = true;
      sendFirstMessage();
    }
  }, [conversation?.id, conversation?.messages.length, isAiTyping]);

  const sendFirstMessage = async () => {
    if (!conversation || !activeChild) return;

    setIsAiTyping(true);
    try {
      addMessage(conversation.id, {
        role: 'assistant',
        content: `你好呀，${activeChild.nickname}！今天过得怎么样呀？`,
        type: 'text',
      });
    } catch (error) {
      console.error('Failed to send first message:', error);
    } finally {
      setIsAiTyping(false);
    }
  };

  // 计算当前对话轮数（一问一答算一轮）
  const getCurrentTurn = () => {
    if (!conversation) return 0;
    return Math.floor(conversation.messages.length / 2);
  };

  const handleMessageClick = (content: string, role: 'assistant' | 'user') => {
    if (role === 'assistant' && voiceEnabled) {
      stop();
      speak(content);
    }
  };

  const handleSendMessage = async (content: string, type: 'text' | 'emotion' = 'text') => {
    if (!content.trim() || !conversation || !activeChild || isAiTyping) return;

    stop();

    const userMessage = content.trim();
    setInputText('');
    setIsAiTyping(true);
    setCurrentAiMessage('');
    setShowEmotions(false);

    // 添加用户消息
    addMessage(conversation.id, {
      role: 'user',
      content: userMessage,
      type,
    });

    try {
      const age = calculateAge(activeChild.birthday);
      const today = new Date().toISOString().split('T')[0];
      const systemPrompt = getChatSystemPrompt(age, today);

      // 构建消息历史（包含刚发送的用户消息）
      const messages: ArkMessage[] = [
        { role: 'system', content: systemPrompt },
        ...conversation.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: 'user', content: userMessage },
      ];

      // 检查是否应该结束对话
      const turn = getCurrentTurn() + 1;
      if (turn >= MAX_TURNS) {
        // 强制结束
        await new Promise((resolve) => setTimeout(resolve, 500));
        const finalMessage = '说得真好！让我们来把今天的故事写成日记吧！';
        setCurrentAiMessage(finalMessage);
        addMessage(conversation.id, {
          role: 'assistant',
          content: finalMessage,
          type: 'text',
        });
        setTimeout(() => handleEndConversation(), 1500);
        return;
      }

      // 调用 AI 流式回复
      abortControllerRef.current = new AbortController();
      let aiResponse = '';

      for await (const chunk of chatStream(messages)) {
        aiResponse += chunk;
        setCurrentAiMessage(aiResponse);
      }

      if (aiResponse.trim()) {
        addMessage(conversation.id, {
          role: 'assistant',
          content: aiResponse.trim(),
          type: 'text',
        });
      }

    } catch (error) {
      console.error('Failed to get AI response:', error);
    } finally {
      setIsAiTyping(false);
      setCurrentAiMessage('');
    }
  };

  const handleEndConversation = () => {
    if (!conversation) return;
    stop();

    // 检查用户消息数量
    const userMessages = conversation.messages.filter((m) => m.role === 'user');
    const userMessageCount = userMessages.length;

    // 计算用户输入的总字数
    const totalUserChars = userMessages.reduce((sum, m) => sum + m.content.length, 0);

    // 判断标准：少于2条用户消息，或者总字数少于20字
    const hasEnoughContent = userMessageCount >= 2 && totalUserChars >= 20;

    if (!hasEnoughContent) {
      setDialogMode(userMessageCount === 0 ? 'empty' : 'not-enough');
      setShowEmptyDialog(true);
    } else {
      endConversation(conversation.id);
      navigate('/diary/preview', { state: { conversationId: conversation.id } });
    }
  };

  const handleConfirmExit = () => {
    if (!conversation) return;
    endConversation(conversation.id);
    navigate('/');
  };

  const handleEmotionSelect = (emoji: string) => {
    const emotionLabels: Record<string, string> = {
      '😊': '很开心',
      '😢': '有点难过',
      '😠': '有点生气',
      '😨': '有点害怕',
      '🤩': '超级兴奋',
      '😌': '很平静',
    };
    handleSendMessage(`我今天感觉${emotionLabels[emoji] || emoji}`, 'emotion');
  };

  if (!conversation || !activeChild) {
    return null;
  }

  const turn = getCurrentTurn() + 1;

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="px-[18px] py-[14px] bg-white border-b-2 border-border flex items-center justify-between">
        <div className="flex items-center gap-[10px]">
          <div className="w-10 h-10 rounded-[14px] bg-blueLight border-2 border-blue flex items-center justify-center text-xl">
            ⭐
          </div>
          <div>
            <div className="text-base font-extrabold text-text">小星星</div>
            <div className="text-xs text-textLight font-semibold">正在和{activeChild.nickname}聊天</div>
          </div>
        </div>
        <div className="flex items-center gap-[10px]">
          {/* Turn pills */}
          <div className="flex gap-1 bg-bg rounded-[10px] px-[10px] py-[6px]">
            {[...Array(MAX_TURNS)].map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < turn ? 'bg-green scale-100' : 'bg-border scale-80'
                }`}
              />
            ))}
          </div>
          <button
            onClick={handleEndConversation}
            className="px-[14px] py-2 rounded-[10px] bg-orangeLight border-2 border-orange/30 text-xs font-bold text-orange cursor-pointer"
          >
            结束
          </button>
        </div>
      </header>

      {/* 对话区域 */}
      <main className="flex-1 overflow-y-auto p-4 scroll-smooth">
        <div className="max-w-[480px] mx-auto flex flex-col gap-[10px]">
          {conversation.messages.map((message) => (
            <div
              key={message.id}
              onClick={() => handleMessageClick(message.content, message.role)}
              className={message.role === 'assistant' && voiceEnabled ? 'cursor-pointer' : ''}
            >
              <ChatBubble
                role={message.role}
                content={message.content}
                type={message.type}
                avatar={activeChild.avatar}
              />
            </div>
          ))}

          {/* AI 正在输入的气泡 */}
          {isAiTyping && (
            <div className="flex items-end gap-2 animate-pop-in">
              <div className="w-8 h-8 rounded-[10px] bg-blueLight border-2 border-blue/30 flex items-center justify-center text-base">
                ⭐
              </div>
              <div className="px-5 py-[14px] rounded-[18px_18px_18px_6px] bg-white border-2 border-border shadow-card-sm">
                {currentAiMessage ? (
                  <span className="text-base leading-relaxed font-medium text-text">
                    {currentAiMessage}
                  </span>
                ) : (
                  <div className="flex gap-[5px]">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-blue animate-bounce-light"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* 情绪选择器 */}
      {showEmotions && (
        <div className="px-4 py-[14px] bg-white border-t-2 border-border animate-slide-up">
          <EmotionPicker onSelect={handleEmotionSelect} />
        </div>
      )}

      {/* 底部输入区域 */}
      <footer
        className={`px-[14px] py-[10px] pb-[18px] bg-white ${
          showEmotions ? '' : 'border-t-2 border-border'
        }`}
      >
        <div className="flex items-end gap-2 max-w-[480px] mx-auto">
          <button
            onClick={() => setShowEmotions(!showEmotions)}
            className={`w-12 h-12 rounded-[14px] flex-shrink-0 flex items-center justify-center text-2xl cursor-pointer transition-all border-2 ${
              showEmotions
                ? 'bg-greenLight border-green shadow-[0_3px_0_rgba(34,197,94,0.27)]'
                : 'bg-bg border-border shadow-card-sm'
            }`}
          >
            😊
          </button>
          <div className="flex-1 flex bg-bg rounded-[14px] border-2 border-border">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
              placeholder="说点什么吧…"
              disabled={isAiTyping}
              className="flex-1 px-4 py-[13px] bg-transparent border-none outline-none text-base font-medium text-text"
            />
          </div>
          <button
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim() || isAiTyping}
            className={`w-12 h-12 rounded-[14px] flex-shrink-0 flex items-center justify-center text-lg font-extrabold cursor-pointer transition-all ${
              inputText.trim()
                ? 'bg-green text-white shadow-[0_3px_0_#16A34A]'
                : 'bg-border text-gray-400 cursor-not-allowed'
            }`}
          >
            ↑
          </button>
        </div>
      </footer>

      {/* 空对话/内容不足确认弹窗 */}
      {showEmptyDialog && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowEmptyDialog(false)}
          />

          {/* Modal */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl p-6 shadow-2xl border-4 border-border w-[320px]">
            <div className="text-5xl mb-4 text-center">
              {dialogMode === 'empty' ? '🤔' : '💬'}
            </div>
            <h2 className="text-xl font-extrabold text-text mb-3 text-center">
              {dialogMode === 'empty' ? '还没有聊天哦' : '再聊多一点吧'}
            </h2>
            <p className="text-textSub text-sm mb-6 text-center">
              {dialogMode === 'empty'
                ? '要不要和小星星聊一聊今天的事，再写成日记？'
                : '目前内容还不够多哦，再多聊几句，日记会更精彩的！'
              }
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEmptyDialog(false)}
                className="flex-1 px-4 py-3 rounded-[14px] bg-bg border-2 border-border text-text font-bold cursor-pointer"
              >
                继续聊天
              </button>
              <button
                onClick={handleConfirmExit}
                className="flex-1 px-4 py-3 rounded-[14px] bg-orangeLight border-2 border-orange text-orange font-bold cursor-pointer"
              >
                退出
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
