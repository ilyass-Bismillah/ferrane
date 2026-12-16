import Link from "next/link";
import { store } from "@/config/store";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${store.name}, home`}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <path d="M2 23h6.500C13 23 11.500 8 16 8s3 15 7.500 15H30" fill="none" className="stroke-current" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="display text-xl">{store.name}</span>
    </Link>
  );
}
