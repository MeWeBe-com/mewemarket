// Intros for the category pages search visitors land on most (/apps/category/business, legal, hr,
// customer-service, sales: top landings 28-29 Nov 2026; healthcare, hospitality, community, finance,
// education added 1 Dec 2026; logistics, application, property, marketing added 2 Dec 2026). No intro for
// developer (free browser tools only, so the Free plan line does not fit) or ai (one catalog app, one hosted).
// Every sentence must match the apps' live definitions in packages/core/src/apps/*.ts. `picks` are catalog
// (non-hosted) apps only, so the Free plan line is true for each of them. Do not add claims about features the apps do not have.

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
  logistics: {
    title: "Free Logistics Apps: Inventory, Shipments, Delivery Routes & Fleet",
    intro: "Records for moving and storing stock: products with stock and reorder levels, suppliers, and purchase and sales orders; shipments with carrier, tracking number and costs; delivery routes by driver and day with each stop marked delivered or failed; company vehicles with fuel, servicing and insurance dates; warehouse zones and bins with stock moves; freight quotes from several carriers; customer returns; and supplier scorecards. You enter tracking numbers and statuses yourself: the apps do not connect to carriers, plan routes on a map or place orders for you.",
    picks: ["inventory", "shipments", "delivery-routes", "fleet-vehicles", "warehouse-bins", "freight-quotes"],
  },
  application: {
    title: "Free Productivity Apps for Teams: Notes, Wiki, Bug Tracker & Bookmarks",
    intro: "Everyday tools for a team's own work: notes filed into notebooks, with pinned notes and reminder dates on a calendar; a team wiki with spaces and pages marked draft or published; a bug tracker with severity, components and releases; shared bookmarks in collections; a habit tracker with daily check-ins; and a reading list of books and articles with ratings and takeaways. Reminder dates show on a calendar; the apps do not send notifications.",
    picks: ["notes", "wiki", "bug-tracker", "bookmarks", "habit-tracker", "reading-list"],
  },
  property: {
    title: "Free Property Management Apps: Tenants, Leases, Rent & Repairs",
    intro: "Records for landlords, letting agents and property managers: properties, units, tenants and leases with rent, deposit and end dates; rent charges and payments on a board of paid, part paid and late; repair requests with contractors and job costs; listings for sale or rent with enquiries and offers; viewings with feedback from each visit; room-by-room inspections; and utility meter readings and bills. The apps record the rent you have received; they do not collect rent online, and tenants do not get a portal.",
    picks: ["tenants-leases", "rent-collection", "maintenance-requests", "property-listings", "property-viewings", "property-inspections"],
  },
  marketing: {
    title: "Free Marketing Apps: Campaigns, Content Calendar, Social Posts & Events",
    intro: "Planning records for small marketing teams: campaigns with channel, budget, spend and results such as leads and revenue; a content calendar that moves blog posts, videos and newsletters from idea to published; a social media calendar of posts by channel with likes and shares; events with venues, budgets and attendees; mailing lists with subscribers and consent dates; SEO keywords mapped to pages with ranking checks; and influencer outreach. You plan and record the work here: the apps do not publish posts, send e-mails or pull figures from ad or analytics accounts.",
    picks: ["campaigns", "content-calendar", "social-media-calendar", "event-management", "mailing-lists", "seo-keywords"],
  },
};
