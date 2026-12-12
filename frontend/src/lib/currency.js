const SYMBOLS = {
  PKR: "Rs.", INR: "₹", USD: "$", GBP: "£", AED: "AED",
  SAR: "SAR", BDT: "৳", CAD: "C$", AUD: "A$", EUR: "€",
};

export function currencySymbol(code) {
  return SYMBOLS[code] || code || "Rs.";
}

export function formatMoney(amount, code = "PKR") {
  const n = Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol(code)} ${n}`;
}