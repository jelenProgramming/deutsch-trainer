# Deutsch Trainer - German verb conjugation drill

You get a pronoun and a verb, you type the conjugated form, it checks right away and shows exactly which
characters were wrong. Verbs you keep missing come back more often (Leitner boxes). No accounts, no backend,
progress is saved in your browser.

**Live:** https://deutsch-trainer-orcin.vercel.app

## What it drills

- **Präsens** (present tense): irregular, modal, regular and separable verbs (`anrufen`, `aufstehen`, ...),
  filterable by group.
- **Perfekt**, only the `haben` vs `sein` choice. You see the participle and type the right form of the
  auxiliary, so a wrong answer tells you it was the auxiliary and not the participle you didn't know.
- **DE + EN / Nur Deutsch** switch in the header hides the English hints once you don't need them.
- Answers are lenient: `ae`/`oe`/`ue`/`ss` count for umlauts and `ß`, the point is the conjugation, not the
  keyboard layout.

## How it works

- `src/leitner.js` - every verb sits in one of 5 boxes. Right answer moves it one box up, wrong answer back to
  box 1. The next verb is a weighted random pick (box 1 has weight 10, box 5 has weight 1), so weak verbs come up
  much more often. Boxes are saved in `localStorage`.
- `src/diff.js` - strips the matching start and end of your answer and the correct one, whatever is left in the
  middle is highlighted as the mistake. Good enough for single verb forms.
- `src/verbs.js` - all the verb data (six forms per verb for Präsens, auxiliary + participle for Perfekt).
- `src/App.jsx` - the whole UI and state, `src/components/Stats.jsx` - accuracy, streak and the box bar.

## Stack

React 18, Vite, plain CSS, lucide-react icons, IBM Plex fonts via Fontsource. Deployed on Vercel as a static site.

## Run locally

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Sources

- Leitner system (spaced repetition with boxes): https://en.wikipedia.org/wiki/Leitner_system
