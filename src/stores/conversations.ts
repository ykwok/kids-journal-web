import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, Message } from '../types';

interface ConversationsState {
  conversations: Conversation[];
  startConversation: (childId: string) => Conversation;
  addMessage: (conversationId: string, message: Omit<Message, 'id' | 'createdAt'>) => void;
  endConversation: (conversationId: string) => void;
  abandonConversation: (conversationId: string) => void;
}

export const useConversationsStore = create<ConversationsState>()(
  persist(
    (set) => ({
      conversations: [],
      startConversation: (childId) => {
        const newConversation: Conversation = {
          id: crypto.randomUUID(),
          childId,
          messages: [],
          status: 'active',
          startedAt: new Date().toISOString(),
        };

        set((state) => {
          // 只保留最近 50 个对话
          const updatedConversations = [...state.conversations, newConversation].slice(-50);
          return { conversations: updatedConversations };
        });

        return newConversation;
      },
      addMessage: (conversationId, messageData) => set((state) => ({
        conversations: state.conversations.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: [
                  ...conv.messages,
                  {
                    ...messageData,
                    id: crypto.randomUUID(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : conv
        ),
      })),
      endConversation: (conversationId) => set((state) => ({
        conversations: state.conversations.map((conv) =>
          conv.id === conversationId
            ? { ...conv, status: 'completed', endedAt: new Date().toISOString() }
            : conv
        ),
      })),
      abandonConversation: (conversationId) => set((state) => ({
        conversations: state.conversations.map((conv) =>
          conv.id === conversationId
            ? { ...conv, status: 'abandoned', endedAt: new Date().toISOString() }
            : conv
        ),
      })),
    }),
    {
      name: 'kid-diary-conversations',
    }
  )
);
