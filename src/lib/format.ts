import { store } from "@/config/store";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: store.timeZone,
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? "" : "s"}`;
