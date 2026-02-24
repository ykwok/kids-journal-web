import React from 'react';
import { Child } from '../types';

interface ChildAvatarProps {
  child: Child;
  isActive?: boolean;
  onClick?: () => void;
}

const ChildAvatar: React.FC<ChildAvatarProps> = ({ child, isActive = false, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-all ${
        isActive
          ? 'bg-peach bg-opacity-20 border-2 border-peach'
          : 'bg-white hover:bg-peach hover:bg-opacity-10'
      }`}
    >
      <div className="text-6xl">
        {child.avatar}
      </div>
      <div className="text-warmgray font-medium">
        {child.nickname}
      </div>
    </div>
  );
};

export default ChildAvatar;
