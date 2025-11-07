# Card Minder

Card Minder is a local-first web dashboard that helps households stay on top of shared credit card bills. Add multiple people, assign cards, tune reminder cadences, and see every upcoming nudge at a glance.

## ✨ Highlights

- Multi-person roster with shared ownership of cards
- Adjustable reminder presets (gentle, standard, urgent) plus custom lead times per card
- Upcoming reminder timeline that surfaces the next nudges across the household
- Quick inline editing for due days, statement amounts, and responsibility hand-offs
- Light/Dark themes with automatic preference detection, stored in localStorage

## 🧱 Tech Stack

- [Next.js 14 (App Router)](https://nextjs.org/)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) for design system utilities
- [Zustand](https://github.com/pmndrs/zustand) for local-first state and persistence via `localStorage`
- [date-fns](https://date-fns.org/) for due-date math

## 🚀 Getting Started

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## 🧮 Usage Tips

1. Add each person involved with shared credit card payments.
2. Assign credit cards to owners, set due-day and amount, then choose a reminder preset or custom cadence.
3. Use the “Upcoming nudges” feed to review everything that is going to ping people this week.
4. Transfer cards between people whenever responsibilities shift — reminders update instantly.

All information lives in the browser; no data leaves your machine.

## 📦 Production Build

```bash
npm run build
npm start
```

## 📝 License

MIT — feel free to remix Card Minder for your own household or team. Contributions are welcome!
