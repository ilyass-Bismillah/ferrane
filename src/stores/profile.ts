import { z } from "zod";
import type { Address, Profile } from "@/lib/types";
import { createStore } from "@/stores/local-store";

type Profiles = { profiles: Profile[]; current: string | null };

const text = z.string();
export const savedAddressShape = z.object({
  full_name: text, phone: text, address: text, address_extra: text, city: text, region: text, postal_code: text, country: text,
});

const saved = createStore<Profiles>(
  "halfwave.profiles.v1",
  z.object({
    profiles: z.array(z.object({
      id: text, full_name: text, email: text, phone: text, created_at: text,
      addresses: z.array(savedAddressShape.extend({ id: text, label: text })),
      default_address: text.nullable(),
    })),
    current: text.nullable(),
  }),
  { profiles: [], current: null },
);

const currentOf = ({ profiles, current }: Profiles) => profiles.find(({ id }) => id === current) ?? null;
const byEmail = (email: string) => saved.get().profiles.find((candidate) => candidate.email === email);

function update(change: (profile: Profile) => Profile) {
  saved.set((state) => ({
    ...state,
    profiles: state.profiles.map((candidate) => (candidate.id === state.current ? change(candidate) : candidate)),
  }));
}

/** The signed-in customer, or null. */
export const useProfile = () => currentOf(saved.useValue());

/**
 * There is no password on purpose. A profile never leaves this browser, so a
 * password would protect nothing and people might type one they use elsewhere.
 */
export const profiles = {
  /** Returns false when the email already has a profile here. */
  create(values: Pick<Profile, "full_name" | "email">): boolean {
    if (byEmail(values.email)) return false;
    const created: Profile = {
      ...values, id: crypto.randomUUID(), phone: "", created_at: new Date().toISOString(), addresses: [], default_address: null,
    };
    saved.set((state) => ({ profiles: [...state.profiles, created], current: created.id }));
    return true;
  },
  signIn(email: string): boolean {
    const found = byEmail(email);
    if (found) saved.set((state) => ({ ...state, current: found.id }));
    return Boolean(found);
  },
  signOut: () => saved.set((state) => ({ ...state, current: null })),
  /** Returns false when another profile uses the email. */
  update(values: Pick<Profile, "full_name" | "email" | "phone">): boolean {
    const owner = byEmail(values.email);
    if (owner && owner.id !== saved.get().current) return false;
    update((current) => ({ ...current, ...values }));
    return true;
  },
  saveAddress(values: Address & { label: string }, id: string = crypto.randomUUID()) {
    update((current) => ({
      ...current,
      addresses: current.addresses.some((item) => item.id === id)
        ? current.addresses.map((item) => (item.id === id ? { ...values, id } : item))
        : [...current.addresses, { ...values, id }],
      default_address: current.default_address ?? id,
    }));
  },
  removeAddress(id: string) {
    update((current) => {
      const addresses = current.addresses.filter((item) => item.id !== id);
      return {
        ...current, addresses,
        default_address: current.default_address === id ? (addresses[0]?.id ?? null) : current.default_address,
      };
    });
  },
  setDefaultAddress: (id: string) => update((current) => ({ ...current, default_address: id })),
};
