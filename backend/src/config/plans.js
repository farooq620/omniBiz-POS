// Plans ki poori maloomat sirf yahan. Price badalni ho to sirf yahan badlo.
// maxProducts / maxStaff: null ka matlab koi limit nahi.
// Ye limits abhi sirf record hain, backend inhe enforce nahi karta.

const TRIAL_DAYS = 14;

const PLANS = {
  trial:      { label: "Free Trial", price: 0,     maxProducts: null, maxStaff: null },
  starter:    { label: "Starter",    price: 2200,  maxProducts: 100,  maxStaff: null },
  growth:     { label: "Growth",     price: 3000,  maxProducts: null, maxStaff: 3 },
  business:   { label: "Business",   price: 4000,  maxProducts: null, maxStaff: null },
  enterprise: { label: "Enterprise", price: 10000, maxProducts: null, maxStaff: null },
};

function isValidPlan(key) {
  return Object.prototype.hasOwnProperty.call(PLANS, key);
}

function priceOf(key) {
  return PLANS[key]?.price ?? 0;
}

function trialExpiryFromNow() {
  const d = new Date();
  d.setDate(d.getDate() + TRIAL_DAYS);
  return d;
}

module.exports = { PLANS, TRIAL_DAYS, isValidPlan, priceOf, trialExpiryFromNow };