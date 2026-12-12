export const SITE = {
  name: "OmniBiz",
  owner: "Farooq Ahmed",
  whatsapp: "923123376281", // country code + number, bina + ya space ke. APNA NUMBER DAALO
  phoneDisplay: "0312-3376281",
  email: "support@omnibiz.app",
  trialDays: 14,
};

export function whatsappLink(text = "") {
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${SITE.whatsapp}${q}`;
}

export const PLANS = [
  {
    name: "Starter",
    price: 2200,
    tagline: "For a single small shop",
    features: [
      "1 shop",
      "Up to 100 products",
      "Billing with printable bills",
      "Stock tracking",
      "Email support",
    ],
  },
  {
    name: "Growth",
    price: 3000,
    highlight: true,
    tagline: "Best value for most shops",
    features: [
      "Up to 3 staff logins",
      "Barcode generator and scanning",
      "Sales, profit and stock reports",
      "Excel export",
      "WhatsApp support",
    ],
  },
  {
    name: "Business",
    price: 4000,
    tagline: "For restaurants and busy stores",
    features: [
      "Everything in Growth",
      "Restaurant module: tables and kitchen tokens",
      "Suppliers, purchases and expenses",
      "Staff permissions",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: 10000,
    tagline: "For large or custom setups",
    features: [
      "Everything in Business",
      "Unlimited products and staff",
      "Custom reports on request",
      "Help importing your existing data",
      "Dedicated support",
    ],
  },
];

export const MIN_PRICE = Math.min(...PLANS.map((p) => p.price));
export const formatPKR = (n) => `Rs. ${n.toLocaleString("en-PK")}`;