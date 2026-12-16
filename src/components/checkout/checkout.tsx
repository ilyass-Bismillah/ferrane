"use client";

import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AddressText } from "@/components/address-text";
import { AddressStep } from "@/components/checkout/address-step";
import { CheckoutSummary } from "@/components/checkout/checkout-summary";
import { DeliveryStep } from "@/components/checkout/delivery-step";
import { PaymentStep } from "@/components/checkout/payment-step";
import { ReviewStep } from "@/components/checkout/review-step";
import { EmptyState } from "@/components/empty-state";
import { useMarket } from "@/components/market/market-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatWindow } from "@/lib/dates";
import { METHOD_LABEL, PAYMENT_LABEL } from "@/lib/order-status";
import { arrivalFor } from "@/lib/pricing";
import { checkAddress, emailSchema } from "@/lib/validation";
import { useCart } from "@/components/cart/use-cart";
import { checkoutDraft, useCheckoutDraft } from "@/stores/checkout-draft";
import { useHydrated, useToday } from "@/stores/local-store";
import { orders } from "@/stores/orders";
import { profiles, useProfile } from "@/stores/profile";

export function Checkout() {
  const isReady = useHydrated();
  return isReady ? <Steps /> : <Skeleton className="h-112" />;
}

function Steps() {
  const router = useRouter();
  const draft = useCheckoutDraft();
  const profile = useProfile();
  const { country } = useMarket();
  const { count, hasProblem } = useCart();
  const today = useToday();
  const [isPlaced, setPlaced] = useState(false);
  const [problem, setProblem] = useState("");

  const address = { ...draft.address, country: country.code };
  const contactIsValid = emailSchema.safeParse({ email: draft.email }).success && !checkAddress(address, country).errors;
  // Another country can need a postal code that the saved address does not have.
  const step = contactIsValid ? draft.step : 0;
  const goTo = (next: number) => checkoutDraft.set({ step: next });

  function place() {
    const result = orders.place({
      country, address, email: draft.email.trim().toLowerCase(), billing: draft.billing_same ? null : draft.billing,
      method: draft.method, payment: draft.payment, note: draft.note, profileId: profile?.id ?? null,
    });
    if (!result.ok) return setProblem(result.message);

    const isKnown = profile?.addresses.some((saved) =>
      saved.address === address.address && saved.city === address.city && saved.country === address.country);
    if (profile && draft.save_address && !isKnown) {
      profiles.saveAddress({ ...address, label: address.city });
      if (!profile.phone) profiles.update({ ...profile, phone: address.phone });
    }
    setPlaced(true);
    checkoutDraft.clear();
    router.push(`/order/${result.order.id}`);
  }

  if (isPlaced) return <p role="status" className="py-16 text-lg">Opening your order.</p>;
  if (count === 0) {
    return (
      <EmptyState title="Your cart is empty" action={<Button asChild size="lg"><Link href="/shop">Browse products</Link></Button>}>
        Add something first, then come back here.
      </EmptyState>
    );
  }

  const sections: { title: string; content: ReactNode; summary: ReactNode }[] = [
    {
      title: "Contact and address",
      content: <AddressStep onDone={() => goTo(1)} />,
      summary: <><p className="break-all">{draft.email}</p><AddressText address={address} /></>,
    },
    {
      title: "Delivery",
      content: <DeliveryStep onDone={() => goTo(2)} />,
      summary: <p>{METHOD_LABEL[draft.method]}{today && `, arrives ${formatWindow(arrivalFor(country.zone, draft.method, today))}`}</p>,
    },
    {
      title: "Payment",
      content: <PaymentStep onDone={() => goTo(3)} />,
      summary: <p>{PAYMENT_LABEL[draft.payment]}{!draft.billing_same && `, billed to ${draft.billing.full_name}, ${draft.billing.city}`}</p>,
    },
    { title: "Review", content: <ReviewStep problem={problem} isBlocked={hasProblem} onPlace={place} />, summary: null },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <ol className="max-lg:order-2">
        {sections.map(({ title, content, summary }, index) => (
          <Section
            key={title}
            number={index + 1}
            title={title}
            state={index === step ? "open" : index < step ? "done" : "ahead"}
            summary={summary}
            onEdit={() => goTo(index)}
          >
            {content}
          </Section>
        ))}
      </ol>
      <CheckoutSummary />
    </div>
  );
}

type SectionProps = {
  number: number;
  title: string;
  state: "open" | "done" | "ahead";
  summary: ReactNode;
  onEdit: () => void;
  children: ReactNode;
};

function Section({ number, title, state, summary, onEdit, children }: SectionProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(state === "open");

  // Moving on puts the next step in view and tells screen readers where they are.
  useEffect(() => {
    if (state === "open" && !wasOpen.current) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    }
    wasOpen.current = state === "open";
  }, [state]);

  return (
    <li className="border-b py-6 first:border-t" aria-current={state === "open" ? "step" : undefined}>
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${state === "ahead" ? "bg-secondary text-muted-foreground" : "bg-primary text-primary-foreground"}`}
        >
          {state === "done" ? <CheckIcon className="size-4" /> : number}
        </span>
        <h2 ref={heading} tabIndex={-1} className={`display scroll-mt-28 text-2xl outline-none ${state === "ahead" ? "text-muted-foreground" : ""}`}>
          {title}
        </h2>
        {state === "done" && (
          <Button variant="link" className="ml-auto px-0" onClick={onEdit} aria-label={`Change ${title.toLowerCase()}`}>Change</Button>
        )}
      </div>
      {state === "done" && <div className="mt-3 text-muted-foreground sm:pl-12">{summary}</div>}
      <AnimatePresence initial={false}>
        {state === "open" && (
          <motion.div
            className="mt-6 sm:pl-12"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
