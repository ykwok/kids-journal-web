import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Diary } from '../types';

interface DiariesState {
  diaries: Diary[];
  addDiary: (diary: Omit<Diary, 'id' | 'createdAt' | 'isEdited'>) => void;
  updateDiary: (id: string, updates: Partial<Omit<Diary, 'id' | 'childId' | 'conversationId' | 'createdAt'>>) => void;
  deleteDiary: (id: string) => void;
  getDiariesByChild: (childId: string) => Diary[];
}

export const useDiariesStore = create<DiariesState>()(
  persist(
    (set, get) => ({
      diaries: [],
      addDiary: (diaryData) => set((state) => ({
        diaries: [...state.diaries, {
          ...diaryData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          isEdited: false,
        }],
      })),
      updateDiary: (id, updates) => set((state) => ({
        diaries: state.diaries.map((diary) =>
          diary.id === id
            ? {
                ...diary,
                ...updates,
                isEdited: true,
              }
            : diary
        ),
      })),
      deleteDiary: (id) => set((state) => ({
        diaries: state.diaries.filter((diary) => diary.id !== id),
      })),
      getDiariesByChild: (childId) => {
        const diaries = get().diaries;
        return diaries
          .filter((diary) => diary.childId === childId)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      },
    }),
    {
      name: 'kid-diary-diaries',
    }
  )
);
