import Link from "next/link";
import { store } from "@/config/store";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${store.name}, home`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <path className="fill-primary" d="M16 1l4.400 4.400h6.200v6.200L31 16l-4.400 4.400v6.200h-6.200L16 31l-4.400-4.400H5.400v-6.200L1 16l4.400-4.400V5.400h6.200z" />
        <path className="fill-saffron" d="M16 11l5 5-5 5-5-5z" />
      </svg>
      <span className="display text-xl">{store.name}</span>
    </Link>
  );
}
