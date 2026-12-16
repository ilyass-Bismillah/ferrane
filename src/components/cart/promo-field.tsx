"use client";

import { TagIcon, XIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findPromo, PROMOS } from "@/lib/pricing";
import { useCart } from "@/components/cart/use-cart";
import { cart } from "@/stores/cart";

export function PromoField() {
  const { promo } = useCart();
  const [code, setCode] = useState("");
  const [isWrong, setWrong] = useState(false);

  if (promo) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-muted py-1 pr-1 pl-3 text-sm">
        <TagIcon aria-hidden className="size-4" />
        <span><span className="font-semibold">{promo}</span>, {PROMOS[promo]}% off</span>
        <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Remove code" onClick={() => cart.setPromo(null)}><XIcon /></Button>
      </p>
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = findPromo(code);
    setWrong(!found);
    if (found) {
      cart.setPromo(found);
      setCode("");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex gap-2">
        <Input
          aria-label="Promo code"
          aria-invalid={isWrong || undefined}
          aria-describedby={isWrong ? "promo-error" : undefined}
          placeholder="Promo code"
          value={code}
          maxLength={20}
          autoComplete="off"
          onChange={(event) => {
            setCode(event.target.value);
            setWrong(false);
          }}
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" className="h-11" disabled={!code.trim()}>Apply</Button>
      </div>
      {isWrong && <p id="promo-error" role="alert" className="text-sm text-destructive">That code does not exist.</p>}
    </form>
  );
}
