// Country code -> Currency mapping
const COUNTRY_CURRENCY_MAP = {
  PK: { currency: "PKR", symbol: "Rs." },
  IN: { currency: "INR", symbol: "₹" },
  US: { currency: "USD", symbol: "$" },
  GB: { currency: "GBP", symbol: "£" },
  AE: { currency: "AED", symbol: "AED" },
  SA: { currency: "SAR", symbol: "SAR" },
  BD: { currency: "BDT", symbol: "৳" },
  CA: { currency: "CAD", symbol: "C$" },
  AU: { currency: "AUD", symbol: "A$" },
  EU: { currency: "EUR", symbol: "€" },
};

// Country code dekar currency nikalta hai. Agar list mein na ho to "OTHER" treat karo
function getCurrencyFromCountry(countryCode, manualCurrency) {
  const mapped = COUNTRY_CURRENCY_MAP[countryCode?.toUpperCase()];
  if (mapped) return mapped.currency;

  // Country list mein nahi mila — agar manually currency di hai to wahi use karo
  if (manualCurrency) return manualCurrency.toUpperCase();

  // Kuch bhi na mile to default USD
  return "USD";
}

function getSupportedCountries() {
  return Object.keys(COUNTRY_CURRENCY_MAP).map((code) => ({
    code, ...COUNTRY_CURRENCY_MAP[code],
  }));
}

module.exports = { COUNTRY_CURRENCY_MAP, getCurrencyFromCountry, getSupportedCountries };