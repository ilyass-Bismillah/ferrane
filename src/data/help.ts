import { store } from "@/config/store";

/** Questions on /faq. The first four are on the home page too. */
export const FAQ = [
  {
    topic: "Orders",
    items: [
      { q: "Will the plug fit my sockets?", a: "Yes. Chargers, speakers and monitors come with the plug your delivery country uses. You can see which one on the product page before you order." },
      { q: "Can I change or cancel my order?", a: "You can cancel it yourself on the order page until we have packed it. To change something, cancel and order again." },
      { q: "Do I need a profile to order?", a: "No. With a profile your addresses are filled in for you and your orders stay together." },
      { q: "Which currency do I pay in?", a: "US dollars, euros or pounds, depending on the delivery country. We set the prices for each currency, so there is no conversion at checkout." },
    ],
  },
  {
    topic: "Delivery",
    items: [
      { q: "How long does delivery take?", a: "Between 2 and 8 working days, depending on the country. Express is faster everywhere. Checkout shows the dates before you pay." },
      { q: "When is delivery free?", a: "Standard delivery is free above an amount that depends on your region. The delivery page lists all of them." },
      { q: "How do I follow my parcel?", a: "Open the order from your account, or enter the order number and your email on the tracking page." },
    ],
  },
  {
    topic: "Returns and repairs",
    items: [
      { q: "Can I return something I have opened?", a: `Yes, within ${store.returnDays} days. Send it back complete and undamaged, with everything that was in the box.` },
      { q: "How long is the warranty?", a: "Two to five years. The exact time is in the specs of each product." },
      { q: "Something arrived broken. What now?", a: `Write to ${store.email} with the order number and a photo. We replace it and pay for the return.` },
    ],
  },
] as const;

/** A bundle shown on the home page, by product slug. */
export const DESK_SET = ["field-27", "row-75", "glide", "junction"] as const;
