/** One set, one stroke weight, drawn on a 20 by 20 grid. */
const PATHS = {
  home: "M3 9.5 10 4l7 5.5V16H12v-4H8v4H3z",
  plus: "M10 4v12M4 10h12",
  calendar: "M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v3M13 3v3",
  doctor: "M6 3v4a4 4 0 0 0 8 0V3M10 11v2.5a3 3 0 0 0 6 0V12M16 9.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4",
  people: "M7.5 9.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5M2.5 16.5c0-2.8 2-4.5 5-4.5s5 1.7 5 4.5M13 4.3a2.75 2.75 0 0 1 0 5M14.5 12.3c1.9.6 3 2.1 3 4.2",
  note: "M5 3h7l3.5 3.5V17H5zM8 9h5M8 12.5h5",
  race: "M3 6h9M3 10h12M3 14h7M12.5 3.5 15 6l-2.5 2.5M15.5 7.5 18 10l-2.5 2.5M10.5 11.5 13 14l-2.5 2.5",
  chain: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1",
  check: "m4.5 10.5 3.5 3.5 7.5-8",
  close: "m5 5 10 10M15 5 5 15",
  lock: "M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9",
  help: "M3 4h14v9.5H9L5.5 17v-3.5H3zM7 8.75h.01M10 8.75h.01M13 8.75h.01",
  left: "m12 5-5 5 5 5",
  right: "m8 5 5 5-5 5",
  menu: "M3 6h14M3 10h14M3 14h14",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
