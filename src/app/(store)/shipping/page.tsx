import type { Metadata } from "next";
import { InfoPage } from "@/components/help/info-page";
import { CountrySelect } from "@/components/market/country-select";
import { DeliveryTable } from "@/components/market/delivery-table";
import { ZonePrices } from "@/components/market/zone-prices";
import { COUNTRIES } from "@/data/countries";

export const metadata: Metadata = { title: "Delivery", description: "Delivery times and costs for every country we ship to." };

export default function Page() {
  return (
    <InfoPage title="Delivery" intro={`We deliver to ${COUNTRIES.length} countries. Choose yours to see the dates for an order placed today.`}>
      <div className="space-y-20">
        <section aria-label="Your country" className="grid grid-cols-1 gap-8 rounded-2xl bg-muted p-6 sm:p-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div className="space-y-2">
            <label htmlFor="shipping-country" className="font-medium">Deliver to</label>
            <CountrySelect id="shipping-country" />
          </div>
          <DeliveryTable />
        </section>
        <section className="space-y-6">
          <h2 className="display text-3xl">Every region</h2>
          <ZonePrices />
        </section>
        <section className="grid gap-8 sm:grid-cols-3">
          {[
            ["Working days", "Monday to Friday, counted from the day after your order."],
            ["Tracking", "Every parcel has a number. It is on your order page from the start."],
            ["Express", "Costs its extra on top, also when standard delivery is free."],
          ].map(([title, text]) => (
            <div key={title} className="space-y-1 border-t pt-4">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </InfoPage>
  );
}
