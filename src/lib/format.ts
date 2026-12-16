export const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? "" : "s"}`;

/** First letters of the first and last name. */
export const initials = (name: string) =>
  name.trim().split(/\s+/)
    .filter((_, index, words) => index === 0 || index === words.length - 1)
    .map((word) => word[0]?.toUpperCase() ?? "").join("");
