import LegalPage from "./LegalPage";
import { SITE } from "../../lib/siteConfig";

// TEMPLATE hai. Refund wali line apni marzi se badlo aur launch se pehle check karwa lo.
const SECTIONS = [
  { heading: "The service", body: `${SITE.name} is business software for billing, inventory and management, provided by ${SITE.owner}. By creating an account you agree to these terms.` },
  { heading: "Your account", body: "You must give correct information and keep your password private. You are responsible for what happens under your account, including staff accounts you create. New accounts are verified before activation." },
  { heading: "Free trial and subscription", body: `New accounts get a ${SITE.trialDays}-day free trial. After that you need a paid monthly plan to keep using the service. Prices are shown on the Pricing page and may change with notice.` },
  { heading: "Payment and refunds", body: "Subscriptions are paid monthly in advance. Fees are not refunded once a billing month has started, unless we agree otherwise in writing." },
  { heading: "Suspension", body: "If a subscription is not renewed, or the service is misused, we may suspend the account. While suspended you cannot log in. Your data is kept and access returns once the issue is resolved." },
  { heading: "Your data", body: "You own the data you enter. You are responsible for its accuracy, including prices, tax and stock figures. Reports depend on the data you enter." },
  { heading: "Acceptable use", body: "Do not use the service for anything illegal, try to access other businesses' data, or attempt to disrupt the service." },
  { heading: "Limits of liability", body: "We work to keep the service available and correct, but we cannot promise it will always be uninterrupted or error-free. To the extent the law allows, we are not liable for indirect losses." },
  { heading: "Changes and contact", body: `We may update these terms and will post the new version here. Questions: ${SITE.email}.` },
];

export default function Terms() {
  return <LegalPage title="Terms & Conditions" updated="September 2026" sections={SECTIONS} />;
}