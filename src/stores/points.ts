import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PointsRecord, PointsBalance } from '../types';

interface PointsState {
  pointsRecords: PointsRecord[];
  pointsBalances: PointsBalance[];
  addPoints: (childId: string, amount: number, reason: PointsRecord['reason'], description: string, date: string) => void;
  getBalance: (childId: string) => PointsBalance;
  getStreak: (childId: string) => number;
  getTotalPoints: (childId: string) => number;
  hasEarnedToday: (childId: string, date: string) => boolean;
  recordDiaryPoints: (childId: string, date: string) => { daily: number; streak: number; total: number } | null;
  getRecordsByChild: (childId: string) => PointsRecord[];
}

function getYesterday(dateStr: string): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

export const usePointsStore = create<PointsState>()(
  persist(
    (set, get) => ({
      pointsRecords: [],
      pointsBalances: [],

      getBalance: (childId: string) => {
        const balances = get().pointsBalances;
        let balance = balances.find((b) => b.childId === childId);
        if (!balance) {
          balance = { childId, totalPoints: 0, currentStreak: 0, lastDiaryDate: null };
        }
        return balance;
      },

      getStreak: (childId: string) => {
        return get().getBalance(childId).currentStreak;
      },

      getTotalPoints: (childId: string) => {
        return get().getBalance(childId).totalPoints;
      },

      hasEarnedToday: (childId: string, date: string) => {
        const records = get().pointsRecords;
        return records.some((r) => r.childId === childId && r.date === date && r.reason === 'daily');
      },

      addPoints: (childId: string, amount: number, reason: PointsRecord['reason'], description: string, date: string) => {
        const record: PointsRecord = {
          id: crypto.randomUUID(),
          childId,
          amount,
          reason,
          description,
          date,
          createdAt: new Date().toISOString(),
        };

        set((state) => {
          const balances = [...state.pointsBalances];
          let balanceIndex = balances.findIndex((b) => b.childId === childId);
          if (balanceIndex === -1) {
            balances.push({ childId, totalPoints: 0, currentStreak: 0, lastDiaryDate: null });
            balanceIndex = balances.length - 1;
          }
          balances[balanceIndex] = {
            ...balances[balanceIndex],
            totalPoints: balances[balanceIndex].totalPoints + amount,
          };

          return {
            pointsRecords: [...state.pointsRecords, record],
            pointsBalances: balances,
          };
        });
      },

      recordDiaryPoints: (childId: string, date: string) => {
        const state = get();

        if (state.hasEarnedToday(childId, date)) {
          return null;
        }

        const balance = state.getBalance(childId);
        const yesterday = getYesterday(date);
        const lastDiaryDate = balance.lastDiaryDate;

        let newStreak = 1;
        let streakBonus = 0;

        if (lastDiaryDate === yesterday) {
          newStreak = balance.currentStreak + 1;
        } else if (lastDiaryDate === date) {
          newStreak = balance.currentStreak;
        }

        if (newStreak >= 3) {
          streakBonus = 5;
        }

        state.addPoints(childId, 10, 'daily', `完成 ${date} 日记`, date);
        if (streakBonus > 0) {
          state.addPoints(childId, streakBonus, 'streak', `连续 ${newStreak} 天写日记奖励`, date);
        }

        set((s) => {
          const balances = [...s.pointsBalances];
          let balanceIndex = balances.findIndex((b) => b.childId === childId);
          if (balanceIndex === -1) {
            balances.push({ childId, totalPoints: 0, currentStreak: 0, lastDiaryDate: null });
            balanceIndex = balances.length - 1;
          }
          balances[balanceIndex] = {
            ...balances[balanceIndex],
            currentStreak: newStreak,
            lastDiaryDate: date,
          };
          return { pointsBalances: balances };
        });

        return { daily: 10, streak: streakBonus, total: 10 + streakBonus };
      },

      getRecordsByChild: (childId: string) => {
        return get().pointsRecords.filter((r) => r.childId === childId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
    }),
    {
      name: 'kid-diary-points',
    }
  )
);
