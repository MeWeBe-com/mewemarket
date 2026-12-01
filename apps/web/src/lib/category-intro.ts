// Intros for the category pages search visitors land on most (/apps/category/business, legal, hr,
// customer-service, sales: top landings 28-29 Nov 2026; healthcare, hospitality, community, finance,
// education added 1 Dec 2026). Every sentence must match the apps' live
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
  healthcare: {
    title: "Free Healthcare Apps for Small Practices: Patients, Appointments & Stock",
    intro: "Record-keeping apps for small practices: patients with appointments, visit notes and prescriptions given, dental chair bookings and treatment plans, pets with vaccination due dates, physiotherapy sessions, pharmacy stock by expiry date, lab samples and results, and care home residents with daily care notes. They are records tools, not clinical systems: they do not send prescriptions, manage medication rounds or send patient reminders.",
    picks: ["clinic", "dental", "vet-clinic", "physiotherapy", "pharmacy-stock", "care-home"],
  },
  hospitality: {
    title: "Free Hospitality Apps: Rooms, Table Bookings, Orders & Recipe Costs",
    intro: "Apps for guesthouses, restaurants and studios: rooms, reservations and housekeeping, table bookings with covers, recipe costs against menu prices, table orders on a kitchen board, catering jobs from enquiry to invoiced, gym members and classes, and salon appointments with client history. Your staff enter the bookings and orders; customers do not get an online booking page, and the apps do not take payments.",
    picks: ["hotel", "restaurant-reservations", "recipe-costing", "table-orders", "catering", "salon"],
  },
  community: {
    title: "Free Nonprofit & Club Apps: Volunteers, Donors, Members & Fundraising",
    intro: "Records for charities, clubs and churches: a volunteer register with shifts and hours, donors and gifts with thank-you tracking, members with renewal dates and dues, fundraising appeals with targets, a church directory with services and offerings, sports teams with fixtures and results, and grant applications with deadlines. They record the money you have received; they do not take donations or dues online.",
    picks: ["volunteers", "donations", "membership-dues", "fundraising", "church", "sports-club"],
  },
  finance: {
    title: "Free Finance Apps for Small Businesses: Invoices, Expenses, Budgets & Bills",
    intro: "Money records for small businesses: quotes and invoices with line items that you can print or save as PDF, expenses and expense claims, budgets against actual spending, subscriptions and regular bills with renewal dates, purchase orders with supplier bills, bank statement lines matched to your records, petty cash, loans and grants. The apps picked below keep your records and totals; they do not take payments or connect to a bank feed.",
    picks: ["quick-invoices", "expense-tracker", "budget-planner", "recurring-bills", "purchase-orders", "bank-reconciliation"],
  },
  education: {
    title: "Free Education Apps: Courses, Students, Attendance & Lessons",
    intro: "Records for schools, tutors and training providers: courses with enrolments and sessions, student attendance and grades, tutoring lessons and packages, library loans with due dates, exam timetables with rooms and candidate entries, driving lessons and test dates, and music lessons with grade exams. You or your office enter lessons and enrolments; students and parents do not get a booking or payment page.",
    picks: ["courses", "school", "tutoring", "library-loans", "exam-scheduler", "driving-school"],
  },
};
