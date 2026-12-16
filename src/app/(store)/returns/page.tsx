import type { Metadata } from "next";
import { InfoPage } from "@/components/help/info-page";
import { store } from "@/config/store";

export const metadata: Metadata = { title: "Returns and warranty", description: `You have ${store.returnDays} days to send something back.` };

const steps = [
  ["Write to us", `Send your order number to ${store.email} within ${store.returnDays} days of delivery.`],
  ["Pack it", "Put in everything that was in the box: cables, plug and case. The original box is best, any sturdy one is fine."],
  ["Send it", "Use the label we email you. Returns are free for anything faulty. Otherwise the label costs what standard delivery costs."],
  ["Get your money", "We refund the way you paid, within five working days of the parcel reaching us."],
];

export default function Page() {
  return (
    <InfoPage title="Returns and warranty" intro={`You have ${store.returnDays} days to change your mind, also when you have opened the box.`}>
      <div className="space-y-20">
        <ol className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {steps.map(([title, text], index) => (
            <li key={title} className="flex gap-5 border-t pt-5">
              <span aria-hidden className="display w-8 shrink-0 text-3xl text-signal">{index + 1}</span>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <section className="grid gap-6 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-3">
            <h2 className="display text-3xl">What we cannot take back</h2>
            <p className="max-w-prose text-muted-foreground">
              Earbuds with used ear tips, for hygiene, and anything broken after delivery. If it arrived broken, we replace it.
            </p>
          </div>
          <div id="warranty" className="scroll-mt-24 space-y-3">
            <h2 className="display text-3xl">Warranty</h2>
            <p className="max-w-prose text-muted-foreground">
              Between two and five years, written in the specs of each product. We repair it first, and replace it if we cannot. Worn-out parts and drops are not covered.
            </p>
          </div>
        </section>
      </div>
    </InfoPage>
  );
}
