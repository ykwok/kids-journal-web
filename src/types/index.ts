// src/types/index.ts

export interface PointsRecord {
  id: string;
  childId: string;
  amount: number;
  reason: 'daily' | 'streak' | 'redeem';
  description: string;
  date: string;
  createdAt: string;
}

export interface PointsBalance {
  childId: string;
  totalPoints: number;
  currentStreak: number;
  lastDiaryDate: string | null;
}

export interface Child {
  id: string;                    // crypto.randomUUID()
  nickname: string;
  birthday: string;              // ISO date string
  avatar: string;                // emoji 或预设头像标识
  createdAt: string;
}

export interface Conversation {
  id: string;
  childId: string;
  messages: Message[];
  status: 'active' | 'completed' | 'abandoned';
  moodLabel?: string;
  startedAt: string;
  endedAt?: string;
}

export interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  type: 'text' | 'emotion';     // emotion = 来自情绪面板
  createdAt: string;
}

export interface Diary {
  id: string;
  childId: string;
  conversationId: string;
  date: string;                  // YYYY-MM-DD
  content: string;
  moodEmoji?: string;
  createdAt: string;
  isEdited: boolean;
}

// 火山方舟 API 消息类型
export interface ArkMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
