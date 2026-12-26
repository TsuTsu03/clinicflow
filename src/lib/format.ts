import { toDate } from "@/domain/schedule";

export const clock = (minute: number) =>
  toDate("2000-01-01", minute).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const range = (start: number, minutes: number) => `${clock(start)} to ${clock(start + minutes)}`;

const day = (options: Intl.DateTimeFormatOptions) => (date: string) => toDate(date).toLocaleDateString("en-US", options);
export const longDay = day({ weekday: "long", month: "long", day: "numeric" });
export const shortDay = day({ weekday: "short", month: "short", day: "numeric" });
export const weekday = day({ weekday: "short" });
export const monthDay = day({ month: "short", day: "numeric" });
export const fullDay = day({ month: "long", day: "numeric", year: "numeric" });

export const timestamp = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
export const timeOfDay = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
