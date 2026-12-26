import { describe, expect, it } from "vitest";
import { EMPTY } from "@/domain/clinic";
import { book, NOW, run, santos } from "@/domain/testing";
import { viewFor } from "@/domain/view";
import { answer } from "./assistant";

const ask = (question: string, state = EMPTY) => answer(question, viewFor(santos, state, [], NOW), NOW);

describe("helper", () => {
  it("answers free times from the real schedule", () => {
    expect(ask("next free slot with Reyes?")).toBe("Dr. Sofia Reyes: Wed, Jan 7 at 9:00 AM");
    expect(ask("next free slot with Reyes?", run([[book("a", { start: 540 })]]))).toBe("Dr. Sofia Reyes: Wed, Jan 7 at 9:30 AM");
  });

  it("answers doctor status, hours and changes", () => {
    expect(ask("is Dr. Chen in?")).toBe("Dr. Marcus Chen, Room 1: out of clinic");
    expect(ask("clinic hours")).toContain("8:00 AM to 6:00 PM");
    expect(ask("I want to cancel my appointment")).toContain("Change");
  });

  it("says what it can do when no rule matches", () => {
    expect(ask("tell me a joke")).toContain("I can answer from the schedule");
  });
});
