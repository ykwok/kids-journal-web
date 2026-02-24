import React from 'react';
import { Diary } from '../types';

interface DiaryCardProps {
  diary: Diary;
  onClick: () => void;
}

const DiaryCard: React.FC<DiaryCardProps> = ({ diary, onClick }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  };

  const getSummary = (content: string, maxLength: number = 50) => {
    return content.length > maxLength
      ? content.substring(0, maxLength) + '...'
      : content;
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md p-4 mb-3 hover:shadow-lg transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4">
        {/* 日期色块 */}
        <div className="bg-peach text-white rounded-lg px-3 py-2 min-w-[60px] text-center">
          <div className="text-lg font-bold">{formatDate(diary.date)}</div>
        </div>

        {/* 内容 */}
        <div className="flex-1">
          <div className="text-warmgray text-lg mb-2">
            {getSummary(diary.content)}
          </div>
          {diary.moodEmoji && (
            <div className="text-2xl">
              {diary.moodEmoji}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiaryCard;
