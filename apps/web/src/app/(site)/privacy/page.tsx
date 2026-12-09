import { canonical } from "@/lib/canonical";
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";

export const metadata: Metadata = { alternates: canonical("/privacy"), title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="9 December 2026" sections={[
      ["Who we are", [
        "Data controller: MeWeBe Limited, a company registered in England and Wales (Company No. 13864849), registered office 167-169 Great Portland Street, Fifth Floor, London W1W 5PF, United Kingdom.",
        "Privacy contact: mewebe.com@gmail.com.",
        "Supervisory authority: You have the right to complain to the UK Information Commissioner's Office (ICO) at ico.org.uk.",
      ]],
      ["What we collect", ["Account details (name, email, password hash), workspace data you enter, billing details handled by Stripe (we never see full card numbers), and technical data such as IP address, browser and sign-in times for security."]],
      ["How we use it", ["To provide and secure the service, process payments, send account and service emails, provide support, and improve the product. We do not sell your personal data."]],
      ["Analytics and cookies", ["We use essential cookies to keep you signed in. With your consent only, we use Google Analytics 4 to measure site usage, sign-ups and plan purchases; Google acts as our processor. See our cookie policy to change your choice."]],
      ["Sub-processors", [
        "Cloudflare, Inc. (United States — UK/EU Standard Contractual Clauses & UK Extension to the EU-US Data Privacy Framework): Content delivery network (CDN), DNS, reverse proxy, DDoS mitigation and bot protection. Processes request IP addresses, HTTP headers and security metadata.",
        "Hetzner Online GmbH (Germany — EU/EEA): Application server hosting, databases, server logs, and encrypted backups in EU data centres. Transactional email is sent directly from our own mail server hosted with Hetzner rather than a third-party email API.",
        "Stripe Payments UK Ltd / Stripe, Inc. (UK, Ireland & United States — SCCs): Payment processing, subscriptions, invoicing, tax calculation, and customer billing portal. Card details are collected and stored directly by Stripe, not by MeWeBe Limited.",
        "Google Analytics 4 runs only if you accept analytics cookies (see above). Each processor is bound by a data processing agreement.",
      ]],
      ["Retention", ["We keep your data while your account is active. After you close a workspace we delete its data, and backups expire within 14 days."]],
      ["Your rights", ["You can access, correct, export or delete your data, and object to or restrict processing. Most of this is available in your account settings; for anything else, contact us."]],
      ["Contact", ["For privacy questions or requests, email mewebe.com@gmail.com, or use mewemarket.com/contact and choose \"Something else\"."]],
    ]} />
  );
}
