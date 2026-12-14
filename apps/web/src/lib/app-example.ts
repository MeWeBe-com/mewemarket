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
  "vet-clinic": {
    title: "a morning at a one-vet village practice",
    intro: "A small practice with one vet and a receptionist keeps each pet with its owner, books the morning's appointments and watches which vaccinations are coming due.",
    tables: [
      {
        entity: "pet",
        columns: ["name", "owner", "species", "breed", "weight_kg"],
        rows: [
          { name: "Biscuit", owner: "Helen Marsh", species: "Dog", breed: "Border terrier", weight_kg: 7.2 },
          { name: "Mango", owner: "Tariq Aziz", species: "Cat", breed: "Domestic shorthair", weight_kg: 4.1 },
          { name: "Clover", owner: "Helen Marsh", species: "Rabbit", breed: "Mini lop", weight_kg: 1.8 },
        ],
      },
      {
        entity: "appointment",
        columns: ["pet", "when", "vet", "reason", "status"],
        rows: [
          { pet: "Biscuit", when: "Wed 9 Dec, 09:00", vet: "Dr Rowe", reason: "Annual booster", status: "Seen" },
          { pet: "Mango", when: "Wed 9 Dec, 09:30", vet: "Dr Rowe", reason: "Limping on back leg", status: "Checked in" },
          { pet: "Clover", when: "Wed 9 Dec, 10:15", vet: "Dr Rowe", reason: "Nail trim and check", status: "Booked" },
        ],
      },
      {
        entity: "vaccination",
        columns: ["vaccine", "pet", "given_on", "next_due"],
        rows: [
          { vaccine: "Annual booster", pet: "Biscuit", given_on: "9 Dec 2026", next_due: "9 Dec 2027" },
          { vaccine: "Cat flu and enteritis", pet: "Mango", given_on: "14 Jan 2026", next_due: "14 Jan 2027" },
        ],
      },
    ],
    steps: [
      "Add each owner once, then their pets with species, breed, weight and microchip number.",
      "Book appointments on the calendar and move them along the board: Booked, Checked in, Seen, Cancelled or No-show.",
      "Record each consultation with findings, treatment and itemised charges; the consultations list adds up the charges.",
      "Record each vaccination with the date given and the next due date; due dates show on a calendar so you can see which are coming up.",
    ],
  },
  school: {
    title: "a school day at a small primary school",
    intro: "A school office with two classes keeps each pupil's guardian details, takes the morning's attendance and records grades at the end of each assessment.",
    tables: [
      {
        entity: "class_group",
        columns: ["name", "year_level", "teacher", "room", "capacity"],
        rows: [
          { name: "Oak class", year_level: "Year 3", teacher: "Mrs Hartley", room: "Room 2", capacity: 24 },
          { name: "Willow class", year_level: "Year 5", teacher: "Mr Osei", room: "Room 4", capacity: 26 },
        ],
      },
      {
        entity: "student",
        columns: ["name", "class_group", "guardian_name", "status"],
        rows: [
          { name: "Maya Fenwick", class_group: "Oak class", guardian_name: "Laura Fenwick", status: "Enrolled" },
          { name: "Samir Rahman", class_group: "Oak class", guardian_name: "Yusuf Rahman", status: "Enrolled" },
          { name: "Isla Doyle", class_group: "Willow class", guardian_name: "Sean Doyle", status: "Enrolled" },
        ],
      },
      {
        entity: "attendance",
        columns: ["student", "date", "status", "note"],
        rows: [
          { student: "Maya Fenwick", date: "9 Dec", status: "Present", note: "" },
          { student: "Samir Rahman", date: "9 Dec", status: "Late", note: "Arrived 09:20, dentist" },
          { student: "Isla Doyle", date: "9 Dec", status: "Excused", note: "Parent phoned, unwell" },
        ],
      },
    ],
    steps: [
      "Set up each class with its teacher, room and capacity, then add each student with guardian contact details and put them in a class.",
      "Take attendance each day as Present, Late, Absent or Excused, with a note where needed; attendance shows on a calendar by date and on a board by status.",
      "Record grades by subject, assessment and term, with a score and comments.",
      "Export any list to CSV, for example a class list or a term's grades.",
    ],
  },
  "music-lessons": {
    title: "a week for a piano and violin teacher",
    intro: "One teacher working from a home studio keeps each student's instrument and term fee, books the week's lessons and enters a student for a grade exam.",
    tables: [
      {
        entity: "student",
        columns: ["name", "instrument", "level", "parent_name", "term_fee"],
        rows: [
          { name: "Freya Lindqvist", instrument: "Piano", level: "Grade 3", parent_name: "Karin Lindqvist", term_fee: 240 },
          { name: "Noah Pearce", instrument: "Violin", level: "Beginner", parent_name: "Gemma Pearce", term_fee: 180 },
          { name: "Dev Malhotra", instrument: "Piano", level: "Grade 5", parent_name: "", term_fee: 300 },
        ],
      },
      {
        entity: "lesson",
        columns: ["student", "when", "teacher", "status", "pieces_covered"],
        rows: [
          { student: "Freya Lindqvist", when: "Mon 7 Dec, 16:00", teacher: "Miss Abbott", status: "Taught", pieces_covered: "Scales, first exam piece" },
          { student: "Noah Pearce", when: "Tue 8 Dec, 16:30", teacher: "Miss Abbott", status: "Make-up needed", pieces_covered: "" },
          { student: "Dev Malhotra", when: "Thu 10 Dec, 18:00", teacher: "Miss Abbott", status: "Scheduled", pieces_covered: "" },
        ],
      },
      {
        entity: "exam",
        columns: ["student", "grade_level", "exam_date", "result"],
        rows: [{ student: "Freya Lindqvist", grade_level: "Grade 3 piano", exam_date: "18 Mar", result: "Entered" }],
      },
    ],
    steps: [
      "Add each student with their instrument, level, parent's name and term fee; the students list adds up the term fees.",
      "Book lessons on the calendar and move them along the board: Scheduled, Taught, Cancelled or Make-up needed.",
      "After each lesson, note the pieces covered and write practice notes for the week.",
      "Record grade exams with the date, result and mark, and plan recitals with the venue and number of performers; both show on a calendar.",
    ],
  },
  "restaurant-reservations": {
    title: "a Friday evening at a small bistro",
    intro: "A bistro with a handful of tables writes down the evening's bookings, gives each party a table and keeps a note of its regulars and their dietary needs.",
    tables: [
      {
        entity: "table",
        columns: ["name", "seats", "area"],
        rows: [
          { name: "Table 1", seats: 2, area: "Window" },
          { name: "Table 4", seats: 4, area: "Main room" },
          { name: "Table 7", seats: 8, area: "Private room" },
        ],
      },
      {
        entity: "diner",
        columns: ["name", "dietary_notes", "regular", "visits"],
        rows: [
          { name: "Olivia Grant", dietary_notes: "Vegetarian", regular: true, visits: 9 },
          { name: "Peter Novak", dietary_notes: "", regular: false, visits: 1 },
          { name: "Rashida Begum", dietary_notes: "Nut allergy in party", regular: true, visits: 5 },
        ],
      },
      {
        entity: "booking",
        columns: ["diner", "when", "party_size", "table", "occasion", "status"],
        rows: [
          { diner: "Olivia Grant", when: "Fri 11 Dec, 18:30", party_size: 2, table: "Table 1", occasion: "Anniversary", status: "Seated" },
          { diner: "Peter Novak", when: "Fri 11 Dec, 19:00", party_size: 4, table: "Table 4", occasion: "None", status: "Confirmed" },
          { diner: "Rashida Begum", when: "Fri 11 Dec, 19:30", party_size: 8, table: "Table 7", occasion: "Birthday", status: "Requested" },
        ],
      },
    ],
    steps: [
      "List your tables once with their seats and area; the tables list adds up the seats.",
      "Enter each booking with the diner, time, party size, table and occasion.",
      "Bookings show on a calendar and move along the board from Requested to Confirmed, Seated and Completed; the bookings list adds up the party sizes, so you can see the covers booked.",
      "Keep each diner's dietary notes, tick your regulars and note how many times they have visited.",
    ],
  },
  "sports-club": {
    title: "a weekend at a village football club",
    intro: "A volunteer-run club with two teams keeps its player register, puts the weekend's fixtures and training on a calendar and records results and match fees afterwards.",
    tables: [
      {
        entity: "team",
        columns: ["name", "age_group", "coach", "league"],
        rows: [
          { name: "Under 12s", age_group: "U12", coach: "Coach Ridley", league: "District junior league" },
          { name: "First team", age_group: "Adult", coach: "Coach Banda", league: "County division two" },
        ],
      },
      {
        entity: "player",
        columns: ["name", "team", "position", "registered"],
        rows: [
          { name: "Alfie Thornton", team: "Under 12s", position: "Goalkeeper", registered: true },
          { name: "Kofi Mensah", team: "First team", position: "Midfield", registered: true },
          { name: "Ryan Castle", team: "First team", position: "Defender", registered: false },
        ],
      },
      {
        entity: "fixture",
        columns: ["opponent", "team", "when", "venue", "type", "result", "score", "match_fees"],
        rows: [
          { opponent: "Millbrook Rovers", team: "Under 12s", when: "Sat 12 Dec, 10:00", venue: "Home", type: "League", result: "Win", score: "3-1", match_fees: 36 },
          { opponent: "Ashdown Athletic", team: "First team", when: "Sat 12 Dec, 14:00", venue: "Away", type: "Cup", result: "Draw", score: "2-2", match_fees: 70 },
          { opponent: "Training session", team: "First team", when: "Tue 15 Dec, 19:00", venue: "Home", type: "Training", result: "Not played", score: "", match_fees: 0 },
        ],
      },
    ],
    steps: [
      "Set up each team with its age group, coach and league, then register players with their position, emergency contact and medical notes.",
      "Put fixtures and training on the calendar with the team, venue and type.",
      "After the match, enter the score and move the fixture on the board from Not played to Win, Draw, Loss or Postponed.",
      "Enter the match fees collected for each fixture; the fixtures list adds them up, and any list can be exported to CSV.",
    ],
  },
  courses: {
    title: "a term at a small adult learning centre",
    intro: "A training centre with two tutors lists the term's courses, enrols students as they sign up and schedules each week's sessions.",
    tables: [
      {
        entity: "course",
        columns: ["title", "instructor", "level", "start_date", "capacity", "fee", "delivery"],
        rows: [
          { title: "Bookkeeping basics", instructor: "Janet Poole", level: "Beginner", start_date: "11 Jan", capacity: 12, fee: 180, delivery: "In person" },
          { title: "Spreadsheets: next steps", instructor: "Adeel Qureshi", level: "Intermediate", start_date: "13 Jan", capacity: 10, fee: 150, delivery: "Blended" },
        ],
      },
      {
        entity: "enrolment",
        columns: ["student", "course", "enrolled_on", "amount_paid", "status", "certificate_issued"],
        rows: [
          { student: "Naomi Fletcher", course: "Bookkeeping basics", enrolled_on: "1 Dec", amount_paid: 180, status: "Enrolled", certificate_issued: false },
          { student: "Callum Reyes", course: "Bookkeeping basics", enrolled_on: "3 Dec", amount_paid: 90, status: "Enrolled", certificate_issued: false },
          { student: "Mei Tanaka", course: "Spreadsheets: next steps", enrolled_on: "", amount_paid: 0, status: "Enquired", certificate_issued: false },
        ],
      },
      {
        entity: "session",
        columns: ["topic", "course", "when", "location", "attendees"],
        rows: [
          { topic: "Week 1: income and expenses", course: "Bookkeeping basics", when: "Mon 11 Jan, 18:30", location: "Room A", attendees: 0 },
          { topic: "Week 1: formulas refresher", course: "Spreadsheets: next steps", when: "Wed 13 Jan, 18:30", location: "Room B", attendees: 0 },
        ],
      },
    ],
    steps: [
      "List each course with its instructor, level, dates, capacity, fee and how it is delivered; start dates show on a calendar.",
      "Add your students and enrol them on a course, then move each enrolment along the board from Enquired to Enrolled, In progress and Completed.",
      "Note the amount paid on each enrolment (the app does not take payments itself); the enrolments list adds up the amounts, and you can tick when a certificate has been issued.",
      "Put sessions on the calendar with the topic and location and fill in the number of attendees afterwards; the sessions list adds up attendees.",
    ],
  },
  "purchase-orders": {
    title: "a week of ordering at a small joinery workshop",
    intro: "A six-person joinery workshop raises an order for every timber and hardware purchase, gets it approved by the owner, and checks each supplier bill against the order before paying it.",
    tables: [
      {
        entity: "supplier",
        columns: ["name", "contact_name", "payment_terms"],
        rows: [
          { name: "Northgate Timber", contact_name: "Paul Ashby", payment_terms: "30 days" },
          { name: "Brassline Hardware", contact_name: "Sana Malik", payment_terms: "14 days" },
        ],
      },
      {
        entity: "order",
        columns: ["number", "supplier", "order_date", "expected_date", "status", "requested_by"],
        rows: [
          { number: "PO-1041", supplier: "Northgate Timber", order_date: "1 Dec 2026", expected_date: "4 Dec 2026", status: "Received", requested_by: "Lee" },
          { number: "PO-1042", supplier: "Brassline Hardware", order_date: "3 Dec 2026", expected_date: "10 Dec 2026", status: "Sent", requested_by: "Amira" },
          { number: "PO-1043", supplier: "Northgate Timber", order_date: "8 Dec 2026", expected_date: "15 Dec 2026", status: "Awaiting approval", requested_by: "Lee" },
        ],
      },
      {
        entity: "bill",
        columns: ["bill_number", "order", "supplier", "due_date", "amount", "paid"],
        rows: [
          { bill_number: "NT-88213", order: "PO-1041", supplier: "Northgate Timber", due_date: "3 Jan 2027", amount: 1284.6, paid: false },
        ],
      },
    ],
    steps: [
      "Add each supplier once, with a contact and their payment terms.",
      "Raise an order with itemised lines and move it along the board: Draft, Awaiting approval, Approved, Sent, Part received, Received or Cancelled.",
      "Expected delivery dates show on a calendar, so you can see what should arrive this week.",
      "Record each supplier bill against its order; bill due dates show on a calendar and the bills list adds up the amounts.",
    ],
  },
  grants: {
    title: "a small community charity's funding year",
    intro: "A community charity with two part-time staff keeps its funders and applications in one place, watches the deadlines, and records how each award is spent so the end-of-grant report is easy to write.",
    tables: [
      {
        entity: "funder",
        columns: ["name", "type", "contact_name"],
        rows: [
          { name: "Riverside Community Foundation", type: "Foundation", contact_name: "Grants team" },
          { name: "Westbrook Borough Council", type: "Local council", contact_name: "Community fund officer" },
        ],
      },
      {
        entity: "application",
        columns: ["title", "funder", "deadline", "amount_requested", "amount_awarded", "status", "report_due"],
        rows: [
          { title: "Youth cooking club 2027", funder: "Riverside Community Foundation", deadline: "15 Jan 2027", amount_requested: 8500, amount_awarded: 0, status: "Writing", report_due: "" },
          { title: "Warm space winter sessions", funder: "Westbrook Borough Council", deadline: "1 Oct 2026", amount_requested: 3000, amount_awarded: 2500, status: "Awarded", report_due: "31 Mar 2027" },
        ],
      },
      {
        entity: "grant_spend",
        columns: ["description", "application", "date", "amount", "budget_category"],
        rows: [
          { description: "Hall hire, November", application: "Warm space winter sessions", date: "30 Nov 2026", amount: 420, budget_category: "Venue" },
          { description: "Tea, soup and bread", application: "Warm space winter sessions", date: "2 Dec 2026", amount: 96.4, budget_category: "Refreshments" },
        ],
      },
    ],
    steps: [
      "Add each funder once, with its type, website and contact.",
      "Track every application on the board: Researching, Writing, Submitted, Awarded, Declined or Closed. Deadlines show on a calendar.",
      "Note the amount requested and the amount awarded; the applications list adds up both.",
      "Record each item of spending against its grant with a budget category and receipt reference, then export the list to CSV for the funder's report.",
    ],
  },
  "pharmacy-stock": {
    title: "stock and expiry dates at an independent pharmacy",
    intro: "An independent pharmacy keeps every product with its reorder level, records each batch with its expiry date, and checks supplier deliveries in against the order.",
    tables: [
      {
        entity: "product",
        columns: ["name", "strength", "form", "pack_size", "reorder_level", "prescription_only"],
        rows: [
          { name: "Paracetamol", strength: "500 mg", form: "Tablet", pack_size: "32", reorder_level: 20, prescription_only: false },
          { name: "Amoxicillin", strength: "250 mg/5 ml", form: "Liquid", pack_size: "100 ml", reorder_level: 6, prescription_only: true },
          { name: "Hydrocortisone", strength: "1%", form: "Cream", pack_size: "15 g", reorder_level: 10, prescription_only: false },
        ],
      },
      {
        entity: "batch",
        columns: ["batch_number", "product", "quantity", "expiry_date", "location", "status"],
        rows: [
          { batch_number: "PA2611", product: "Paracetamol", quantity: 48, expiry_date: "30 Nov 2028", location: "Shop floor", status: "In stock" },
          { batch_number: "AX0417", product: "Amoxicillin", quantity: 4, expiry_date: "28 Feb 2027", location: "Dispensary", status: "Low" },
          { batch_number: "HC1902", product: "Hydrocortisone", quantity: 12, expiry_date: "31 Jan 2027", location: "Shop floor", status: "In stock" },
        ],
      },
      {
        entity: "delivery",
        columns: ["reference", "supplier", "date", "status"],
        rows: [
          { reference: "DEL-5530", supplier: "Wholesaler (main account)", date: "8 Dec 2026", status: "Checked" },
          { reference: "DEL-5541", supplier: "Wholesaler (main account)", date: "10 Dec 2026", status: "Ordered" },
        ],
      },
    ],
    steps: [
      "Add each product once with strength, form, pack size, reorder level and prices, and tick the ones that are prescription only.",
      "Record each batch with its quantity, location and expiry date; expiry dates show on a calendar so short-dated stock is easy to spot.",
      "Log supplier deliveries with itemised lines and move them along the board: Ordered, Received, Checked or Disputed.",
      "Export the batch list to CSV for a stock check.",
    ],
  },
  "delivery-routes": {
    title: "a Friday of local deliveries for a bakery",
    intro: "A bakery with two vans plans each driver's run the day before, puts the stops in order with each customer's time window, and marks every drop as it is made.",
    tables: [
      {
        entity: "route",
        columns: ["name", "date", "driver", "vehicle", "distance_km", "status"],
        rows: [
          { name: "North run", date: "Fri 11 Dec", driver: "Kofi", vehicle: "Van 1", distance_km: 38, status: "Out for delivery" },
          { name: "Town centre", date: "Fri 11 Dec", driver: "Jess", vehicle: "Van 2", distance_km: 14, status: "Planned" },
        ],
      },
      {
        entity: "stop",
        columns: ["customer", "route", "stop_order", "window_from", "window_to", "parcels", "status"],
        rows: [
          { customer: "Harbour Café", route: "North run", stop_order: 1, window_from: "06:30", window_to: "07:00", parcels: 3, status: "Delivered" },
          { customer: "Mill Lane Deli", route: "North run", stop_order: 2, window_from: "07:00", window_to: "07:45", parcels: 2, status: "Pending" },
          { customer: "Primary school kitchen", route: "Town centre", stop_order: 1, window_from: "08:00", window_to: "08:30", parcels: 4, status: "Pending" },
        ],
      },
    ],
    steps: [
      "Create a route for each driver and day with the vehicle and distance; routes show on a calendar and on a board: Planned, Out for delivery, Completed.",
      "Add the stops to each route with the address, phone number, time window and number of parcels, and number them in the order they will be driven.",
      "Mark each stop Delivered, Failed or Rescheduled on the stops board as the driver works through the run.",
      "The stops list adds up parcels and the routes list adds up distance.",
    ],
  },
  "affiliate-partners": {
    title: "a month of referral partners for a small online shop",
    intro: "A two-person online shop pays bookkeepers and bloggers a commission for the customers they send. It keeps the partners, the sales they referred and the monthly payouts in one place.",
    tables: [
      {
        entity: "partner",
        columns: ["name", "referral_code", "commission_rate", "status"],
        rows: [
          { name: "Hollybank Bookkeeping", referral_code: "HOLLY10", commission_rate: "10%", status: "Active" },
          { name: "The Thrifty Kitchen blog", referral_code: "THRIFTY", commission_rate: "8%", status: "Approved" },
          { name: "Sam Okafor", referral_code: "SAMO", commission_rate: "10%", status: "Applied" },
        ],
      },
      {
        entity: "referral",
        columns: ["customer", "partner", "date", "order_value", "commission", "status"],
        rows: [
          { customer: "Order 1042", partner: "Hollybank Bookkeeping", date: "2 Dec", order_value: 180, commission: 18, status: "Confirmed" },
          { customer: "Order 1057", partner: "The Thrifty Kitchen blog", date: "5 Dec", order_value: 64, commission: 5.12, status: "Pending" },
          { customer: "Order 1061", partner: "Hollybank Bookkeeping", date: "8 Dec", order_value: 95, commission: 9.5, status: "Confirmed" },
        ],
      },
      {
        entity: "payout",
        columns: ["partner", "date", "amount", "period"],
        rows: [
          { partner: "Hollybank Bookkeeping", date: "1 Dec", amount: 41.5, period: "November" },
        ],
      },
    ],
    steps: [
      "Add each partner with their referral code and commission rate, and move them along the board: Applied, Approved, Active, Paused or Ended.",
      "Record each referred sale with its order value and commission, and mark it Pending, Confirmed or Rejected.",
      "The referrals list adds up order value and commission, so you can see what each partner has earned.",
      "Record each payout with the period it covers; the payouts list adds up what has been paid.",
    ],
  },
  "utility-meters": {
    title: "a quarter of meter readings for a small landlord",
    intro: "A landlord with three flats in one building logs the gas, electricity and water readings each quarter and records each bill, noting which ones are recharged to the tenant.",
    tables: [
      {
        entity: "meter",
        columns: ["serial_number", "property", "utility", "location"],
        rows: [
          { serial_number: "E12K 004417", property: "Flat 1, Mill Lane", utility: "Electricity", location: "Hall cupboard" },
          { serial_number: "G4 88213", property: "Flat 1, Mill Lane", utility: "Gas", location: "Outside box" },
          { serial_number: "W 551902", property: "Mill Lane (whole building)", utility: "Water", location: "Pavement" },
        ],
      },
      {
        entity: "reading",
        columns: ["meter", "date", "value", "usage", "type"],
        rows: [
          { meter: "E12K 004417", date: "1 Dec", value: 18452, usage: 612, type: "Actual" },
          { meter: "G4 88213", date: "1 Dec", value: 7310, usage: 140, type: "Actual" },
          { meter: "W 551902", date: "1 Dec", value: 2296, usage: 38, type: "Estimated" },
        ],
      },
      {
        entity: "utility_bill",
        columns: ["reference", "meter", "period_to", "amount", "paid", "recharged_to_tenant"],
        rows: [
          { reference: "ELEC-Q3", meter: "E12K 004417", period_to: "30 Nov", amount: 171.36, paid: true, recharged_to_tenant: true },
          { reference: "GAS-Q3", meter: "G4 88213", period_to: "30 Nov", amount: 98.4, paid: false, recharged_to_tenant: true },
        ],
      },
    ],
    steps: [
      "Add each meter once, with its serial number, the property it serves and the utility.",
      "Log each reading by date and mark it Actual or Estimated; reading dates show on a calendar.",
      "Record each bill against its meter, with the period, amount, whether it is paid and whether it is recharged to the tenant.",
      "The readings list adds up usage and the bills list adds up amounts; export either to CSV for your accountant.",
    ],
  },
  "social-media-calendar": {
    title: "a December of posts for a local bakery",
    intro: "A bakery owner and one part-time helper plan the month's posts around a few themes, move each post from idea to published, and note how it did.",
    tables: [
      {
        entity: "theme",
        columns: ["name", "hashtags"],
        rows: [
          { name: "Behind the counter", hashtags: "#bakery #shoplocal" },
          { name: "Christmas orders", hashtags: "#christmasbaking" },
        ],
      },
      {
        entity: "post",
        columns: ["title", "channel", "publish_at", "theme", "status", "likes", "shares"],
        rows: [
          { title: "6 a.m. sourdough shaping", channel: "Instagram", publish_at: "Tue 2 Dec, 07:30", theme: "Behind the counter", status: "Published", likes: 148, shares: 9 },
          { title: "Mince pie pre-orders open", channel: "Facebook", publish_at: "Fri 5 Dec, 12:00", theme: "Christmas orders", status: "Scheduled" },
          { title: "Stollen in 30 seconds", channel: "TikTok", publish_at: "Mon 8 Dec, 18:00", theme: "Christmas orders", status: "Drafting" },
        ],
      },
    ],
    steps: [
      "Set up a few content themes with their hashtags, so every post fits a plan.",
      "Add each post with its channel, time and caption; posts show on a calendar by publish time.",
      "Move posts along the board: Idea, Drafting, Approved, Scheduled and Published.",
      "Type in likes, shares and comments after a post goes out; the posts list adds them up. MeweMarket plans posts; it does not publish them for you.",
    ],
  },
  "content-calendar": {
    title: "a month of blog posts and newsletters for a small agency",
    intro: "A small marketing agency plans its own articles, videos and newsletter with one in-house writer and a freelancer, and tracks each piece from idea to published.",
    tables: [
      {
        entity: "author",
        columns: ["name", "role", "rate_per_piece"],
        rows: [
          { name: "Leah Morgan", role: "Writer" },
          { name: "Dev Patel", role: "Freelancer", rate_per_piece: 120 },
        ],
      },
      {
        entity: "piece",
        columns: ["title", "format", "author", "target_keyword", "word_count", "publish_date", "status"],
        rows: [
          { title: "How to brief a designer", format: "Blog post", author: "Leah Morgan", target_keyword: "how to write a design brief", word_count: 1400, publish_date: "3 Dec", status: "Published" },
          { title: "December newsletter", format: "Newsletter", author: "Leah Morgan", target_keyword: "", word_count: 600, publish_date: "10 Dec", status: "Editing" },
          { title: "Local SEO checklist", format: "Guide", author: "Dev Patel", target_keyword: "local seo checklist", word_count: 2200, publish_date: "17 Dec", status: "Writing" },
        ],
      },
    ],
    steps: [
      "Add your writers and editors, with a rate for freelancers.",
      "Add each piece with its format, author, target keyword and due and publish dates; publish dates show on a calendar.",
      "Move each piece along the board: Idea, Briefed, Writing, Editing, Scheduled and Published.",
      "The pieces list adds up word count, so you can see how much is being written each month.",
    ],
  },
  "exam-scheduler": {
    title: "a week of January mock exams at a small secondary school",
    intro: "An exams officer at a school of about 400 pupils plans one week of mock exams: which paper sits when and where, who invigilates, and which candidates have extra time.",
    tables: [
      {
        entity: "room",
        columns: ["name", "seats", "building"],
        rows: [
          { name: "Sports hall", seats: 120, building: "Main site" },
          { name: "Room 14", seats: 24, building: "Science block" },
        ],
      },
      {
        entity: "exam",
        columns: ["paper", "subject", "when", "duration_minutes", "room", "invigilator", "status"],
        rows: [
          { paper: "Maths Paper 1 (mock)", subject: "Maths", when: "Mon 12 Jan, 09:00", duration_minutes: 90, room: "Sports hall", invigilator: "Mr Okafor", status: "Confirmed" },
          { paper: "English Language Paper 1 (mock)", subject: "English", when: "Tue 13 Jan, 09:00", duration_minutes: 105, room: "Sports hall", invigilator: "Ms Byrne", status: "Confirmed" },
          { paper: "Biology Paper 1 (mock)", subject: "Science", when: "Wed 14 Jan, 13:30", duration_minutes: 75, room: "Room 14", invigilator: "Mrs Shah", status: "Planned" },
        ],
      },
      {
        entity: "entry",
        columns: ["candidate_name", "candidate_number", "exam", "extra_time", "attended"],
        rows: [
          { candidate_name: "Leo Grant", candidate_number: "4021", exam: "Maths Paper 1 (mock)", extra_time: true, attended: true },
          { candidate_name: "Maya Osei", candidate_number: "4057", exam: "Maths Paper 1 (mock)", extra_time: false, attended: true },
          { candidate_name: "Leo Grant", candidate_number: "4021", exam: "Biology Paper 1 (mock)", extra_time: true, attended: false },
        ],
      },
    ],
    steps: [
      "Add your exam rooms with their seat counts; the rooms list adds up the seats you have.",
      "Add each paper with its date and start time, length, room and invigilator; the papers show on a calendar.",
      "Enter each candidate for their papers, ticking extra time and noting any access arrangements.",
      "Move each paper along the board: Planned, Confirmed, Sat and Marked, and tick attendance on the day.",
    ],
  },
};
