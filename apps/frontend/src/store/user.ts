import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { User } from '../interfaces/user';
import { apiService } from '../services/api';

export interface UserStore {
  user: User | null;

  setUser(user: User | null): void;
  logout: () => Promise<void>;
}

// TODO: handle this as a cookie in the future
// the store itself does not need any change
export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: user => set({ user }),
      logout: async () => {
        await apiService.auth.logout();
        set({ user: null });
      },
    }),
    {
      name: 'user-store',
    },
  ),
);
