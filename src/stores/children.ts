import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Child } from '../types';

interface ChildrenState {
  children: Child[];
  activeChildId: string | null;
  addChild: (child: Omit<Child, 'id' | 'createdAt'>) => void;
  removeChild: (id: string) => void;
  setActiveChild: (id: string | null) => void;
}

export const useChildrenStore = create<ChildrenState>()(
  persist(
    (set) => ({
      children: [],
      activeChildId: null,
      addChild: (childData) => set((state) => {
        const newChild: Child = {
          ...childData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        return {
          children: [...state.children, newChild],
          // 如果是第一个孩子，自动设置为活跃
          activeChildId: state.children.length === 0 ? newChild.id : state.activeChildId,
        };
      }),
      removeChild: (id) => set((state) => ({
        children: state.children.filter((child) => child.id !== id),
        activeChildId: state.activeChildId === id
          ? (state.children.find((child) => child.id !== id)?.id || null)
          : state.activeChildId,
      })),
      setActiveChild: (id) => set({ activeChildId: id }),
    }),
    {
      name: 'kid-diary-children',
    }
  )
);
