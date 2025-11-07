"use client";

import { differenceInCalendarDays } from "date-fns";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuid } from "uuid";
import type {
  CreditCardAccount,
  PersonProfile,
  ReminderPreset,
  ReminderState
} from "../types";

const STORE_KEY = "card-minder-state";

type ReminderStore = ReminderState & {
  addPerson: (payload: Omit<PersonProfile, "id" | "createdAt" | "updatedAt">) => void;
  updatePerson: (
    id: string,
    payload: Partial<Omit<PersonProfile, "id" | "createdAt">>
  ) => void;
  removePerson: (id: string) => void;
  addCard: (
    payload: Omit<CreditCardAccount, "id" | "createdAt" | "updatedAt">
  ) => void;
  updateCard: (
    id: string,
    payload: Partial<Omit<CreditCardAccount, "id" | "ownerId" | "createdAt">>
  ) => void;
  removeCard: (id: string) => void;
  assignCardToPerson: (cardId: string, ownerId: string) => void;
  resetPresets: () => void;
};

const basePresets: ReminderPreset[] = [
  {
    id: "gentle",
    label: "Gentle nudges",
    description: "Friendly pings 5 and 2 days before due date.",
    leadDays: [5, 2],
    intensity: "gentle"
  },
  {
    id: "standard",
    label: "Standard cadence",
    description: "Reminders 7, 3, and 1 day before due.",
    leadDays: [7, 3, 1],
    intensity: "standard"
  },
  {
    id: "urgent",
    label: "High stakes",
    description: "Escalates at 10, 5, 3, and 1 day before due date.",
    leadDays: [10, 5, 3, 1],
    intensity: "urgent"
  }
];

const nowIso = () => new Date().toISOString();

const computeDefaultState = (): ReminderState => ({
  people: [],
  cards: [],
  presets: basePresets,
  defaultLeadDays: basePresets[1]?.leadDays ?? [7, 3, 1],
  lastUpdated: nowIso()
});

const mutateLastUpdated = (state: ReminderState) => ({
  ...state,
  lastUpdated: nowIso()
});

const findNextHue = (existing: number[]) => {
  const candidateHues = [12, 32, 45, 120, 160, 210, 275, 320];
  for (const hue of candidateHues) {
    if (!existing.includes(hue)) {
      return hue;
    }
  }
  return Math.floor(Math.random() * 360);
};

export const useReminderStore = create<ReminderStore>()(
  persist(
    (set, get) => ({
      ...computeDefaultState(),
      addPerson: (payload) =>
        set((state) => {
          const hue = findNextHue(state.people.map((p) => p.colorHue));
          const newPerson: PersonProfile = {
            id: uuid(),
            createdAt: nowIso(),
            updatedAt: nowIso(),
            ...payload,
            colorHue: payload.colorHue ?? hue
          };
          return mutateLastUpdated({
            ...state,
            people: [...state.people, newPerson]
          });
        }),
      updatePerson: (id, payload) =>
        set((state) => {
          const people = state.people.map((person) =>
            person.id === id
              ? {
                  ...person,
                  ...payload,
                  updatedAt: nowIso()
                }
              : person
          );
          return mutateLastUpdated({
            ...state,
            people
          });
        }),
      removePerson: (id) =>
        set((state) => {
          const cards = state.cards.filter((card) => card.ownerId !== id);
          const people = state.people.filter((person) => person.id !== id);
          return mutateLastUpdated({
            ...state,
            people,
            cards
          });
        }),
      addCard: (payload) =>
        set((state) => {
          const owner = state.people.find(
            (person) => person.id === payload.ownerId
          );
          if (!owner) {
            return state;
          }
          const newCard: CreditCardAccount = {
            id: uuid(),
            createdAt: nowIso(),
            updatedAt: nowIso(),
            ...payload
          };
          return mutateLastUpdated({
            ...state,
            cards: [...state.cards, newCard]
          });
        }),
      updateCard: (id, payload) =>
        set((state) => {
          const cards = state.cards.map((card) =>
            card.id === id
              ? {
                  ...card,
                  ...payload,
                  updatedAt: nowIso()
                }
              : card
          );
          return mutateLastUpdated({
            ...state,
            cards
          });
        }),
      removeCard: (id) =>
        set((state) => {
          const cards = state.cards.filter((card) => card.id !== id);
          return mutateLastUpdated({
            ...state,
            cards
          });
        }),
      assignCardToPerson: (cardId, ownerId) =>
        set((state) => {
          const cards = state.cards.map((card) =>
            card.id === cardId
              ? {
                  ...card,
                  ownerId,
                  updatedAt: nowIso()
                }
              : card
          );
          return mutateLastUpdated({
            ...state,
            cards
          });
        }),
      resetPresets: () =>
        set((state) =>
          mutateLastUpdated({
            ...state,
            presets: basePresets,
            defaultLeadDays: basePresets[1]?.leadDays ?? [7, 3, 1]
          })
        )
    }),
    {
      name: STORE_KEY,
      version: 1,
      partialize: (state) => ({
        people: state.people,
        cards: state.cards,
        presets: state.presets,
        defaultLeadDays: state.defaultLeadDays,
        lastUpdated: state.lastUpdated
      })
    }
  )
);

export const getNextDueDate = (dueDay: number, from = new Date()): Date => {
  const current = new Date(from);
  const candidate = new Date(
    current.getFullYear(),
    current.getMonth(),
    Math.min(
      dueDay,
      new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate()
    )
  );
  if (candidate < current) {
    candidate.setMonth(candidate.getMonth() + 1);
  }
  return candidate;
};

export const computeReminderWindows = (
  dueDay: number,
  leadDays: number[],
  from = new Date()
) => {
  const due = getNextDueDate(dueDay, from);
  const windows = leadDays
    .map((days) => ({
      days,
      date: new Date(due.getFullYear(), due.getMonth(), due.getDate() - days),
      delta: days
    }))
    .filter((entry) => entry.days >= 0)
    .sort((a, b) => a.days - b.days);
  return windows.map((window) => ({
    ...window,
    formatted: window.date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    }),
    isUpcoming: differenceInCalendarDays(window.date, from) >= 0
  }));
};
