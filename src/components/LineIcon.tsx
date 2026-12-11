// Íconos de línea (trazo de 1.6), del mismo estilo que los de FranchiseConcept.
const PATHS = {
  bowl: "M3 11h18a9 9 0 0 1-18 0Zm4-4c1-2 3-2 4 0m2-2c1-2 3-2 4 0",
  clipboard: "M9 4h6v3H9zM7 5H5v15h14V5h-2M8 11h8M8 15h5",
  megaphone: "M3 10v4l4 1 9 4V5L7 9zm4 5v4h3m8-9a3 3 0 0 1 0 4",
  cap: "M2 9l10-5 10 5-10 5zm4 2v5c3 2 9 2 12 0v-5m4-2v6",
  chart: "M4 20V10m6 10V4m6 16v-8m4 8H2",
  handshake: "M3 12l4-4 4 2 3-3 7 5-3 3m-11-1 4 4 2-2 2 2 3-3M3 12l3 3",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  chat: "M4 5h16v11H9l-5 4z",
} as const;

export type LineIconName = keyof typeof PATHS;

export default function LineIcon({ name, size = 22 }: { name: LineIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
