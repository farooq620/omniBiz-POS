import LegalPage from "./LegalPage";
import { SITE } from "../../lib/siteConfig";

// TEMPLATE hai. Launch se pehle kisi qanooni mahir se check karwa lena.
const SECTIONS = [
  { heading: "What we collect", body: `When you sign up we collect your name, email, business name, business type and country. While you use ${SITE.name} we store the data you enter: products, customers, sales, purchases, expenses and staff accounts. If you contact us we store your name, phone, email and message.` },
  { heading: "How we use it", body: "We use your data to run the service for you: to let you log in, create bills, track stock and show reports. We use your email to send verification codes and account notices." },
  { heading: "Cookies and login", body: "We use a secure cookie to keep you logged in. We do not use it for advertising." },
  { heading: "Who can see your data", body: "Your business data is kept separate from other businesses. Only you and the staff accounts you create can see it. We do not sell your data. Our team may access it only to give you support or keep the service running." },
  { heading: "Security", body: "Passwords are stored in hashed form, traffic is sent over HTTPS, and access is restricted by account and permission. No system is perfectly secure, so please use a strong password and keep it private." },
  { heading: "Keeping and deleting data", body: "We keep your data while your account exists. If you ask us to delete your account, we will delete your business data. Contact us to make a request." },
  { heading: "Contact", body: `Questions about privacy: ${SITE.email}.` },
];

export default function Privacy() {
  return <LegalPage title="Privacy Policy" updated="September 2026" sections={SECTIONS} />;
}