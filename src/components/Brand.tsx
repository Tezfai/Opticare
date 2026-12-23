import Link from "next/link";

export default function Brand({ home = "/" }: { home?: string }) {
  return (
    <Link
      href={home}
      aria-label="Opticare home"
      className="inline-flex shrink-0 items-center gap-2 text-[1.5rem] font-bold tracking-[-.055em]"
    >
      <svg
        aria-hidden="true"
        width="40"
        height="36"
        viewBox="0 0 44 40"
        fill="none"
        className="text-primary"
      >
        <path
          d="M3 20C14 2 30 2 41 20 30 38 14 38 3 20Z"
          stroke="currentColor"
          strokeWidth="4.6"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="20" r="8" fill="currentColor" />
        <circle cx="25" cy="17" r="2.3" fill="white" />
      </svg>
      Opticare
    </Link>
  );
}
