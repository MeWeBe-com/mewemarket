// Intros for the category pages search visitors land on most (/apps/category/business, legal, hr,
// customer-service, sales: top landings 28-29 Nov 2026). Every sentence must match the apps' live
// definitions in packages/core/src/apps/*.ts. `picks` are catalog (non-hosted) apps only, so the Free
// plan line is true for each of them. Do not add claims about features the apps do not have.

export type CategoryIntro = { title: string; intro: string; picks: string[] };

export const CATEGORY_FREE_LINE = "Start with any 3 apps on the Free plan: 3 users and 1,000 records, no card. Paid plans start at $19 a month.";

export const CATEGORY_INTRO: Record<string, CategoryIntro> = {
  business: {
    title: "Free Business Apps for Small Teams: Assets, Projects, Risks & Time",
    intro: "Simple record-keeping apps for running a small business: an asset register for equipment and who has it, project and task boards, a risk register, time tracking against clients, meeting notes with action items, and goals with key results. Each app is a set of lists you can view as a table, a board or a calendar, with totals where they fit.",
    picks: ["asset-register", "simple-projects", "risk-register", "time-tracking", "meeting-notes", "okr-goals"],
  },
  legal: {
    title: "Free Legal & Compliance Apps: Contracts, NDAs, Policies & Registers",
    intro: "Registers for the legal and compliance paperwork a small company has to keep track of: contracts with key dates and renewals, signed NDAs, disputes and legal matters, current document versions, company policies and who has read them, licences and regular checks, and trademarks, patents and domains. These are record-keeping tools, not legal advice.",
    picks: ["contracts", "nda-tracker", "compliance-checklist", "policy-library", "legal-matters", "ip-register"],
  },
  hr: {
    title: "Free HR Apps for Small Teams: Leave, Rotas, Onboarding & Reviews",
    intro: "People records for small teams: an employee directory with leave requests and timesheets, leave approvals on an absence calendar, shift rotas, onboarding checklists for new starters, performance reviews, expense claims and a hiring pipeline for candidates.",
    picks: ["team-hr", "leave-management", "shift-rota", "onboarding", "performance-reviews", "expense-claims"],
  },
  "customer-service": {
    title: "Free Customer Service Apps: Helpdesk, Complaints, Returns & Bookings",
    intro: "Apps for looking after customers: support tickets with a knowledge base, a complaints log with response due dates, returns from request to refund or exchange, warranty claims, appointments on a staff calendar, service contracts with renewals, and survey responses. With the apps picked below, your team records and works through each item; they do not e-mail customers for you.",
    picks: ["simple-helpdesk", "complaints", "returns", "simple-bookings", "warranty-claims", "service-contracts"],
  },
  sales: {
    title: "Free Sales Apps: Simple CRM, Leads, Targets & Commissions",
    intro: "Sales records for small teams: contacts, companies and a deal pipeline board, a leads list, sales targets, commissions, price lists, territories, affiliate partners and the contacts you meet at trade shows.",
    picks: ["contacts", "sales-leads", "sales-targets", "sales-commissions", "price-lists", "affiliate-partners"],
  },
  // Added by the AI marketing team run of 3 Dec 2026 (healthcare and community had no intro). Checked against
  // packages/core/src/apps/batch-b.ts: these are record-keeping apps, not clinical systems or payment tools.
  healthcare: {
    title: "Free Healthcare Records Apps: Clinics, Dental, Vets & Care Homes",
    intro: "Simple records for small practices: patients and visit notes for a clinic, dental patients with chair appointments and treatment plans, pets and vaccination due dates for a vet, physiotherapy courses and session notes, medicine stock with batches and expiry dates, and care home residents with daily care notes. These are record-keeping tools, not clinical or prescribing systems, and they do not send reminders for you.",
    picks: ["clinic", "dental", "vet-clinic", "physiotherapy", "pharmacy-stock", "care-home"],
  },
  community: {
    title: "Free Apps for Charities, Churches & Clubs: Donors, Members, Volunteers",
    intro: "Records for charities, churches and clubs: donors and gifts with thank-you tracking, a church directory with services, groups and giving, members and dues, volunteers with shifts and hours given, fundraising appeals against targets, and grant applications with deadlines. They keep your records in one place; they do not take online donations or submit Gift Aid claims.",
    picks: ["donations", "church", "membership-dues", "volunteers", "fundraising", "grant-applications"],
  },
};
