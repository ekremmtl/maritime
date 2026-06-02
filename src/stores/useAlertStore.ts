import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { AlertState, Alert } from '@/types/alerts';

export const useAlertStore = create<AlertState>()(
  subscribeWithSelector((set, get) => ({
    allAlerts: [],
    activeAlerts: [],
    acknowledgedIds: new Set<string>(),
    dismissedFromBanner: new Set<string>(),

    loadAlerts: () => {
      import('@/data/mockAlerts').then(({ MOCK_ALERTS }) => {
        set({ allAlerts: MOCK_ALERTS });
      });
    },

    syncAlerts: (currentSimTime: number) => {
      const { allAlerts, activeAlerts, acknowledgedIds } = get();
      const activeIds = new Set(activeAlerts.map((a) => a.id));

      const newAlerts: Alert[] = [];
      for (const alert of allAlerts) {
        if (!activeIds.has(alert.id) && alert.triggerTime <= currentSimTime) {
          newAlerts.push(alert);
        }
      }

      if (newAlerts.length > 0) {
        set({ activeAlerts: [...activeAlerts, ...newAlerts] });
      }

      if (acknowledgedIds.size > 0) {
        const filtered = get().activeAlerts.filter((a) => !acknowledgedIds.has(a.id));
        if (filtered.length !== get().activeAlerts.length) {
          set({ activeAlerts: filtered });
        }
      }
    },

    acknowledgeAlert: (id: string) => {
      const { acknowledgedIds } = get();
      const next = new Set(acknowledgedIds);
      next.add(id);
      set({
        acknowledgedIds: next,
        activeAlerts: get().activeAlerts.filter((a) => a.id !== id),
      });
    },

    clearAcknowledged: () => set({ acknowledgedIds: new Set() }),

    dismissFromBanner: (id: string) => {
      const next = new Set(get().dismissedFromBanner);
      next.add(id);
      set({ dismissedFromBanner: next });
    },
  })),
);
