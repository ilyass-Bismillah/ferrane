"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { useOrders } from "@/stores/orders";

export function TrackForm() {
  const router = useRouter();
  const orders = useOrders();
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    const number = Number(String(form.get("number")).replace(/\D/g, ""));
    const order = orders.find((candidate) => candidate.number === number && candidate.email === email);
    // One message for both fields, so it never says which orders exist.
    if (!order) return setError("No order matches that number and email in this browser.");
    router.push(`/order/${order.id}`);
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <TextField name="number" label="Order number" inputMode="numeric" placeholder="1001" required />
      <TextField name="email" label="Email" type="email" autoComplete="email" required />
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="max-sm:w-full">Show my order</Button>
    </form>
  );
}
