import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PlayerProfile } from '@shared/types';
interface ParticipantAuthState {
  participant: PlayerProfile | null;
  isLoggedIn: boolean;
  login: (participant: PlayerProfile) => void;
  logout: () => void;
}
export const useParticipantAuthStore = create<ParticipantAuthState>()(
  persist(
    (set) => ({
      participant: null,
      isLoggedIn: false,
      login: (participant) => set({ participant, isLoggedIn: true }),
      logout: () => set({ participant: null, isLoggedIn: false }),
    }),
    {
      name: 'participant-auth-storage',
    }
  )
);