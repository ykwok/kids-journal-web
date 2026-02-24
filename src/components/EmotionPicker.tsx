import React from 'react';

interface EmotionPickerProps {
  onSelect: (emoji: string) => void;
}

const EMOTIONS = [
  { emoji: '😊', label: '开心', bg: '#DCFCE7', color: '#16A34A' },
  { emoji: '😢', label: '难过', bg: '#DBEAFE', color: '#2563EB' },
  { emoji: '😠', label: '生气', bg: '#FEE2E2', color: '#DC2626' },
  { emoji: '😨', label: '害怕', bg: '#F3E8FF', color: '#9333EA' },
  { emoji: '🤩', label: '惊喜', bg: '#FEF9C3', color: '#CA8A04' },
  { emoji: '😌', label: '平静', bg: '#E0F2FE', color: '#0284C7' },
];

const EmotionPicker: React.FC<EmotionPickerProps> = ({ onSelect }) => {
  return (
    <div className="flex justify-between max-w-[360px] mx-auto">
      {EMOTIONS.map((e) => (
        <button
          key={e.emoji}
          onClick={() => onSelect(e.emoji)}
          className="flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer p-[6px] transition-transform hover:scale-110 hover:-translate-y-1"
        >
          <div
            className="w-[52px] h-[52px] rounded-2xl flex items-center justify-center text-2xl"
            style={{
              backgroundColor: e.bg,
              border: `2px solid ${e.color}33`,
              boxShadow: `0 3px 0 ${e.color}22`,
            }}
          >
            {e.emoji}
          </div>
          <span
            className="text-xs font-bold"
            style={{ color: e.color }}
          >
            {e.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default EmotionPicker;
