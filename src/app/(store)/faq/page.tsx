import type { Metadata } from "next";
import { FaqList } from "@/components/help/faq-list";
import { InfoPage } from "@/components/help/info-page";
import { store } from "@/config/store";
import { FAQ } from "@/data/help";

export const metadata: Metadata = { title: "Help", description: "Answers about orders, delivery, returns and repairs." };

export default function Page() {
  return (
    <InfoPage title="Questions" intro={`Not here? Write to ${store.email}.`}>
      <div className="space-y-16">
        {FAQ.map(({ topic, items }) => (
          <section key={topic} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 className="display text-3xl">{topic}</h2>
            <FaqList items={items} />
          </section>
        ))}
      </div>
    </InfoPage>
  );
}
