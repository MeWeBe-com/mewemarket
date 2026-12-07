// Worked examples for the vertical app landing pages (charter growth lane 1: one landing page per vertical).
// Each example shows made-up records laid out in the app's real lists and fields.
// Rules:
// - Column keys must be field keys from the app's definition in packages/core/src/apps/*.ts. The page looks up each
//   key's label and type there and drops any key it cannot find, so the example can never show a field the app lacks.
// - Values for select fields must be one of that field's options. Values for ref fields are the title of a row in the
//   referenced list (shown as text).
// - Names are made up and the page says so. Never use a real customer, church, school or charity name.
// - Steps may only describe things the app does (lists, board, calendar, totals, CSV import/export).

export type ExampleTable = { entity: string; columns: string[]; rows: Record<string, string | number | boolean>[] };
export type AppExample = { title: string; intro: string; tables: ExampleTable[]; steps: string[] };

export const APP_EXAMPLE: Record<string, AppExample> = {
  church: {
    title: "a Sunday at a small parish church",
    intro: "A church office with one administrator and two volunteers keeps the people list, plans Sunday's service and records the offering after it has been counted.",
    tables: [
      {
        entity: "person",
        columns: ["name", "household", "membership", "group"],
        rows: [
          { name: "Grace Adeyemi", household: "Adeyemi", membership: "Member", group: "Tuesday Bible study" },
          { name: "Tom Hughes", household: "Hughes", membership: "Leader", group: "Youth group" },
          { name: "Priya Nair", household: "Nair", membership: "Visitor", group: "" },
        ],
      },
      {
        entity: "offering",
        columns: ["service", "date", "amount", "fund", "counted_by"],
        rows: [
          { service: "Sunday morning service", date: "7 Dec", amount: 412.5, fund: "General", counted_by: "Ruth and David" },
          { service: "Sunday morning service", date: "7 Dec", amount: 85, fund: "Missions", counted_by: "Ruth and David" },
          { service: "Carol service", date: "14 Dec", amount: 230, fund: "Building", counted_by: "Ruth and David" },
        ],
      },
    ],
    steps: [
      "Add each person once, with their household and membership status, and put them in a small group.",
      "Put the service on the calendar with the preacher, worship leader and readings, and fill in attendance afterwards.",
      "Record each fund's offering against the service; the offerings list adds up the amounts and can be filtered by fund.",
      "Export any list to CSV for the treasurer or the annual report.",
    ],
  },
  "driving-school": {
    title: "a week for an independent driving instructor",
    intro: "One instructor with one car keeps every pupil's stage, books the week's lessons and notes the test date for a pupil who is nearly ready.",
    tables: [
      {
        entity: "pupil",
        columns: ["name", "transmission", "stage"],
        rows: [
          { name: "Ellie Carter", transmission: "Manual", stage: "Test ready" },
          { name: "Josh Bennett", transmission: "Automatic", stage: "Developing" },
          { name: "Amira Khan", transmission: "Manual", stage: "Beginner" },
        ],
      },
      {
        entity: "lesson",
        columns: ["pupil", "when", "hours", "fee", "status"],
        rows: [
          { pupil: "Ellie Carter", when: "Mon 8 Dec, 09:00", hours: 2, fee: 70, status: "Completed" },
          { pupil: "Josh Bennett", when: "Tue 9 Dec, 16:00", hours: 1.5, fee: 54, status: "Booked" },
          { pupil: "Amira Khan", when: "Thu 11 Dec, 10:00", hours: 1, fee: 36, status: "Booked" },
        ],
      },
      {
        entity: "test",
        columns: ["pupil", "date", "test_centre", "result"],
        rows: [{ pupil: "Ellie Carter", date: "19 Dec", test_centre: "Your local test centre", result: "Booked" }],
      },
    ],
    steps: [
      "Add each pupil with their licence number and manual or automatic, and move them along the stage board as they progress.",
      "Book lessons on the calendar; mark them completed and write feedback after each one.",
      "The lesson list adds up hours and fees, so you can see the week's takings at a glance.",
      "Record the test date and centre, then the result and number of faults afterwards.",
    ],
  },
  donations: {
    title: "a month of gifts at a small charity",
    intro: "A volunteer treasurer records every gift as it comes in, ticks off thank-you letters and keeps an eye on regular pledges.",
    tables: [
      {
        entity: "donor",
        columns: ["name", "type", "first_gift_on"],
        rows: [
          { name: "Margaret Lewis", type: "Individual", first_gift_on: "Mar 2024" },
          { name: "Hillside Bakery", type: "Business", first_gift_on: "Nov 2025" },
          { name: "The Elm Trust", type: "Trust", first_gift_on: "Jan 2025" },
        ],
      },
      {
        entity: "donation",
        columns: ["donor", "date", "amount", "method", "fund", "tax_receipt_eligible", "thanked"],
        rows: [
          { donor: "Margaret Lewis", date: "2 Dec", amount: 25, method: "Standing order", fund: "General", tax_receipt_eligible: true, thanked: true },
          { donor: "Hillside Bakery", date: "4 Dec", amount: 150, method: "Bank transfer", fund: "Appeal", tax_receipt_eligible: false, thanked: false },
          { donor: "The Elm Trust", date: "10 Dec", amount: 1000, method: "Cheque", fund: "Restricted", tax_receipt_eligible: false, thanked: true },
        ],
      },
    ],
    steps: [
      "Add each donor once, as an individual, business, trust or church.",
      "Log every gift with its method and fund, and tick whether a tax receipt or gift aid applies.",
      "The Thanked column shows which gifts still need a thank-you letter.",
      "Export the list to CSV for your accounts or a gift aid claim (the app does not file claims itself).",
    ],
  },
  "care-home": {
    title: "a day's records in a small care home",
    intro: "Carers on each shift add short notes for each resident, and the manager follows up an incident until it is closed.",
    tables: [
      {
        entity: "resident",
        columns: ["name", "room", "care_level", "status"],
        rows: [
          { name: "Arthur Price", room: "4", care_level: "Residential", status: "Resident" },
          { name: "Joan Whitfield", room: "7", care_level: "Dementia", status: "Resident" },
          { name: "Eric Dawson", room: "12", care_level: "Nursing", status: "Hospital" },
        ],
      },
      {
        entity: "care_note",
        columns: ["resident", "when", "carer", "category", "note"],
        rows: [
          { resident: "Arthur Price", when: "08:15", carer: "Day carer", category: "Personal care", note: "Washed and dressed, chose his blue jumper." },
          { resident: "Joan Whitfield", when: "12:30", carer: "Day carer", category: "Meals", note: "Ate most of lunch, extra drink offered." },
          { resident: "Arthur Price", when: "15:00", carer: "Day carer", category: "Mood", note: "Enjoyed the music session." },
        ],
      },
      {
        entity: "incident",
        columns: ["summary", "resident", "type", "status"],
        rows: [{ summary: "Slipped getting out of chair, no injury", resident: "Joan Whitfield", type: "Fall", status: "Investigating" }],
      },
    ],
    steps: [
      "Keep each resident's room, care level, GP and dietary needs in one list.",
      "Carers add care notes through the day; the calendar shows every note by time.",
      "Record an incident with the action taken and move it across the board to Closed.",
      "Keep family contacts with each resident and mark who is next of kin.",
    ],
  },
  catering: {
    title: "three jobs in a small catering business",
    intro: "A caterer moves enquiries along the pipeline, checks the event dates and plans who is working each job.",
    tables: [
      {
        entity: "job",
        columns: ["title", "client", "event_date", "guest_count", "deposit", "status"],
        rows: [
          { title: "Office Christmas lunch", client: "Brightside Accountants", event_date: "12 Dec", guest_count: 40, deposit: 300, status: "Booked" },
          { title: "60th birthday buffet", client: "Linda Okafor", event_date: "20 Dec", guest_count: 60, deposit: 0, status: "Quoted" },
          { title: "Wedding canapés", client: "Sophie and Dan", event_date: "6 Jun", guest_count: 90, deposit: 0, status: "Enquiry" },
        ],
      },
      {
        entity: "staffing",
        columns: ["staff_name", "job", "role", "hours", "pay"],
        rows: [
          { staff_name: "Marco", job: "Office Christmas lunch", role: "Chef", hours: 6, pay: 108 },
          { staff_name: "Hannah", job: "Office Christmas lunch", role: "Server", hours: 4, pay: 52 },
        ],
      },
    ],
    steps: [
      "Log each enquiry as a job and move it from Enquiry to Quoted, Booked, Delivered and Invoiced on the board.",
      "Price the menu line by line on the job; the job list totals menu value, deposits and guests.",
      "See every event on the calendar so two big jobs never land on the same day by accident.",
      "Assign staff to each job with their role, hours and pay.",
    ],
  },
  salon: {
    title: "a Saturday at a two-chair salon",
    intro: "The salon keeps its treatment menu and prices in one list, books the day's clients and notes each client's colour formula.",
    tables: [
      {
        entity: "appointment",
        columns: ["client", "treatment", "stylist", "when", "price", "status"],
        rows: [
          { client: "Chloe Martin", treatment: "Cut and blow-dry", stylist: "Nadia", when: "Sat 09:30", price: 45, status: "Completed" },
          { client: "Fatima Ali", treatment: "Full head colour", stylist: "Nadia", when: "Sat 11:00", price: 85, status: "Confirmed" },
          { client: "Ben Shaw", treatment: "Men's cut", stylist: "Leo", when: "Sat 11:30", price: 22, status: "Booked" },
        ],
      },
      {
        entity: "treatment",
        columns: ["name", "category", "duration_minutes", "price"],
        rows: [
          { name: "Cut and blow-dry", category: "Hair", duration_minutes: 60, price: 45 },
          { name: "Full head colour", category: "Colour", duration_minutes: 120, price: 85 },
          { name: "Men's cut", category: "Hair", duration_minutes: 30, price: 22 },
        ],
      },
    ],
    steps: [
      "Set up the treatment menu once, with category, time and price.",
      "Book appointments on the calendar with the client, treatment and stylist, and move them to Completed or No-show.",
      "The appointment list adds up the day's takings.",
      "Keep each client's colour formula and preferences, and track retail stock.",
    ],
  },
  dental: {
    title: "a morning at a two-chair dental practice",
    intro: "A small practice with two dentists and a hygienist books the morning by chair, keeps each patient's recall date and tracks a treatment plan from proposed to completed.",
    tables: [
      {
        entity: "patient",
        columns: ["name", "last_check_up", "next_recall"],
        rows: [
          { name: "Daniel Okafor", last_check_up: "9 Jun", next_recall: "9 Dec" },
          { name: "Sophie Turner", last_check_up: "2 Dec", next_recall: "2 Jun" },
          { name: "Imran Siddiqui", last_check_up: "15 May", next_recall: "15 Nov" },
        ],
      },
      {
        entity: "appointment",
        columns: ["patient", "when", "dentist", "chair", "type", "status"],
        rows: [
          { patient: "Daniel Okafor", when: "Tue 9 Dec, 09:00", dentist: "Dr Shah", chair: "Chair 1", type: "Check-up", status: "Confirmed" },
          { patient: "Sophie Turner", when: "Tue 9 Dec, 09:30", dentist: "Dr Evans", chair: "Chair 2", type: "Filling", status: "Booked" },
          { patient: "Imran Siddiqui", when: "Tue 9 Dec, 10:00", dentist: "Hygienist", chair: "Hygienist", type: "Cleaning", status: "Booked" },
        ],
      },
    ],
    steps: [
      "Add each patient with their last check-up and next recall date; recalls show on a calendar so you can see who is due.",
      "Book appointments by chair, dentist and type, and move them along the status board from Booked to Completed or No-show.",
      "Write treatment plans with itemised costs and move them from Proposed to Accepted, In progress and Completed.",
      "Export any list to CSV, for example the recall list for the month ahead.",
    ],
  },
  clinic: {
    title: "a day at a small private clinic",
    intro: "A clinic with two practitioners books the day's appointments, records each visit with its notes and fee, and sets a follow-up date where one is needed.",
    tables: [
      {
        entity: "appointment",
        columns: ["patient", "when", "practitioner", "reason", "status"],
        rows: [
          { patient: "Hannah Price", when: "Wed 10 Dec, 09:15", practitioner: "Dr Mensah", reason: "Back pain review", status: "Seen" },
          { patient: "Omar Haddad", when: "Wed 10 Dec, 10:00", practitioner: "Dr Mensah", reason: "New patient", status: "Arrived" },
          { patient: "Lucy Green", when: "Wed 10 Dec, 11:30", practitioner: "Nurse Patel", reason: "Blood pressure check", status: "Booked" },
        ],
      },
      {
        entity: "visit",
        columns: ["patient", "date", "practitioner", "complaint", "fee", "follow_up_date"],
        rows: [
          { patient: "Hannah Price", date: "10 Dec", practitioner: "Dr Mensah", complaint: "Lower back pain", fee: 60, follow_up_date: "7 Jan" },
          { patient: "Omar Haddad", date: "10 Dec", practitioner: "Dr Mensah", complaint: "General check", fee: 80, follow_up_date: "" },
        ],
      },
    ],
    steps: [
      "Keep each patient's details, allergies and emergency contact in one record.",
      "Book appointments on the calendar and move them along the board: Booked, Arrived, Seen, Cancelled or No-show.",
      "Record each visit with the complaint, diagnosis, treatment and fee; the visits list adds up the fees.",
      "Record prescriptions with dosage, frequency and number of days, linked to the patient and visit.",
    ],
  },
  "gym-membership": {
    title: "a week at an independent fitness studio",
    intro: "A studio with one room and three instructors keeps its membership plans, each member's renewal date and the week's class timetable.",
    tables: [
      {
        entity: "plan",
        columns: ["name", "monthly_price", "length_months", "classes_included"],
        rows: [
          { name: "Off-peak", monthly_price: 25, length_months: 1, classes_included: false },
          { name: "Unlimited", monthly_price: 45, length_months: 1, classes_included: true },
          { name: "Annual unlimited", monthly_price: 38, length_months: 12, classes_included: true },
        ],
      },
      {
        entity: "member",
        columns: ["name", "plan", "renewal_date", "status"],
        rows: [
          { name: "Marcus Reid", plan: "Unlimited", renewal_date: "1 Jan", status: "Active" },
          { name: "Aisha Bello", plan: "Annual unlimited", renewal_date: "14 Sep", status: "Active" },
          { name: "Kate Morgan", plan: "Off-peak", renewal_date: "20 Dec", status: "Frozen" },
        ],
      },
      {
        entity: "class_session",
        columns: ["name", "when", "instructor", "capacity"],
        rows: [
          { name: "Morning HIIT", when: "Mon 8 Dec, 07:00", instructor: "Sam", capacity: 14 },
          { name: "Yoga flow", when: "Wed 10 Dec, 18:30", instructor: "Lena", capacity: 12 },
        ],
      },
    ],
    steps: [
      "Set up your plans once with the monthly price and length, then give each member a plan.",
      "Renewal dates show on a calendar, and members sit on a board by status: Active, Frozen, Expired or Cancelled.",
      "Put classes on the timetable with the instructor and capacity.",
      "Book members into classes and mark them Attended or No-show afterwards.",
    ],
  },
  tutoring: {
    title: "a week for a private maths and English tutor",
    intro: "One tutor with a handful of students books the week's lessons, keeps notes and homework for each one, and records the lesson packages parents have paid for.",
    tables: [
      {
        entity: "student",
        columns: ["name", "parent_name", "subject", "level"],
        rows: [
          { name: "Leo Walsh", parent_name: "Claire Walsh", subject: "Maths", level: "GCSE" },
          { name: "Zara Ahmed", parent_name: "Nadia Ahmed", subject: "English", level: "Year 6" },
          { name: "Ethan Brooks", parent_name: "Mark Brooks", subject: "Maths", level: "A level" },
        ],
      },
      {
        entity: "lesson",
        columns: ["student", "when", "duration_hours", "subject", "status", "fee"],
        rows: [
          { student: "Leo Walsh", when: "Mon 8 Dec, 17:00", duration_hours: 1, subject: "Maths", status: "Completed", fee: 40 },
          { student: "Zara Ahmed", when: "Tue 9 Dec, 16:30", duration_hours: 1, subject: "English", status: "Scheduled", fee: 35 },
          { student: "Ethan Brooks", when: "Thu 11 Dec, 18:00", duration_hours: 1.5, subject: "Maths", status: "Scheduled", fee: 60 },
        ],
      },
      {
        entity: "package",
        columns: ["name", "student", "hours_bought", "amount_paid", "expires_on"],
        rows: [{ name: "10 hours, spring term", student: "Leo Walsh", hours_bought: 10, amount_paid: 380, expires_on: "31 Mar" }],
      },
    ],
    steps: [
      "Add each student with their parent's name, subject, level and goals.",
      "Book lessons on the calendar and mark them Completed, Cancelled or No-show; write notes and homework after each one.",
      "The lessons list adds up hours and fees, so you can see what the week brought in.",
      "Record lesson packages with hours bought, amount paid and expiry date; expiry dates show on a calendar.",
    ],
  },
  volunteers: {
    title: "a month of shifts at a community food bank",
    intro: "A food bank run by volunteers keeps its register, puts the month's shifts on a calendar and logs the hours each volunteer gives.",
    tables: [
      {
        entity: "volunteer",
        columns: ["name", "skills", "background_check_done", "status"],
        rows: [
          { name: "Margaret Lloyd", skills: "Stock sorting, driving", background_check_done: true, status: "Active" },
          { name: "Kwame Asante", skills: "Warehouse, first aid", background_check_done: true, status: "Active" },
          { name: "Ruby Chen", skills: "Front desk", background_check_done: false, status: "Paused" },
        ],
      },
      {
        entity: "shift",
        columns: ["role", "when", "location", "volunteers_needed", "status"],
        rows: [
          { role: "Saturday sorting", when: "Sat 13 Dec, 09:00", location: "Warehouse", volunteers_needed: 4, status: "Filled" },
          { role: "Tuesday distribution", when: "Tue 16 Dec, 12:00", location: "Church hall", volunteers_needed: 3, status: "Open" },
        ],
      },
      {
        entity: "hours",
        columns: ["volunteer", "shift", "date", "hours"],
        rows: [
          { volunteer: "Margaret Lloyd", shift: "Saturday sorting", date: "13 Dec", hours: 3 },
          { volunteer: "Kwame Asante", shift: "Saturday sorting", date: "13 Dec", hours: 3.5 },
        ],
      },
    ],
    steps: [
      "Keep a register of volunteers with their skills, availability and whether their background check is done.",
      "Put shifts on the calendar with the number of volunteers needed, and move them from Open to Filled and Done.",
      "Log the hours each volunteer gives against the shift; the hours list adds them up.",
      "Export the hours log to CSV for a funder report or a thank-you list.",
    ],
  },
  hotel: {
    title: "a weekend at a six-room guesthouse",
    intro: "A family-run guesthouse keeps its rooms and rates, sees the weekend's reservations on a calendar and plans housekeeping room by room.",
    tables: [
      {
        entity: "room",
        columns: ["number", "type", "nightly_rate", "status"],
        rows: [
          { number: "1", type: "Double", nightly_rate: 95, status: "Occupied" },
          { number: "2", type: "Twin", nightly_rate: 90, status: "Cleaning" },
          { number: "5", type: "Family", nightly_rate: 140, status: "Available" },
        ],
      },
      {
        entity: "reservation",
        columns: ["guest", "room", "check_in", "check_out", "source", "amount", "status"],
        rows: [
          { guest: "James Whitfield", room: "1", check_in: "12 Dec", check_out: "14 Dec", source: "Direct", amount: 190, status: "Checked in" },
          { guest: "Anna Kowalski", room: "2", check_in: "13 Dec", check_out: "15 Dec", source: "Online", amount: 180, status: "Confirmed" },
          { guest: "The Mitchell family", room: "5", check_in: "19 Dec", check_out: "22 Dec", source: "Phone", amount: 420, status: "Enquiry" },
        ],
      },
      {
        entity: "housekeeping",
        columns: ["room", "date", "task", "assigned_to", "status"],
        rows: [{ room: "2", date: "13 Dec", task: "Full clean", assigned_to: "Maria", status: "In progress" }],
      },
    ],
    steps: [
      "List your rooms once with type, floor, capacity and nightly rate, and see them on a board by status.",
      "Reservations show on a calendar by check-in date and move from Enquiry to Confirmed, Checked in and Checked out.",
      "The reservations list adds up the amounts, and the source field shows how each booking came in.",
      "Plan housekeeping room by room and move each task from To do to Done and Inspected.",
    ],
  },
};
