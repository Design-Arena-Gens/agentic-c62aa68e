"use client";

import { useMemo, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { clsx } from "clsx";
import {
  computeReminderWindows,
  getNextDueDate,
  useReminderStore
} from "../store/reminder-store";
import type { CreditCardAccount, PersonProfile, ReminderPreset } from "../types";
import { ReminderChip } from "./reminder-chip";
import { EmptyState } from "./empty-state";

interface PersonWithCards extends PersonProfile {
  cards: CreditCardAccount[];
}

interface UpcomingReminder {
  card: CreditCardAccount;
  owner: PersonProfile;
  dueDate: Date;
  reminderDate: Date;
  daysBefore: number;
  isDueSoon: boolean;
}

const pickAccent = (baseHue: number, offset = 12) => {
  const hue = (baseHue + offset + 360) % 360;
  return `hsl(${hue} 80% 45%)`;
};

const toNumberArray = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => Number.parseInt(item, 10))
    .filter((num) => Number.isFinite(num) && num >= 0)
    .sort((a, b) => a - b);

const nextHue = (used: number[]) => {
  const palette = [210, 330, 45, 120, 265, 15, 180, 90];
  for (const hue of palette) {
    if (!used.includes(hue)) {
      return hue;
    }
  }
  return Math.floor(Math.random() * 360);
};

export function Dashboard() {
  const {
    people,
    cards,
    presets,
    defaultLeadDays,
    addPerson,
    removePerson,
    updatePerson,
    addCard,
    updateCard,
    removeCard,
    assignCardToPerson,
    resetPresets
  } = useReminderStore();
  const [selectedPreset, setSelectedPreset] = useState<string>("standard");

  const peopleWithCards: PersonWithCards[] = useMemo(
    () =>
      people.map((person) => ({
        ...person,
        cards: cards.filter((card) => card.ownerId === person.id)
      })),
    [people, cards]
  );

  const upcoming: UpcomingReminder[] = useMemo(() => {
    const now = new Date();
    const result: UpcomingReminder[] = [];
    for (const card of cards) {
      const owner = people.find((person) => person.id === card.ownerId);
      if (!owner) continue;
      const dueDate = getNextDueDate(card.dueDay, now);
      const windows = computeReminderWindows(
        card.dueDay,
        card.reminderLeadDays,
        now
      );
      windows.forEach((window) => {
        if (!window.isUpcoming) return;
        result.push({
          card,
          owner,
          dueDate,
          reminderDate: window.date,
          daysBefore: window.days,
          isDueSoon: window.days <= 3
        });
      });
    }
    return result.sort((a, b) => a.reminderDate.getTime() - b.reminderDate.getTime());
  }, [cards, people]);

  const presetMap = useMemo(
    () =>
      presets.reduce<Record<string, ReminderPreset>>((acc, preset) => {
        acc[preset.id] = preset;
        return acc;
      }, {}),
    [presets]
  );

  return (
    <div className="space-y-10">
      <section className="glass relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-80" />
        <div className="relative flex flex-col gap-8 px-6 py-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Shared accountability
            </div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Keep every card current, together.
            </h2>
            <p className="max-w-xl text-sm text-slate-500 dark:text-slate-300">
              Track every household credit card, align due dates, and schedule
              nudges so no payment slips through. Optimized for roommates,
              partners, and families.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                ✅ Local-first
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                🔄 Sync-ready
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                🔔 Smart reminders
              </span>
            </div>
          </div>
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white/70 p-4 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900/60">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-200">
              Household mood
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-primary">{
                people.length
              }</span>
              <span className="text-xs text-slate-500">People</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-primary">{
                cards.length
              }</span>
              <span className="text-xs text-slate-500">Cards tracked</span>
            </div>
            <div className="text-xs text-slate-400">
              Preset cadence:{" "}
              <strong className="text-slate-500 dark:text-slate-200">
                {defaultLeadDays.join(", ")} day(s) before
              </strong>
            </div>
            <button
              className="text-xs font-medium text-primary underline-offset-2 hover:underline"
              type="button"
              onClick={() => resetPresets()}
            >
              Reset presets
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <article className="glass lg:col-span-2">
          <div className="space-y-6 p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">Upcoming nudges</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Automatic reminders prioritized by urgency.
                </p>
              </div>
            </header>
            <div className="space-y-4">
              {upcoming.length === 0 && (
                <EmptyState
                  title="No reminders scheduled yet"
                  description="Add a person and card to see upcoming nudges here."
                />
              )}
              {upcoming.slice(0, 6).map((reminder) => (
                <div
                  key={`${reminder.card.id}-${reminder.daysBefore}`}
                  className={clsx(
                    "flex items-center justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/70 px-5 py-4 transition dark:border-slate-800/50 dark:bg-slate-900/50",
                    reminder.isDueSoon &&
                      "border-warning/40 bg-warning/10 dark:border-warning/30 dark:bg-warning/10"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="inline-flex h-12 w-12 items-center justify-center rounded-2xl font-semibold text-white shadow-inner"
                      style={{
                        backgroundImage: `linear-gradient(145deg, hsl(${reminder.card.colorHue} 80% 50%), ${pickAccent(reminder.card.colorHue)})`
                      }}
                    >
                      {reminder.owner.name.charAt(0)}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">
                        {reminder.card.nickname} • {reminder.card.institution}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {reminder.owner.name} • Due{" "}
                        {format(reminder.dueDate, "MMM d")} (
                        {formatDistanceToNow(reminder.dueDate, {
                          addSuffix: true
                        })}
                        )
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-semibold text-primary">
                      {format(reminder.reminderDate, "MMM d")}
                    </div>
                    <div className="text-slate-400">
                      {reminder.daysBefore} day(s) before
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
        <aside className="glass">
          <div className="space-y-5 p-6">
            <header>
              <h3 className="text-lg font-semibold">Reminder cadence</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a template to apply while creating cards.
              </p>
            </header>
            <div className="space-y-3">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPreset(preset.id)}
                  className={clsx(
                    "w-full rounded-2xl border px-4 py-3 text-left transition",
                    selectedPreset === preset.id
                      ? "border-primary/50 bg-primary/10 text-primary shadow-sm dark:border-primary/60 dark:bg-primary/10"
                      : "border-slate-200 bg-white/70 text-slate-600 hover:border-primary/30 hover:text-primary dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{preset.label}</span>
                    {selectedPreset === preset.id && (
                      <span className="text-xs font-semibold uppercase text-primary">
                        active
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </div>
                  <ReminderChip days={preset.leadDays} />
                </button>
              ))}
            </div>
            <AddPresetHint />
          </div>
        </aside>
      </section>

      <section className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Household roster</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Assign cards and responsibilities to each person.
            </p>
          </div>
          <AddPersonButton
            onCreate={(payload) => {
              addPerson(payload);
            }}
            existingHues={people.map((person) => person.colorHue)}
          />
        </header>
        {peopleWithCards.length === 0 ? (
          <EmptyState
            title="No teammates yet"
            description="Add everyone who shares credit card responsibilities. We'll help divide and conquer."
          />
        ) : (
          <div className="card-grid">
            {peopleWithCards.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                presets={presets}
                defaultLeadDays={presetMap[selectedPreset]?.leadDays ?? defaultLeadDays}
                onUpdatePerson={updatePerson}
                onRemovePerson={removePerson}
                onAddCard={(payload) => {
                  const colorHue =
                    person.cards.length === 0
                      ? person.colorHue
                      : nextHue(person.cards.map((card) => card.colorHue));
                  addCard({
                    ...payload,
                    ownerId: person.id,
                    colorHue
                  });
                }}
                onUpdateCard={updateCard}
                onRemoveCard={removeCard}
                onTransferCard={assignCardToPerson}
                household={people}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface PersonCardProps {
  person: PersonWithCards;
  presets: ReminderPreset[];
  defaultLeadDays: number[];
  household: PersonProfile[];
  onUpdatePerson: (
    id: string,
    payload: Partial<Omit<PersonProfile, "id" | "createdAt">>
  ) => void;
  onRemovePerson: (id: string) => void;
  onAddCard: (
    payload: Omit<CreditCardAccount, "id" | "createdAt" | "updatedAt" | "ownerId">
  ) => void;
  onUpdateCard: (
    id: string,
    payload: Partial<Omit<CreditCardAccount, "id" | "ownerId" | "createdAt">>
  ) => void;
  onRemoveCard: (id: string) => void;
  onTransferCard: (cardId: string, ownerId: string) => void;
}

function PersonCard({
  person,
  presets,
  defaultLeadDays,
  household,
  onUpdatePerson,
  onRemovePerson,
  onAddCard,
  onUpdateCard,
  onRemoveCard,
  onTransferCard
}: PersonCardProps) {
  const [showCardForm, setShowCardForm] = useState(false);

  const [personForm, setPersonForm] = useState({
    name: person.name,
    email: person.email ?? "",
    phone: person.phone ?? ""
  });

  const handlePersonSave = () => {
    onUpdatePerson(person.id, {
      ...personForm,
      colorHue: person.colorHue
    });
  };

  return (
    <div className="glass flex flex-col gap-5 p-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-semibold text-white shadow-lg"
            style={{
              backgroundImage: `linear-gradient(145deg, hsl(${person.colorHue} 75% 52%), ${pickAccent(person.colorHue)})`
            }}
          >
            {person.name[0]?.toUpperCase() ?? "?"}
          </span>
          <div className="space-y-1">
            <input
              className="w-full rounded-lg border border-transparent bg-transparent text-lg font-semibold outline-none focus:border-primary/40 focus:bg-white/60 focus:ring-2 focus:ring-primary/20 dark:focus:bg-slate-900/60"
              value={personForm.name}
              onChange={(event) =>
                setPersonForm((prev) => ({
                  ...prev,
                  name: event.target.value
                }))
              }
              onBlur={handlePersonSave}
            />
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <label className="flex items-center gap-2 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                <span>📧</span>
                <input
                  className="min-w-[120px] bg-transparent outline-none placeholder:text-slate-400"
                  value={personForm.email}
                  placeholder="email"
                  onChange={(event) =>
                    setPersonForm((prev) => ({
                      ...prev,
                      email: event.target.value
                    }))
                  }
                  onBlur={handlePersonSave}
                />
              </label>
              <label className="flex items-center gap-2 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                <span>📱</span>
                <input
                  className="min-w-[120px] bg-transparent outline-none placeholder:text-slate-400"
                  value={personForm.phone}
                  placeholder="phone"
                  onChange={(event) =>
                    setPersonForm((prev) => ({
                      ...prev,
                      phone: event.target.value
                    }))
                  }
                  onBlur={handlePersonSave}
                />
              </label>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="rounded-full border border-danger/40 bg-danger/10 px-3 py-1 text-xs font-semibold text-danger transition hover:bg-danger/20"
          onClick={() => onRemovePerson(person.id)}
        >
          Remove
        </button>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold">Cards</h4>
          <button
            type="button"
            className="text-xs font-medium text-primary underline-offset-2 hover:underline"
            onClick={() => setShowCardForm((prev) => !prev)}
          >
            {showCardForm ? "Close" : "Add new card"}
          </button>
        </div>
        {showCardForm && (
          <AddCardForm
            defaultLeadDays={defaultLeadDays}
            presets={presets}
            onSubmit={(payload) => {
              onAddCard(payload);
              setShowCardForm(false);
            }}
            onDismiss={() => setShowCardForm(false)}
          />
        )}

        {person.cards.length === 0 ? (
          <EmptyState
            title="No cards assigned"
            description="Add a card to start tracking reminders for this person."
            compact
          />
        ) : (
          <div className="space-y-3">
            {person.cards.map((card) => (
              <CardAccordion
                key={card.id}
                card={card}
                household={household}
                onUpdateCard={onUpdateCard}
                onRemoveCard={onRemoveCard}
                onTransferCard={onTransferCard}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface AddCardFormProps {
  defaultLeadDays: number[];
  presets: ReminderPreset[];
  onSubmit: (
    payload: Omit<CreditCardAccount, "id" | "createdAt" | "updatedAt" | "ownerId">
  ) => void;
  onDismiss: () => void;
}

function AddCardForm({
  defaultLeadDays,
  presets,
  onSubmit,
  onDismiss
}: AddCardFormProps) {
  const [form, setForm] = useState({
    nickname: "",
    institution: "",
    dueDay: 1,
    autopay: true,
    statementAmount: "",
    notes: "",
    reminderLeadDays: defaultLeadDays.join(", ")
  });

  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const leadDays = selectedPreset
      ? presets.find((preset) => preset.id === selectedPreset)?.leadDays ??
        defaultLeadDays
      : toNumberArray(form.reminderLeadDays);
    onSubmit({
      nickname: form.nickname || "Card",
      institution: form.institution || "Issuer",
      dueDay: Number(form.dueDay),
      autopay: form.autopay,
    statementAmount: form.statementAmount
      ? Number.parseFloat(form.statementAmount)
      : undefined,
    notes: form.notes || undefined,
    reminderLeadDays: leadDays.length ? leadDays : defaultLeadDays,
    colorHue: Math.floor(Math.random() * 360)
  });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white/60 p-4 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/40"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Card nickname
          </span>
          <input
            required
            value={form.nickname}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, nickname: event.target.value }))
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Issuer / Bank
          </span>
          <input
            required
            value={form.institution}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, institution: event.target.value }))
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Due day
          </span>
          <input
            type="number"
            min={1}
            max={31}
            value={form.dueDay}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                dueDay: Number(event.target.value)
              }))
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Statement amount (optional)
          </span>
          <input
            type="number"
            min={0}
            step={0.01}
            value={form.statementAmount}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                statementAmount: event.target.value
              }))
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.autopay}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, autopay: event.target.checked }))
          }
          className="h-4 w-4 rounded border border-slate-300 text-primary focus:ring-primary"
        />
        <span className="text-xs font-medium text-slate-500">
          Autopay is enabled
        </span>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Reminder cadence (days before due)
        </span>
        <input
          value={form.reminderLeadDays}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              reminderLeadDays: event.target.value
            }))
          }
          disabled={Boolean(selectedPreset)}
          placeholder="e.g. 10, 5, 2"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:disabled:bg-slate-800"
        />
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                setSelectedPreset((prev) =>
                  prev === preset.id ? null : preset.id
                )
              }
              className={clsx(
                "rounded-full border px-3 py-1 text-xs font-medium transition",
                selectedPreset === preset.id
                  ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
                  : "border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Notes
        </span>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, notes: event.target.value }))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
        />
      </label>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={onDismiss}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
        >
          Save card
        </button>
      </div>
    </form>
  );
}

interface CardAccordionProps {
  card: CreditCardAccount;
  household: PersonProfile[];
  onUpdateCard: (
    id: string,
    payload: Partial<Omit<CreditCardAccount, "id" | "ownerId" | "createdAt">>
  ) => void;
  onRemoveCard: (id: string) => void;
  onTransferCard: (cardId: string, ownerId: string) => void;
}

function CardAccordion({
  card,
  household,
  onUpdateCard,
  onRemoveCard,
  onTransferCard
}: CardAccordionProps) {
  const [open, setOpen] = useState(false);
  const [leadDaysDraft, setLeadDaysDraft] = useState(() =>
    card.reminderLeadDays.join(", ")
  );

  const dueDate = getNextDueDate(card.dueDay);
  const windows = computeReminderWindows(card.dueDay, card.reminderLeadDays);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/70 shadow-sm transition hover:shadow-md dark:border-slate-800/60 dark:bg-slate-900/40">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-center gap-4">
          <span
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-inner"
            style={{
              backgroundImage: `linear-gradient(160deg, hsl(${card.colorHue} 85% 48%), ${pickAccent(card.colorHue, 35)})`
            }}
          >
            {card.nickname[0]?.toUpperCase() ?? "C"}
          </span>
          <div>
            <div className="text-sm font-semibold">
              {card.nickname} • {card.institution}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Due {format(dueDate, "MMM d")} (
              {card.autopay ? "Autopay on" : "Manual pay"}) •{" "}
              {windows
                .filter((entry) => entry.isUpcoming)
                .map((entry) => `${entry.days}d`)
                .join(", ") || "No upcoming reminders"}
            </div>
          </div>
        </div>
        <span className="text-xs text-slate-400">
          {open ? "Hide" : "Manage"}
        </span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-slate-200/60 px-5 py-5 text-sm dark:border-slate-800/60">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Nickname
              </span>
              <input
                value={card.nickname}
                onChange={(event) =>
                  onUpdateCard(card.id, { nickname: event.target.value })
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Institution
              </span>
              <input
                value={card.institution}
                onChange={(event) =>
                  onUpdateCard(card.id, { institution: event.target.value })
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Due day
              </span>
              <input
                type="number"
                min={1}
                max={31}
                value={card.dueDay}
                onChange={(event) =>
                  onUpdateCard(card.id, { dueDay: Number(event.target.value) })
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Statement amount
              </span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={card.statementAmount ?? ""}
                onChange={(event) =>
                  onUpdateCard(card.id, {
                    statementAmount: event.target.value
                      ? Number.parseFloat(event.target.value)
                      : undefined
                  })
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={card.autopay}
              onChange={(event) =>
                onUpdateCard(card.id, { autopay: event.target.checked })
              }
              className="h-4 w-4 rounded border border-slate-300 text-primary focus:ring-primary"
            />
            <span className="text-xs font-medium text-slate-500">
              Autopay is enabled
            </span>
          </label>
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Reminder cadence
            </span>
            <input
              value={leadDaysDraft}
              onChange={(event) => setLeadDaysDraft(event.target.value)}
              onBlur={() =>
                onUpdateCard(card.id, {
                  reminderLeadDays: toNumberArray(leadDaysDraft)
                })
              }
              placeholder="e.g. 7,3,1"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
            <ReminderChip
              days={card.reminderLeadDays}
              label="Upcoming pings"
            />
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Notes
            </span>
            <textarea
              rows={2}
              value={card.notes ?? ""}
              onChange={(event) =>
                onUpdateCard(card.id, { notes: event.target.value })
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500">
              Transfer responsibility
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {household.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onTransferCard(card.id, member.id)}
                  className={clsx(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    member.id === card.ownerId
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900"
                  )}
                >
                  {member.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="space-y-1">
              <div>
                <strong>Next due:</strong> {format(dueDate, "MMM d, yyyy")}
              </div>
              <ul className="space-y-1">
                {windows.map((window) => (
                  <li key={window.days}>
                    {window.days} day(s) before • {window.formatted}{" "}
                    {window.isUpcoming ? "(upcoming)" : "(elapsed)"}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="rounded-full border border-danger/50 bg-danger/10 px-3 py-1 text-xs font-semibold text-danger hover:bg-danger/20"
              onClick={() => onRemoveCard(card.id)}
            >
              Remove card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface AddPersonButtonProps {
  onCreate: (payload: Omit<PersonProfile, "id" | "createdAt" | "updatedAt">) => void;
  existingHues: number[];
}

function AddPersonButton({ onCreate, existingHues }: AddPersonButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    const hue = nextHue(existingHues);
    onCreate({
      name: form.name.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      colorHue: hue
    });
    setForm({ name: "", email: "", phone: "" });
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-px hover:brightness-110"
      >
        {isOpen ? "Close" : "Add person"}
      </button>
      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="absolute right-0 top-12 z-10 w-80 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        >
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Name
            </span>
            <input
              required
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Email (optional)
            </span>
            <input
              value={form.email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, email: event.target.value }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Phone (optional)
            </span>
            <input
              value={form.phone}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, phone: event.target.value }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              Add
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AddPresetHint() {
  return (
    <div className="rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 text-xs text-primary">
      <p className="font-semibold">Tip</p>
      <p>
        Want more nuance? Duplicate a preset and customize lead times per card.
        We store everything locally, so it is safe to tinker.
      </p>
    </div>
  );
}
