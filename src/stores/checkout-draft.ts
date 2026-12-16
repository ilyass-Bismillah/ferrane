import { z } from "zod";
import type { Address, DeliveryMethod, PaymentMethod } from "@/lib/types";
import { createStore } from "@/stores/local-store";
import { savedAddressShape } from "@/stores/profile";

export const EMPTY_ADDRESS: Address = {
  full_name: "", phone: "", address: "", address_extra: "", city: "", region: "", postal_code: "", country: "",
};

export type CheckoutDraft = {
  /** The open step, from 0. The ones before it are filled in. */
  step: number;
  email: string;
  address: Address;
  save_address: boolean;
  method: DeliveryMethod;
  payment: PaymentMethod;
  billing_same: boolean;
  billing: Address;
  note: string;
};

const EMPTY: CheckoutDraft = {
  step: 0, email: "", address: EMPTY_ADDRESS, save_address: true, method: "standard", payment: "card",
  billing_same: true, billing: EMPTY_ADDRESS, note: "",
};

/** Saved on every keystroke, so a refresh in the middle of checkout loses nothing. */
const saved = createStore<CheckoutDraft>(
  "halfwave.checkout.v1",
  z.object({
    step: z.int().min(0).max(3), email: z.string(), address: savedAddressShape, save_address: z.boolean(),
    method: z.enum(["standard", "express"]), payment: z.enum(["card", "paypal", "on_delivery"]),
    billing_same: z.boolean(), billing: savedAddressShape, note: z.string(),
  }),
  EMPTY,
);

export const useCheckoutDraft = saved.useValue;
export const checkoutDraft = {
  get: saved.get,
  set: (change: Partial<CheckoutDraft>) => saved.set((current) => ({ ...current, ...change })),
  clear: () => saved.set(() => EMPTY),
};
