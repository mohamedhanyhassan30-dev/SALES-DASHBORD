'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ClientData } from '@/lib/types';

type QuoteState = {
  selectedServices: string[];
  addOrRemoveService: (serviceId: string) => void;
  reset: () => void;
  includeTax: boolean;
  setIncludeTax: (value: boolean) => void;
  client: ClientData;
  setClient: (payload: ClientData) => void;
  comparePlan: string[];
  toggleCompare: (serviceId: string) => void;
};

const initialClient = { name: '', company: '', phone: '', email: '', notes: '' };

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      selectedServices: [],
      includeTax: true,
      client: initialClient,
      comparePlan: [],
      addOrRemoveService: (serviceId) => {
        const current = get().selectedServices;
        set({
          selectedServices: current.includes(serviceId)
            ? current.filter((id) => id !== serviceId)
            : [...current, serviceId]
        });
      },
      setIncludeTax: (value) => set({ includeTax: value }),
      setClient: (payload) => set({ client: payload }),
      reset: () => set({ selectedServices: [], includeTax: true, client: initialClient, comparePlan: [] }),
      toggleCompare: (serviceId) => {
        const comparePlan = get().comparePlan;
        if (comparePlan.includes(serviceId)) {
          set({ comparePlan: comparePlan.filter((id) => id !== serviceId) });
          return;
        }
        if (comparePlan.length >= 2) return;
        set({ comparePlan: [...comparePlan, serviceId] });
      }
    }),
    {
      name: 'quote-storage-v1',
      storage: createJSONStorage(() => localStorage)
    }
  )
);
