export type ReminderIntensity = "gentle" | "standard" | "urgent";

export interface ReminderPreset {
  id: string;
  label: string;
  description: string;
  leadDays: number[];
  intensity: ReminderIntensity;
}

export interface CreditCardAccount {
  id: string;
  nickname: string;
  institution: string;
  dueDay: number;
  autopay: boolean;
  statementAmount?: number;
  notes?: string;
  reminderLeadDays: number[];
  colorHue: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersonProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  colorHue: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderState {
  people: PersonProfile[];
  cards: CreditCardAccount[];
  presets: ReminderPreset[];
  defaultLeadDays: number[];
  lastUpdated: string;
}
