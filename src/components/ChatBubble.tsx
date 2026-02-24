import React from 'react';

interface ChatBubbleProps {
  role: 'assistant' | 'user';
  content: string;
  type?: 'text' | 'emotion';
  avatar?: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ role, content, type = 'text', avatar }) => {
  const isAssistant = role === 'assistant';

  return (
    <div
      className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} items-end gap-2 animate-pop-in`}
    >
      {isAssistant && (
        <div className="w-8 h-8 rounded-[10px] bg-blueLight border-2 border-blue/30 flex items-center justify-center text-base flex-shrink-0">
          ⭐
        </div>
      )}
      <div
        className={`max-w-[72%] px-4 py-3 text-base leading-relaxed font-medium ${
          isAssistant
            ? 'bg-white text-text border-2 border-border shadow-card-sm rounded-[18px_18px_18px_6px]'
            : 'bg-blue text-white rounded-[18px_18px_6px_18px] shadow-[0_3px_0_#1D4ED8]'
        }`}
      >
        {type === 'emotion' ? (
          <div className="text-4xl">{content}</div>
        ) : (
          <div>{content}</div>
        )}
      </div>
      {!isAssistant && (
        <div className="w-8 h-8 rounded-[10px] bg-greenLight border-2 border-green/30 flex items-center justify-center text-base flex-shrink-0">
          {avatar || '🐻'}
        </div>
      )}
    </div>
  );
};

export default ChatBubble;
