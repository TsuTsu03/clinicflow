import { describe, expect, it } from "vitest";
import { type Action, can } from "./access";
import { decide } from "./clinic";
import { book, chen, desk, kim, NOW, reyes, run, santos } from "./testing";
import type { Actor, Command } from "./types";
import { viewFor } from "./view";

const elenasVisit = { patientId: "santos", doctorId: "reyes" };

describe("access policy", () => {
  it.each([
    ["the front desk reading a clinical note", desk, "read-note"],
    ["the front desk reading a chart", desk, "read-chart"],
    ["the front desk writing a note", desk, "note"],
    ["the front desk starting a visit", desk, "start"],
    ["a doctor reading another doctor's note", chen, "read-note"],
    ["a doctor reading another doctor's visit", chen, "read-visit"],
    ["a doctor completing another doctor's visit", chen, "complete"],
    ["a doctor setting another doctor's status", chen, "set-status"],
    ["a doctor reading the audit log", reyes, "read-audit"],
    ["a patient reading someone else's visit", kim, "read-visit"],
    ["a patient reading someone else's note", kim, "read-note"],
    ["a patient cancelling someone else's visit", kim, "cancel"],
    ["a patient booking for someone else", kim, "book"],
    ["a patient checking themselves in", santos, "check-in"],
    ["a patient writing a note", santos, "note"],
    ["a patient reading the audit log", santos, "read-audit"],
    ["a patient listing patients", santos, "read-patients"],
  ] as [string, Actor, Action][])("denies %s and says why", (_name, actor, action) => {
    const decision = can(actor, action, elenasVisit);
    expect(decision).toEqual({ allowed: false, reason: expect.stringMatching(/\w/) });
  });

  it("denies an action nobody wrote a rule for", () => {
    for (const actor of [desk, reyes, santos]) expect(can(actor, "delete-everything" as Action, elenasVisit).allowed).toBe(false);
  });

  it("denies when the record is missing", () => {
    expect(can(santos, "read-note").allowed).toBe(false);
    expect(can(reyes, "read-note").allowed).toBe(false);
  });

  it("stops a denied command before anything else is checked", () => {
    const state = run([[book("a")]]);
    const command: Command = { type: "cancel", id: "a", version: 99 };
    expect(decide(state, command, kim, NOW)).toMatchObject({ ok: false, error: { code: "denied" } });
  });
});

describe("what each person sees", () => {
  const state = run([
    [book("a")],
    [book("b", { patientId: "kim", doctorId: "chen" })],
    [{ type: "check-in", id: "a", version: 1 }],
    [{ type: "start", id: "a", version: 2 }, reyes],
    [{ type: "note", id: "a", version: 3, title: "Secret title", text: "Secret text" }, reyes],
  ]);
  const view = (actor: Actor) => viewFor(actor, state, [], NOW);
  const ids = (actor: Actor) => view(actor).visits.map((v) => v.id);

  it("filters visits by person", () => {
    expect(ids(desk)).toEqual(["a", "b"]);
    expect(ids(reyes)).toEqual(["a"]);
    expect(ids(kim)).toEqual(["b"]);
  });

  it("shows a note to its doctor and its patient only", () => {
    expect(view(reyes).note("a")).toMatchObject({ allowed: true, note: { text: "Secret text" } });
    expect(view(santos).note("a")).toMatchObject({ allowed: true });
    for (const actor of [desk, chen, kim]) expect(view(actor).note("a").allowed).toBe(false);
  });

  it("never puts note text in the visit list or the audit log", () => {
    const at = NOW.toISOString();
    const event = { seq: 1, at, actor: reyes, prevHash: "", hash: "", body: { type: "noted" as const, id: "a", title: "Secret title", text: "Secret text" } };
    const seen = viewFor(desk, state, [event], NOW);
    expect(seen.audit.allowed).toBe(true);
    expect(JSON.stringify([seen.visits, seen.audit])).not.toContain("Secret");
  });

  it("hides the audit log and the patient list from patients", () => {
    expect(view(santos).audit.allowed).toBe(false);
    expect(view(santos).patients).toEqual([]);
    expect(view(santos).prescriptions.every((p) => p.patientId === "santos")).toBe(true);
  });
});
