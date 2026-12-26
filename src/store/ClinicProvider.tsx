"use client";
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { actorById } from "@/domain/directory";
import { dateOf } from "@/domain/schedule";
import type { Command, EventBody, Result } from "@/domain/types";
import { viewFor } from "@/domain/view";
import { outcomeText, rejectionText } from "@/lib/messages";
import { memoryStorage, openIndexedDb } from "./storage";
import { type ClinicStore, createStore } from "./store";

type Session = { store: ClinicStore; persistent: boolean };

async function openSession(): Promise<Session> {
  let persistent = true;
  const storage = await openIndexedDb().catch(() => {
    persistent = false;
    return memoryStorage();
  });
  const channel = "BroadcastChannel" in window ? new BroadcastChannel("clinicflow") : undefined;
  const store = createStore({ storage, locks: navigator.locks, channel });
  await store.reload();
  // Catches up a tab that slept through a message, or a browser without BroadcastChannel.
  window.addEventListener("focus", () => void store.reload());
  return { store, persistent };
}

let opening: Promise<Session> | undefined;

export type Message = { text: string; tone: "ok" | "problem" };

function useClinicValue({ store, persistent }: Session, actorId: string) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)!;
  const [now, setNow] = useState(() => new Date());
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const actor = useMemo(() => actorById(actorId)!, [actorId]);
  const view = useMemo(() => viewFor(actor, snapshot.state, snapshot.log, now), [actor, snapshot, now]);

  const send = useCallback((command: Command) => store.dispatch(actor, command), [store, actor]);
  const run = useCallback(
    async (command: Command): Promise<Result<EventBody[]>> => {
      const result = await send(command);
      const { state, log } = store.getSnapshot()!;
      setMessage(
        result.ok
          ? { text: outcomeText(result.value, viewFor(actor, state, log, new Date())), tone: "ok" }
          : { text: rejectionText(result.error), tone: "problem" },
      );
      return result;
    },
    [store, actor, send],
  );

  const today = dateOf(now);
  return {
    view,
    now,
    today,
    /** Sends a command and tells the person what happened. */
    run,
    /** Sends a command without a message, for the race page, which shows its own results. */
    send,
    message,
    setMessage,
    persistent,
    recovered: snapshot.recovered,
    outdated: ![...snapshot.state.visits.values()].some((v) => v.date === today),
    reset: store.reset,
    verifyChain: store.verify,
    tamper: () => store.tamper(actor),
    restore: () => store.restore(actor),
  };
}

const ClinicContext = createContext<ReturnType<typeof useClinicValue> | null>(null);

export function useClinic() {
  const clinic = use(ClinicContext);
  if (!clinic) throw new Error("useClinic needs a ClinicProvider above it");
  return clinic;
}

function Ready({ session, actorId, children }: { session: Session; actorId: string; children: ReactNode }) {
  return <ClinicContext value={useClinicValue(session, actorId)}>{children}</ClinicContext>;
}

export function ClinicProvider({ actorId, children }: { actorId: string; children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!window.isSecureContext) {
      setProblem("ClinicFlow needs a secure page (https or localhost) because the audit log uses the browser's built-in cryptography.");
      return;
    }
    opening ??= openSession();
    opening.then(setSession, () => {
      opening = undefined;
      setProblem("The clinic data could not be opened in this browser. Reload the page to try again.");
    });
  }, []);

  if (session) return <Ready session={session} actorId={actorId}>{children}</Ready>;
  return (
    <main className="splash">
      <h1>ClinicFlow</h1>
      <p role={problem ? "alert" : "status"}>{problem || "Opening the clinic..."}</p>
    </main>
  );
}
