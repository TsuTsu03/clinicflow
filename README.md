# ClinicFlow

A working clinic schedule that runs entirely in your browser. Book, move and cancel visits, run a waiting room, and check who changed what. Every person in it is fictional.

Live demo: https://clinicflow-beige.vercel.app/

![The front desk view: a day board with four doctors, open visits and a calendar](docs/screenshot.png)

## What it does

- **Booking that cannot double-book.** A visit is refused if the doctor, the room or the patient is already taken, if it falls outside working hours or into a break, or if the time has passed. The refusal names what is in the way and offers the nearest free times.
- **A waitlist that fills gaps.** Cancel or move a visit and the longest-waiting patient whose visit fits the gap is moved in, in the same step.
- **Three points of view.** Front desk, doctor and patient each see their own records only. Switch at the top right. Your place is in the address, so two tabs can be two different people.
- **Live tabs.** A change in one tab shows up in the others. If you act on something another tab has just changed, your action is refused and you see the latest version.
- **An audit log you can check.** Every change is one entry, chained to the one before it with SHA-256. The Audit log page can verify the chain, and has a demo button that quietly edits one entry so you can watch the check find it.
- **A race you can run.** The Book race page sends 20 bookings for one time at once through the normal booking code. One wins, and the other 19 say why they lost.
- **Quick answers.** A small helper that looks up free times, hours and doctor status with fixed rules. It is not AI and says so.

## What it is not

- **There is no server, database or account.** Data lives in this browser's IndexedDB. Clearing site data or choosing "Reset demo data" removes it. Nobody else sees what you do.
- **It is not for real patients.** Do not type real health information into it.
- **The access rules are a demonstration, not a security boundary.** They decide what the screens show and which commands run, but the code and the data are both on your machine, so anyone can get around them with developer tools. A real system has to enforce the same rules on a server.
- **The audit chain detects edits, it does not prevent them.** Someone who can rewrite the whole log can also recalculate every hash, and removing only the newest entries leaves a shorter chain that still verifies. A real system would store the latest hash somewhere the editor cannot reach.

## How it works

```mermaid
flowchart TD
  UI["Screens (React)"] -->|command + version seen| Store
  subgraph Tab["One browser tab"]
    Store["Store: lock, read, decide, append"]
    Decide["decide(): access, version, transition, overlap rules"]
    View["viewFor(): what this person may see"]
    Store --> Decide
    Decide -->|events, or a typed reason why not| Store
    Store -->|state replayed from events| View
    View --> UI
  end
  Store -->|add with unique sequence number| DB[("IndexedDB event log, SHA-256 chained")]
  Store -->|change message| Tabs["Other tabs"]
  Tabs -->|read again| DB
```

| Folder | What is in it |
| --- | --- |
| `src/domain` | All the rules, as plain TypeScript without React or browser UI. `clinic.ts` (transitions, commands, waitlist), `schedule.ts` (overlaps, free times), `access.ts` (who may do what), `audit.ts` (hash chain), `view.ts` (what each person sees), `seed.ts` (demo data) |
| `src/store` | Storage, validation of stored data, locking and tab updates |
| `src/components` | Screens. A lint rule stops them from importing the store or the rules that change state |
| `src/lib` | Wording, dates, page addresses and the helper |

## Decisions and trade-offs

**Store events, not the current state.** The log of what happened is the only thing saved, and the schedule is rebuilt from it. This gives the audit log for free and makes illegal steps impossible to store quietly. The cost is replaying the log on every change. That takes about a millisecond for the demo's 200 or so events; past roughly 10,000 it would need snapshots.

**IndexedDB instead of localStorage.** Each event is added under its sequence number, which must be unique, so two tabs can never both write entry 57. A cancellation and the promotion it causes are saved in one transaction. localStorage would be less code but offers neither guarantee.

**Web Locks on top, but not required.** The lock makes tabs take turns, so a command normally decides once. If the browser has no Web Locks, the unique sequence number still catches the collision and the command reads the log and decides again. The tests cover both paths.

**Commands carry the version they were based on.** If the record has moved on, the command is refused instead of overwriting. The person sometimes has to repeat an action, which is better than silently losing someone else's change. New records use version 0, so a repeated click cannot book twice.

**One access function, denied by default.** `can(actor, action, record)` is the only place that answers "may they?". It guards every command, filters every read and builds the menu. A missing rule means missing data on screen, not a leak.

**Conflicts name the time, not the patient.** A patient who picks a taken time learns that the doctor is busy, never who is booked.

**Clinic time is your local time.** That keeps a public demo sensible for visitors anywhere. A real clinic would fix its own time zone.

**The demo day stops at 3 PM.** If you open it in the evening, the sample visits stay as they were at 3 PM, so there are still patients in the waiting room. Bookings always use the real time.

## Run it

You need Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. There is nothing to configure.

## Tests and checks

```bash
npm test            # rules, access, audit chain, storage and tab behaviour (Vitest)
npm run typecheck
npm run lint
npm run build
```

The tests use a fake IndexedDB, so they need no browser. The same four checks run on every pull request and on every push to `main`.

Built with Next.js 15, React 19 and TypeScript. The only runtime dependencies are Next.js and React.
