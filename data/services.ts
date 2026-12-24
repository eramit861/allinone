export type FaqItem = {
  question: string;
  answer: string;
};

export type ServiceSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Service = {
  slug: string;
  name: string;
  shortName: string;
  published: boolean;
  cardBenefit: string;
  cardImage: string;
  cardImageAlt: string;
  heroImage: string;
  heroImageAlt: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  highlights: string[];
  relatedSlugs: string[];
  sections: ServiceSection[];
  faqs: FaqItem[];
};

export const services: Service[] = [
  {
    slug: "office-cleaning",
    name: "Office Cleaning",
    shortName: "Office Cleaning",
    published: true,
    cardBenefit: "Keep desks, pantry and washrooms ready for staff and visitors.",
    cardImage: "/images/office-cleaning.webp",
    cardImageAlt: "Illustrative photo of cleaners wiping desks in a bright office",
    heroImage: "/images/office-cleaning-hero.webp",
    heroImageAlt: "Illustrative photo of cleaners wiping a conference table and glass partition",
    title: "Office cleaning services in Chandigarh",
    metaDescription:
      "Office cleaning services in Chandigarh, Mohali and Panchkula for desks, pantry and washrooms. Share floor size and timing to get a quote.",
    h1: "Office cleaning services in Chandigarh",
    intro:
      "Office cleaning for teams in Chandigarh, Mohali and Panchkula. Tell us the floor size, how often you need a visit, and whether the work should happen before opening or after staff leave. We confirm the scope and quote before the first visit.",
    highlights: [
      "One-time or recurring office visits",
      "Desks, pantry, washrooms and common areas",
      "Timing planned around your working hours",
      "You check the work before you pay",
    ],
    relatedSlugs: ["home-cleaning", "maid-service", "catering"],
    sections: [
      {
        heading: "What office cleaning covers",
        paragraphs: [
          "Office cleaning services in Chandigarh matter when staff, clients and visitors share the same floor. Dust on desks, fingerprints on glass, and a tired pantry show up quickly in a small team office. A planned visit keeps the workplace usable without asking employees to clean between meetings.",
          "A standard visit follows the rooms you list. We usually start with workstations and cabins, then move to the pantry, washrooms and reception so the floor is ready for the next working day.",
        ],
        bullets: [
          "Dusting of desks, chairs, shelves and reachable ledges",
          "Wiping of glass partitions, cabin doors and reception counters",
          "Sweeping and wet mopping of floors",
          "Pantry slab, sink and accessible cupboard exteriors",
          "Washroom fittings, mirrors, floors and bins",
          "Emptying indoor bins and a basic tidy of shared areas",
        ],
      },
      {
        heading: "One-time cleans and recurring visits",
        paragraphs: [
          "A one-time clean suits a new office, a post-renovation floor, or a visit before an inspection or client day. Recurring visits suit teams that want the same checklist two or three times a week, or every working day. Tell us which pattern you need so the quote matches the actual hours on site.",
          "After painting, shifting cabins, or a long weekend with no housekeeping, the first visit often needs more time. Mention dust, adhesive marks or leftover packing so that extra work is included in the quote.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "Office work has a clear boundary. If you need any of the items below, add them to the form or WhatsApp message so they can be quoted separately.",
        ],
        bullets: [
          "Washing staff utensils as a daily pantry duty, unless booked as maid or pantry help",
          "Cooking, serving tea, or running errands",
          "Exterior facade, high atrium glass, or work that needs scaffolding",
          "Pest control, electrical repair, or plumbing work",
          "Carpet shampoo, chair shampoo, or floor polishing unless booked as an extra",
          "Handling cash, files, laptops or other valuables",
          "Moving heavy furniture that needs more than a safe two-person shift",
        ],
      },
      {
        heading: "How an office cleaning visit works",
        paragraphs: [
          "The process is the same for a small cabin office in Chandigarh, a shop-front workspace in Mohali, or a sector office in Panchkula.",
        ],
        bullets: [
          "Share floor size, number of washrooms, pantry details, and preferred timing.",
          "We ask follow-up questions if glass area, carpets or after-hours access change the time needed.",
          "You receive a quote based on that scope.",
          "The team arrives at the agreed slot and works through the listed areas.",
          "You or a staff member check the work. Missed listed areas are completed before you pay.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Start-ups and small offices use this when nobody is assigned to daily housekeeping. Clinics, coaching centres and studios use it so the reception stays presentable. Facility managers use it for a one-time deep clean before a new tenant moves in. Teams hosting interviews or client meetings also book a clean the evening before.",
          "If you need a person on site through the day for pantry and errands, say so in the enquiry. That is closer to ongoing help than a cleaning visit. Home cleaning is the better match if the space is a residence rather than a workplace.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "A compact 400 sq ft cabin and a two-floor office with four washrooms are different jobs. The quote depends on the details you share, not on a single published rate.",
        ],
        bullets: [
          "Floor area and number of cabins, workstations and washrooms",
          "One-time clean versus recurring visits",
          "Current condition, including post-renovation dust and pantry grease",
          "Whether the visit is during office hours or after closing",
          "Add-on work such as fridge interior, carpet vacuuming, or balcony wash",
          "Parking, lift access, security entry and water availability",
          "Preferred days, especially weekends and month-end closing weeks",
        ],
      },
      {
        heading: "Office cleaning across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Include the building name, sector or landmark, and whether the team needs a visitor pass. Photos of the pantry or washrooms help if the floor needs a deep clean, but they are optional.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you clean small offices as well as larger floors in Chandigarh?",
        answer:
          "Yes. Share the approximate floor area, number of washrooms and whether there is a pantry so the visit can be planned.",
      },
      {
        question: "Can office cleaning happen after staff leave?",
        answer:
          "Yes. Tell us the preferred slot and how the team will enter the building. After-hours work is useful when desks are occupied during the day.",
      },
      {
        question: "What is included in a regular office visit?",
        answer:
          "A regular visit usually covers desks, reachable surfaces, floors, pantry exteriors and washrooms. Extra work such as carpet shampoo is quoted separately.",
      },
      {
        question: "Do you provide recurring office cleaning in Mohali and Panchkula?",
        answer:
          "Yes. Share how many days a week you need and whether the same checklist should be followed on each visit.",
      },
      {
        question: "Should someone from our office stay during the visit?",
        answer:
          "An authorised person should be available at the start and at the end, or leave clear access instructions. You can then check the work before payment.",
      },
      {
        question: "How is the office cleaning price decided?",
        answer:
          "The quote depends on floor size, washrooms, frequency, timing, current condition and building access. You receive the quote before the visit.",
      },
      {
        question: "Can we combine office cleaning with catering for a meeting?",
        answer:
          "Yes. Add catering in the message field. Each service is scoped separately so the quote stays clear.",
      },
    ],
  },
  {
    slug: "home-cleaning",
    name: "Home Cleaning",
    shortName: "Home Cleaning",
    published: true,
    cardBenefit: "A thorough clean for flats and houses, planned around your day.",
    cardImage: "/images/home-cleaning.webp",
    cardImageAlt: "Illustrative photo of a cleaner vacuuming a living room rug",
    heroImage: "/images/home-cleaning-hero.webp",
    heroImageAlt:
      "Illustrative photo of two cleaners mopping and dusting a bright Indian apartment",
    title: "Home cleaning services in Chandigarh",
    metaDescription:
      "Home cleaning services in Chandigarh, Mohali and Panchkula for flats and houses. Share rooms, date and area to get a quote.",
    h1: "Home cleaning services in Chandigarh",
    intro:
      "Home cleaning for working families and new residents in Chandigarh, Mohali and Panchkula. Tell us the size of your home, the type of clean you need, and a preferred date. We confirm the scope and quote before any work starts.",
    highlights: [
      "One-time, deep, or move-in cleaning",
      "Flats, independent houses and rented homes",
      "Scope confirmed before the visit",
      "You check the work before you pay",
    ],
    relatedSlugs: ["maid-service", "full-time-maid", "office-cleaning"],
    sections: [
      {
        heading: "What home cleaning covers",
        paragraphs: [
          "Home cleaning services in Chandigarh are useful when the house needs more than a quick sweep. Dust settles on fans, window tracks and kitchen shelves. Cooking leaves a film on the hob and tiles. After a festival, a guest stay, or a long work week, many households want a planned clean rather than a rushed evening tidy.",
          "A standard visit usually covers the rooms you list when you enquire. We work through living areas, bedrooms, kitchen and bathrooms in an agreed order so nothing is skipped because time ran out.",
        ],
        bullets: [
          "Dusting of reachable furniture, shelves, switches and ledges",
          "Sweeping and wet mopping of floors",
          "Kitchen slab, hob exterior, sink and accessible tiles",
          "Bathroom fittings, mirror, floor and toilet cleaning",
          "Making beds if linen is already available",
          "Emptying indoor bins and a basic tidy of visible clutter you point out",
        ],
      },
      {
        heading: "Deep cleaning and move-related cleaning",
        paragraphs: [
          "A deep clean is slower and more detailed. It is a better fit before Diwali, after painting, when you first get the keys, or when the home has not been cleaned thoroughly for several weeks. In those visits we spend more time on fans, skirting, window tracks, behind light furniture that can be moved safely, and kitchen grease that a daily wipe does not remove.",
          "Move-in and move-out cleaning follows the same idea. The aim is a home that is ready to occupy or ready to hand back, not a cosmetic pass over the centre of each room.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "A clear “not included” list prevents surprise on the day. If you need any of the items below, mention them in the form or on WhatsApp so they can be quoted separately.",
        ],
        bullets: [
          "Washing clothes, ironing, or daily utensil washing as an ongoing maid duty",
          "Cooking, grocery shopping, or childcare",
          "Exterior walls, high facades, or work that needs scaffolding",
          "Pest control, waterproofing, or repair of fittings",
          "Sofa shampoo, carpet shampoo, or marble polishing unless booked as an extra",
          "Cleaning inside locked cupboards, or handling valuables, cash and documents",
          "Shifting heavy furniture that needs more than a safe two-person move",
        ],
      },
      {
        heading: "How a home cleaning visit works",
        paragraphs: [
          "The process is the same whether you live in a Chandigarh sector home, a Mohali society flat, or a Panchkula independent house.",
        ],
        bullets: [
          "Share your requirement: locality, home size, type of clean, and preferred date.",
          "We ask follow-up questions if the kitchen, bathrooms, or extra rooms change the time needed.",
          "You receive a quote based on that scope.",
          "On the agreed day, the team arrives and works through the listed rooms.",
          "You check the work. If a listed area was missed, it is completed before you pay.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Working families use home cleaning when both adults are out during the day and weekends disappear into chores. New residents use it after shifting into Chandigarh, Mohali or Panchkula, when cartons are gone but construction dust is not. Landlords and tenants use it at handover. People hosting family also book a clean before guests arrive.",
          "It is a visit-based service. If you need someone every morning for utensils, sweeping and kitchen work, maid service or a full-time maid is usually a better match. Those options are linked below.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "We do not publish a single rate for every home, because a compact 1BHK and a dusty 3BHK after renovation are different jobs. The quote depends on the details you share.",
        ],
        bullets: [
          "Number of rooms, bathrooms and balconies",
          "Standard clean versus deep clean",
          "Current condition, including grease, hard-water marks and post-shifting dust",
          "Whether the home is occupied, empty, or still has packed cartons",
          "Add-on work such as fridge interior, chimney exterior, or balcony wash",
          "Preferred date, especially weekends and festival weeks",
          "Parking, lift access, and water availability in the building",
        ],
      },
      {
        heading: "Home cleaning across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Travel time and building access can affect the slot we offer, so include your sector, society or landmark in the form. Photos of the kitchen or bathrooms help if the home needs a deep clean, but they are optional.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you provide home cleaning services in Chandigarh for both flats and houses?",
        answer:
          "Yes. Share whether the home is a flat or an independent house, plus the number of rooms and bathrooms, so the visit can be planned.",
      },
      {
        question: "What is the difference between a regular clean and a deep clean?",
        answer:
          "A regular clean covers everyday dust, floors, kitchen surfaces and bathrooms. A deep clean spends more time on fans, tracks, grease, skirting and areas that are skipped in a weekly tidy.",
      },
      {
        question: "Can I book a clean before I move into a new home in Mohali or Panchkula?",
        answer:
          "Yes. Move-in cleaning is useful when the previous occupant has left dust, kitchen residue or bathroom marks. Tell us if the home is empty and if water and electricity are available.",
      },
      {
        question: "Do I need to stay at home during the visit?",
        answer:
          "An adult should be present at the start and at the end so the team can confirm the rooms and you can check the work. Tell us in advance if you need a different arrangement.",
      },
      {
        question: "Are cleaning materials included?",
        answer:
          "Mention in your enquiry if you want the team to bring materials. Some households prefer their own products for babies, pets or sensitive surfaces.",
      },
      {
        question: "How is the price decided?",
        answer:
          "The quote depends on home size, type of clean, current condition, extras and access. You receive the quote before the visit.",
      },
      {
        question: "Can I combine home cleaning with car cleaning or maid service?",
        answer:
          "Yes. Add the extra service in the message field. Each service is scoped separately so the quote stays clear.",
      },
    ],
  },
  {
    slug: "maid-service",
    name: "Maid Service",
    shortName: "Maid Service",
    published: true,
    cardBenefit: "Daily or part-time help for utensils, sweeping and kitchen work.",
    cardImage: "/images/maid-service.webp",
    cardImageAlt: "Illustrative photo of a maid washing utensils in a home kitchen",
    heroImage: "/images/maid-service-hero.webp",
    heroImageAlt: "Illustrative photo of a maid washing utensils in a bright Indian kitchen",
    title: "Maid service in Chandigarh",
    metaDescription:
      "Maid service in Chandigarh, Mohali and Panchkula for utensils, sweeping and kitchen work. Share timings and tasks to get a quote.",
    h1: "Maid service in Chandigarh",
    intro:
      "Part-time maid service for homes in Chandigarh, Mohali and Panchkula. Tell us the daily tasks, the hours you need, and whether the help should come in the morning or evening. We confirm the scope and quote before the arrangement starts.",
    highlights: [
      "Part-time help for daily household tasks",
      "Utensils, sweeping, mopping and kitchen tidy",
      "Morning or evening slots, as agreed",
      "You confirm the work pattern before it starts",
    ],
    relatedSlugs: ["full-time-maid", "home-cleaning", "office-cleaning"],
    sections: [
      {
        heading: "What maid service covers",
        paragraphs: [
          "Maid service in Chandigarh is for households that need help on most days, not only when the house needs a deep clean. Working couples often want utensils washed, floors swept and the kitchen reset before they leave or after they return. A part-time visit covers that routine without placing someone in the home for the whole day.",
          "The task list is agreed in advance. A typical morning or evening slot focuses on the jobs that pile up daily, so weekends are not spent catching up.",
        ],
        bullets: [
          "Washing utensils and a basic kitchen tidy",
          "Sweeping and wet mopping of agreed rooms",
          "Dusting of reachable surfaces in listed rooms",
          "Making beds if that is part of the agreed list",
          "Wiping bathroom fittings if included in the daily list",
          "Folding dry clothes if you add laundry folding",
        ],
      },
      {
        heading: "Part-time hours and daily rhythm",
        paragraphs: [
          "Most households ask for a fixed window, such as two to four hours in the morning. Some prefer an evening slot after cooking. Share the hours you can be at home to let the helper in, or the access arrangement you already use.",
          "The same person on a regular schedule is easier for families with children or elders, because the helper learns where things belong. If a replacement is needed on a given day, that is discussed when it happens rather than assumed.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "Maid service is not the same as a one-time deep clean, and it is not a full-time live-in arrangement. Mention extra duties clearly so they can be included or declined.",
        ],
        bullets: [
          "Full-day or live-in household support",
          "Cooking full meals, unless you specifically ask and it is agreed",
          "Childcare, elder care, or medical assistance",
          "Deep cleaning of fans, chimney interiors, or post-renovation dust",
          "Grocery shopping or outdoor errands, unless agreed",
          "Handling cash, jewellery or important documents",
          "Heavy furniture shifting or exterior window work",
        ],
      },
      {
        heading: "How maid service starts",
        paragraphs: [
          "The process stays the same for a society flat in Chandigarh, a house in Mohali, or a sector home in Panchkula.",
        ],
        bullets: [
          "Share the tasks, preferred hours, locality and start date.",
          "We ask follow-up questions if cooking, laundry or extra rooms change the time needed.",
          "You receive a quote or monthly figure based on that scope.",
          "The helper starts on the agreed day and follows the listed tasks.",
          "You review the first few visits and tell us if the task list needs adjusting.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Working families use maid service when both adults leave early and utensils plus floors wait until night. New residents use it after shifting, once the one-time clean is done and daily work begins. Households with a baby or an older parent often want the kitchen and floors handled so family time is not spent on chores.",
          "If you need someone for most of the day, including cooking and laundry, full-time maid support is a closer match. If you only need the home cleaned thoroughly once, book home cleaning instead.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "A two-hour utensil-and-floor slot is not the same as a four-hour visit that also includes laundry folding. The quote depends on the details you share.",
        ],
        bullets: [
          "Hours per day and number of days per week",
          "Home size and number of bathrooms",
          "Whether cooking, laundry or dishwashing is included",
          "Morning, afternoon or evening timing",
          "Whether the helper travels to a society with gate entry rules",
          "Start date and whether you need a trial period",
          "Any extra weekly task such as balcony wash",
        ],
      },
      {
        heading: "Maid service across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Include your sector, society or landmark and the hours someone can open the door. If you already have a task list written down, paste it into the message field.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is maid service in Chandigarh available as part-time help only?",
        answer:
          "This page is for part-time daily help. If you need someone for most of the day, ask about full-time maid support instead.",
      },
      {
        question: "Which tasks can I include in a daily maid visit?",
        answer:
          "Common tasks are utensils, sweeping, mopping, dusting and a kitchen tidy. Add laundry, cooking or bathroom work if you need them.",
      },
      {
        question: "Can I choose morning or evening timings?",
        answer:
          "Yes. Share the window that works for your household. The slot is confirmed only after availability is checked.",
      },
      {
        question: "Do you provide maid service in Mohali and Panchkula as well?",
        answer:
          "Yes. Include your locality so travel and gate access can be checked before the start date.",
      },
      {
        question: "Is maid service the same as home cleaning?",
        answer:
          "No. Maid service is ongoing daily help. Home cleaning is a visit-based clean for the whole home, including deep or move-in work.",
      },
      {
        question: "How is the maid service price decided?",
        answer:
          "The quote depends on hours, days per week, tasks, home size and timing. You receive the figure before the arrangement starts.",
      },
      {
        question: "Can I start with a few days before deciding on a monthly plan?",
        answer:
          "Say so in the enquiry. A short start period can be discussed so both sides can confirm the task list and timing.",
      },
    ],
  },
  {
    slug: "full-time-maid",
    name: "Full-Time Maid",
    shortName: "Full-Time Maid",
    published: true,
    cardBenefit: "A dedicated helper for households that need support through the day.",
    cardImage: "/images/full-time-maid.webp",
    cardImageAlt: "Illustrative photo of a helper folding laundry in a bedroom",
    heroImage: "/images/full-time-maid-hero.webp",
    heroImageAlt: "Illustrative photo of a helper folding laundry in a bright Indian living room",
    title: "Full-time maid in Chandigarh",
    metaDescription:
      "Full-time maid support for homes in Chandigarh, Mohali and Panchkula. Share duties, hours and household size to discuss a placement.",
    h1: "Full-time maid in Chandigarh",
    intro:
      "Full-time maid support for families in Chandigarh, Mohali and Panchkula. Tell us the daily duties, the hours, and whether the helper will stay at the home or return each evening. We discuss the scope before any placement is confirmed.",
    highlights: [
      "Day-long household support, as agreed",
      "Cleaning, kitchen work and laundry, if listed",
      "Live-out or stay-at-home, only if you request it",
      "Duties confirmed in writing before the start",
    ],
    relatedSlugs: ["maid-service", "home-cleaning", "catering"],
    sections: [
      {
        heading: "What full-time maid support covers",
        paragraphs: [
          "A full-time maid in Chandigarh is for households that need help across the day, not only a short morning slot. Families with young children, elders, or two working adults often want the kitchen, laundry and daily cleaning handled while they are at work or occupied at home.",
          "The duty list is written down before the start. That list is the reference for both the household and the helper, so extra work is not assumed later.",
        ],
        bullets: [
          "Daily sweeping, mopping and dusting of agreed rooms",
          "Utensils and kitchen upkeep after meals",
          "Laundry washing, drying and folding, if included",
          "Bed making and a basic tidy of living areas",
          "Support with simple household routines you list",
          "Keeping agreed areas ready for the next part of the day",
        ],
      },
      {
        heading: "Live-out and stay-at-home arrangements",
        paragraphs: [
          "Some families want a helper who arrives in the morning and leaves in the evening. Others ask about a stay-at-home arrangement. These are different setups. A stay-at-home request needs a clear note on room, meals, weekly off and the hours of rest. We do not assume either pattern until you state it.",
          "If you are unsure, start by listing the hours you actually need someone present. Many homes need full-day live-out help rather than a person staying overnight.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "Full-time help still has limits. Care work, driving, and specialist cooking should be discussed separately and only if you need them.",
        ],
        bullets: [
          "Medical care, nursing, or giving medicines",
          "Sole responsibility for infants or elders without a family member available",
          "Driving, tuition, or office work",
          "Heavy renovation cleaning or exterior work",
          "Handling cash, jewellery or confidential papers",
          "Duties outside the agreed hours, unless overtime is discussed",
          "Tasks that need a trained specialist, such as pest control",
        ],
      },
      {
        heading: "How a full-time arrangement starts",
        paragraphs: [
          "The steps stay the same whether the home is in Chandigarh, Mohali or Panchkula.",
        ],
        bullets: [
          "Share household size, duties, hours, and whether the helper will stay overnight.",
          "We ask follow-up questions about cooking, laundry, children or elders.",
          "You receive the proposed duties and charges before anyone starts.",
          "The helper begins on the agreed date and follows the written list.",
          "You review the first days and tell us if the duties need a change.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Families use full-time help when a short maid visit cannot cover cooking, laundry and cleaning in one morning. Households with a new baby, a recovering patient, or elderly parents often need someone present for longer stretches. People who have just moved to Chandigarh, Mohali or Panchkula sometimes need this while they settle into a new routine.",
          "If you only need utensils and floors for two or three hours, part-time maid service is usually enough. If the home needs a one-time reset, book home cleaning first.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "Charges depend on hours, duties and whether the helper stays at the home. We do not publish one rate for every household.",
        ],
        bullets: [
          "Live-out full day versus stay-at-home arrangement",
          "Whether cooking, laundry and childcare support are included",
          "Household size and number of rooms",
          "Weekly off and festival working, if you need those days",
          "Start date and any trial period you request",
          "Locality, gate access and travel",
          "Any extra duty outside the usual household list",
        ],
      },
      {
        heading: "Full-time maid support across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Include who lives in the home, the hours you need, and any duty you do not want included. That helps avoid a mismatch on the first day.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs. We do not publish unverified claims about background checks on this page.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the difference between a full-time maid and maid service?",
        answer:
          "Maid service is usually a short daily slot. Full-time support covers a longer part of the day and a wider duty list, which you confirm before the start.",
      },
      {
        question: "Can I ask for a live-out full-time maid in Chandigarh?",
        answer:
          "Yes. Share the start and end time each day. A stay-at-home request should be stated separately, with room and weekly-off details.",
      },
      {
        question: "Does full-time help include cooking?",
        answer:
          "Only if you ask for it and it is written into the duty list. Say which meals and how many people.",
      },
      {
        question: "Do you arrange full-time maid support in Mohali and Panchkula?",
        answer:
          "Yes. Include the locality and household details so the arrangement can be discussed properly.",
      },
      {
        question: "Can a full-time maid look after children or elders?",
        answer:
          "Only as support, and only if you request it. A family member should remain responsible. Medical care is not included.",
      },
      {
        question: "How are full-time maid charges decided?",
        answer:
          "Charges depend on hours, duties, household size and whether the helper stays overnight. You see the proposed terms before the start.",
      },
      {
        question: "What should I share in the first enquiry?",
        answer:
          "Share locality, hours, duties, who lives in the home, and the preferred start date. Add any duty you want excluded.",
      },
    ],
  },
  {
    slug: "car-cleaning",
    name: "Car Cleaning",
    shortName: "Car Cleaning",
    published: true,
    cardBenefit: "Doorstep car cleaning so the vehicle is ready without a workshop visit.",
    cardImage: "/images/car-cleaning.webp",
    cardImageAlt: "Illustrative photo of a worker washing a white car outside a home",
    heroImage: "/images/car-cleaning-hero.webp",
    heroImageAlt: "Illustrative photo of a worker washing a white car outside an Indian home",
    title: "Car cleaning at home in Chandigarh",
    metaDescription:
      "Car cleaning at home in Chandigarh, Mohali and Panchkula. Share car type, parking and preferred date to get a quote.",
    h1: "Car cleaning at home in Chandigarh",
    intro:
      "Doorstep car cleaning for residents in Chandigarh, Mohali and Panchkula. Tell us the car type, where it is parked, and whether you need an exterior wash, interior clean, or both. We confirm the scope and quote before the visit.",
    highlights: [
      "Cleaning at your home or office parking",
      "Exterior wash, interior clean, or both",
      "Hatchback, sedan or SUV, as listed",
      "You check the car before you pay",
    ],
    relatedSlugs: ["home-cleaning", "house-shifting", "office-cleaning"],
    sections: [
      {
        heading: "What car cleaning covers",
        paragraphs: [
          "Car cleaning at home in Chandigarh is useful when you cannot spare a trip to a wash centre, or when society parking makes a workshop visit awkward. Dust, bird droppings and monsoon mud sit on the paint. Inside, floor mats and seats collect crumbs after school runs and office commutes.",
          "A visit follows the package you choose. Exterior work focuses on the body, glass and wheels. Interior work focuses on seats, mats, dashboard and boot. You can book one or both.",
        ],
        bullets: [
          "Exterior body wash and dry",
          "Glass, mirrors and number-plate area wiped clean",
          "Wheel faces and tyre walls cleaned",
          "Interior vacuum of seats, mats and boot",
          "Dashboard, door pads and steering wiped",
          "A final check of glass and mats before you inspect",
        ],
      },
      {
        heading: "Exterior, interior and combined visits",
        paragraphs: [
          "An exterior wash is enough when the cabin is already tidy. An interior clean is enough after a trip or when children use the back seat daily. A combined visit is the usual choice before a family function, a long drive, or handing the car to a buyer.",
          "If the car has pet hair, heavy mud, or sticky spills, mention that in the enquiry. Those jobs take longer than a routine wash and should be in the quote.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "Doorstep cleaning is not a full detailing studio. Paint correction, ceramic coating and engine-bay steam need a different setup and should be asked for separately.",
        ],
        bullets: [
          "Paint correction, rubbing, or ceramic coating",
          "Engine bay degreasing, unless agreed",
          "Seat shampoo or roof-liner cleaning, unless booked as an extra",
          "Repair of scratches, dents or broken fittings",
          "Cleaning of a second vehicle unless it is listed",
          "Washing in a spot with no water access or society permission",
          "Moving the car on a public road if it cannot be cleaned where it is parked",
        ],
      },
      {
        heading: "How a doorstep car clean works",
        paragraphs: [
          "The process is the same for a basement slot in Chandigarh, an open driveway in Mohali, or street parking in Panchkula, as long as water and access are available.",
        ],
        bullets: [
          "Share car type, locality, parking type and preferred date.",
          "We ask whether you need exterior, interior, or both, and if water is available on site.",
          "You receive a quote based on that scope.",
          "The cleaner arrives, confirms the car, and completes the listed work.",
          "You check the car. Missed listed areas are completed before you pay.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Working residents use doorstep cleaning on a weekday evening or Sunday morning. Families use it after a hill trip or a dusty week. People selling a car often want the cabin and body presentable before photos. Offices with a staff car or visitor parking sometimes book a clean on site.",
          "If you are shifting house and also want the new home cleaned, add home cleaning in the same enquiry. The two jobs are quoted separately.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "A hatchback exterior wash and an SUV interior with pet hair are different jobs. The quote depends on the details you share.",
        ],
        bullets: [
          "Car size: hatchback, sedan or SUV",
          "Exterior only, interior only, or both",
          "Current condition, including mud, pet hair and stains",
          "Number of vehicles",
          "Basement, open parking, or a tight society slot",
          "Water availability and permission to wash on site",
          "Preferred day, especially Sundays and festival weeks",
        ],
      },
      {
        heading: "Car cleaning across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Include the society name and whether washing is allowed in the parking. If the car is at an office, share the office locality as well.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you provide car cleaning at home in Chandigarh?",
        answer:
          "Yes. Share the car type, parking location and whether water is available on site.",
      },
      {
        question: "Can I book only an interior clean?",
        answer:
          "Yes. Choose interior, exterior, or both in the message field so the quote matches the work.",
      },
      {
        question: "Do you clean SUVs as well as hatchbacks?",
        answer:
          "Yes. Car size affects time and price, so mention whether it is a hatchback, sedan or SUV.",
      },
      {
        question: "Is washing allowed in every society parking?",
        answer:
          "Not always. Check your society rules and tell us if washing is restricted. We can then discuss a suitable slot or location.",
      },
      {
        question: "Do you serve Mohali and Panchkula for doorstep car cleaning?",
        answer:
          "Yes. Include the locality and a landmark so the visit can be planned.",
      },
      {
        question: "How is the car cleaning price decided?",
        answer:
          "The quote depends on car size, interior or exterior work, condition, and parking access. You receive the quote before the visit.",
      },
      {
        question: "Can I book car cleaning with home cleaning on the same day?",
        answer:
          "Yes. Add both services in the enquiry. Each job is scoped separately.",
      },
    ],
  },
  {
    slug: "house-shifting",
    name: "House Shifting",
    shortName: "House Shifting",
    published: true,
    cardBenefit: "Packing and moving support for local home shifts.",
    cardImage: "/images/house-shifting.webp",
    cardImageAlt: "Illustrative photo of movers carrying a wrapped sofa to a truck",
    heroImage: "/images/house-shifting-hero.webp",
    heroImageAlt: "Illustrative photo of movers loading a wrapped sofa into a truck",
    title: "House shifting services in Chandigarh",
    metaDescription:
      "House shifting services in Chandigarh, Mohali and Panchkula. Share pickup, drop, home size and date to get a quote.",
    h1: "House shifting services in Chandigarh",
    intro:
      "Local house shifting for homes in Chandigarh, Mohali and Panchkula. Tell us the pickup and drop localities, the home size, and whether you need packing. We confirm the scope and quote before moving day.",
    highlights: [
      "Local shifts within Chandigarh, Mohali and Panchkula",
      "Packing available if you ask for it",
      "Home size and access checked before the quote",
      "You check the unloaded items before you pay",
    ],
    relatedSlugs: ["home-cleaning", "car-cleaning", "catering"],
    sections: [
      {
        heading: "What house shifting covers",
        paragraphs: [
          "House shifting in Chandigarh is stressful when the lift is small, the society has a time window, and cartons are still open the night before. A planned local move covers packing if needed, loading, transport and unloading at the new home. The aim is to move listed household goods without last-minute confusion about what is included.",
          "A typical local shift is within the three cities we serve. Share both addresses so travel time, parking and society rules can be checked.",
        ],
        bullets: [
          "Packing of listed household items, if booked",
          "Wrapping of furniture that needs protection",
          "Loading at the pickup home",
          "Local transport to the drop address",
          "Unloading and placing items in the rooms you indicate",
          "A check of listed large items before you sign off",
        ],
      },
      {
        heading: "Packing, loading and a local move",
        paragraphs: [
          "Some households pack themselves and only need labour and a vehicle. Others want cartons, wrapping and labelling handled. Say which you prefer. Self-packed cartons should be sealed and labelled by room so unloading is faster.",
          "Fragile items, a large fridge, or a sofa that must turn a tight stairwell should be mentioned early. Those details change the crew size and the time on site.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "A local household shift is not the same as office relocation, vehicle transport on a carrier, or long-distance moving. Ask separately if you need any of the items below.",
        ],
        bullets: [
          "Intercity or interstate moves outside the agreed local area",
          "Car or bike transport on a specialised carrier, unless agreed",
          "Dismantling of modular kitchen or wardrobes, unless booked",
          "Electrical, plumbing or AC installation at the new home",
          "Storage of goods after the move, unless agreed",
          "Packing of cash, jewellery or important documents",
          "Cleaning of the old or new home, unless you add home cleaning",
        ],
      },
      {
        heading: "How a house shifting job works",
        paragraphs: [
          "The process is the same for a 1BHK shift inside Chandigarh or a move from Mohali to Panchkula.",
        ],
        bullets: [
          "Share pickup, drop, home size, floor, lift access and preferred date.",
          "We ask about packing, fragile items, and society time windows.",
          "You receive a quote based on that scope.",
          "On moving day the crew packs if booked, loads, travels and unloads.",
          "You check the listed large items at the new home before you pay.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Tenants use house shifting at the end of a lease. Families use it when they buy or rent a larger home. New residents moving into Chandigarh, Mohali or Panchkula often need a local shift from a temporary stay. People combining a move with a housewarming sometimes also ask about catering.",
          "If the old home needs a handover clean, or the new home needs a move-in clean, add home cleaning. That work is quoted separately from the shift.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "A packed 1BHK with a service lift is not the same as a 3BHK on a third floor with no lift. The quote depends on the details you share.",
        ],
        bullets: [
          "Home size and approximate volume of goods",
          "Whether packing materials and packing labour are included",
          "Floor, lift, stairs and distance from parking to the door",
          "Distance between pickup and drop",
          "Fragile items, appliances and furniture that need extra wrapping",
          "Society time windows and weekend demand",
          "Any extra stop, such as picking up goods from a second address",
        ],
      },
      {
        heading: "House shifting across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome for local moves in Chandigarh, Mohali and Panchkula. Include both addresses, floor numbers and whether a lift is available. Photos of large furniture help, but they are optional.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you handle local house shifting in Chandigarh?",
        answer:
          "Yes. Share pickup and drop localities, home size and the preferred date so the move can be planned.",
      },
      {
        question: "Can I book packing with the shift?",
        answer:
          "Yes. Say whether you want full packing, partial packing, or labour and vehicle only.",
      },
      {
        question: "Do you move homes between Chandigarh, Mohali and Panchkula?",
        answer:
          "Yes. Those local routes are in the service area. Longer moves outside these cities should be asked about separately.",
      },
      {
        question: "What if my building has no lift?",
        answer:
          "Tell us the floor at both ends. Stairs change the crew time and should be in the quote.",
      },
      {
        question: "Should I empty cupboards before the crew arrives?",
        answer:
          "If you booked packing, the crew can pack cupboard contents. If you packed yourself, keep cartons sealed and labelled.",
      },
      {
        question: "How is the house shifting price decided?",
        answer:
          "The quote depends on volume, packing, floors, lift access, distance and date. You receive the quote before moving day.",
      },
      {
        question: "Can I add home cleaning after the shift?",
        answer:
          "Yes. Many people book a clean of the new home or the vacated home. Add it in the message field.",
      },
    ],
  },
  {
    slug: "catering",
    name: "Catering",
    shortName: "Catering",
    published: true,
    cardBenefit: "Food for home gatherings, office meals and small events.",
    cardImage: "/images/catering.webp",
    cardImageAlt: "Illustrative photo of catering staff arranging dishes on a dining table",
    heroImage: "/images/catering-hero.webp",
    heroImageAlt: "Illustrative photo of catering staff arranging dishes for a home gathering",
    title: "Catering services in Chandigarh",
    metaDescription:
      "Catering services in Chandigarh, Mohali and Panchkula for home gatherings, office meals and small events. Share guest count and date to get a quote.",
    h1: "Catering services in Chandigarh",
    intro:
      "Catering for family gatherings, office meals and small events in Chandigarh, Mohali and Panchkula. Tell us the guest count, meal type, date and venue. We confirm the menu scope and quote before the day.",
    highlights: [
      "Home gatherings, office meals and small events",
      "Guest count and meal type confirmed first",
      "Vegetarian menus, with other options if you ask",
      "You confirm the quote before the booking",
    ],
    relatedSlugs: ["house-shifting", "home-cleaning", "office-cleaning"],
    sections: [
      {
        heading: "What catering covers",
        paragraphs: [
          "Catering services in Chandigarh help when you want to host people without cooking for the whole group yourself. A family lunch, a small birthday, a society get-together, or an office meal all need a clear guest count and a realistic serving time. The booking starts with those facts, then the menu.",
          "The usual request is food prepared and brought to the venue, with serving support if you ask for it. Share whether guests will eat at a table, buffet style, or in packed portions.",
        ],
        bullets: [
          "Menu discussion based on guest count and meal type",
          "Food prepared for the agreed number of people",
          "Delivery or on-site serving, as quoted",
          "Basic serving setup if that is included in the booking",
          "Vegetarian dishes as the default starting point",
          "A serving time agreed before the day",
        ],
      },
      {
        heading: "Home gatherings, office meals and small events",
        paragraphs: [
          "Home catering suits festivals, weekend lunches and family visits. Office catering suits team lunches and training days. Small events such as a naming ceremony or a housewarming need a tighter serving window and a clear headcount, including children.",
          "If the gathering is after a house shift, say so. Access, parking and kitchen space at a new home can affect how food is served.",
        ],
      },
      {
        heading: "What is not included unless agreed",
        paragraphs: [
          "Catering is not a full wedding production. Decor, photography and large banquet halls are outside a standard booking unless you ask and it can be arranged.",
        ],
        bullets: [
          "Wedding-scale production, stage decor or lighting",
          "Crockery, furniture or tent hire, unless agreed",
          "Live counters that need extra staff and equipment, unless quoted",
          "Alcohol service",
          "Cleaning of the venue after the event, unless you add home or office cleaning",
          "Menu items that were not confirmed in the quote",
          "Last-minute guest increases on the day, unless extra food is available",
        ],
      },
      {
        heading: "How a catering booking works",
        paragraphs: [
          "The process is the same for a home in Chandigarh, a hall booking in Mohali, or an office in Panchkula.",
        ],
        bullets: [
          "Share guest count, date, meal time, venue and food preferences.",
          "We ask about serving style, Jain or other dietary needs, and kitchen access.",
          "You receive a quote based on the menu and headcount.",
          "Food is prepared for the agreed number and served or delivered at the agreed time.",
          "You confirm the booking terms before the day, including any advance if required.",
        ],
      },
      {
        heading: "Who this service is for",
        paragraphs: [
          "Families use catering when relatives visit and the kitchen cannot handle the numbers. Offices use it when a team lunch is easier than sending people out. Hosts of small ceremonies use it so they can greet guests instead of cooking. New residents sometimes book a simple meal after shifting, once the home is ready.",
          "If the home also needs a clean before guests arrive, add home cleaning. If the office needs the pantry and meeting room ready, add office cleaning. Those services are quoted separately.",
        ],
      },
      {
        heading: "What affects the price",
        paragraphs: [
          "A 12-person lunch and a 60-person evening gathering are different jobs. The quote depends on the details you share. We do not publish a single per-plate rate for every menu.",
        ],
        bullets: [
          "Guest count, including children if they will be served",
          "Menu: simple meal, festival spread, or mixed snacks and lunch",
          "Delivery only versus serving staff at the venue",
          "Dietary needs such as Jain food or no onion and garlic",
          "Date, especially weekends and festival days",
          "Venue access, parking and whether a kitchen can be used on site",
          "Any extra items such as dessert, tea service, or packed leftovers",
        ],
      },
      {
        heading: "Catering across Chandigarh, Mohali and Panchkula",
        paragraphs: [
          "Enquiries are welcome from Chandigarh, Mohali and Panchkula. Include the venue address, serving time and a realistic guest count. If the menu must avoid certain ingredients, write that in the first message.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you provide catering for home gatherings in Chandigarh?",
        answer:
          "Yes. Share the guest count, date, meal time and whether you need delivery or serving support.",
      },
      {
        question: "Can I book office catering in Mohali or Panchkula?",
        answer:
          "Yes. Include the office locality, headcount and the time food should arrive.",
      },
      {
        question: "Do you offer vegetarian menus?",
        answer:
          "Yes. Vegetarian food is the usual starting point. Mention Jain food or other dietary needs in the enquiry.",
      },
      {
        question: "How early should I enquire for a small event?",
        answer:
          "Share the date as soon as you have it. Weekends and festival days fill faster, and the menu needs time to confirm.",
      },
      {
        question: "Is serving staff included?",
        answer:
          "Only if it is part of the quote. Say whether you need delivery only or people to serve at the venue.",
      },
      {
        question: "How is the catering price decided?",
        answer:
          "The quote depends on guest count, menu, serving style, date and venue. You receive the quote before you confirm.",
      },
      {
        question: "Can I combine catering with home cleaning before guests arrive?",
        answer:
          "Yes. Add home cleaning in the message field. Each service is scoped separately.",
      },
    ],
  },
];

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}

export function getPublishedServices() {
  return services.filter((service) => service.published);
}

export function getServiceHref(service: Service) {
  return service.published
    ? `/services/${service.slug}`
    : `/contact?service=${service.slug}`;
}

export function getRelatedServices(service: Service) {
  return service.relatedSlugs
    .map((slug) => getService(slug))
    .filter((item): item is Service => Boolean(item));
}

export const homeFaqs: FaqItem[] = [
  {
    question: "Which areas do you serve?",
    answer:
      "We take enquiries from Chandigarh, Mohali and Panchkula. Include your sector, society or landmark so we can confirm the visit.",
  },
  {
    question: "How do I get a quote?",
    answer:
      "Use the enquiry form, WhatsApp, or a phone call. Share the service, area, preferred date and a short note about the work.",
  },
  {
    question: "Can I book more than one service?",
    answer:
      "Yes. For example, home cleaning after house shifting, or catering for a family gathering. List each service in your message.",
  },
  {
    question: "Do you start work before I approve the quote?",
    answer:
      "No. You share the requirement, receive a quote, and the work starts after you confirm.",
  },
  {
    question: "When do I pay?",
    answer:
      "You check the work first, then pay as agreed in the quote.",
  },
  {
    question: "Are the photos on this website of your staff?",
    answer:
      "No. Photos are illustrative. They show the kind of work involved and are not pictures of our team or past jobs.",
  },
];

export const galleryItems = [
  {
    src: "/images/home-cleaning.webp",
    alt: "Illustrative photo of living room cleaning in a home",
    caption: "Home cleaning",
  },
  {
    src: "/images/office-cleaning.webp",
    alt: "Illustrative photo of office desk and glass cleaning",
    caption: "Office cleaning",
  },
  {
    src: "/images/maid-service.webp",
    alt: "Illustrative photo of kitchen utensil washing",
    caption: "Maid service",
  },
  {
    src: "/images/full-time-maid.webp",
    alt: "Illustrative photo of laundry folding at home",
    caption: "Full-time maid",
  },
  {
    src: "/images/car-cleaning.webp",
    alt: "Illustrative photo of doorstep car washing",
    caption: "Car cleaning",
  },
  {
    src: "/images/gallery-packing.webp",
    alt: "Illustrative photo of household items being packed for shifting",
    caption: "House shifting",
  },
  {
    src: "/images/catering.webp",
    alt: "Illustrative photo of dishes laid out for a home gathering",
    caption: "Catering",
  },
  {
    src: "/images/gallery-kitchen.webp",
    alt: "Illustrative photo of kitchen chimney and hob cleaning",
    caption: "Kitchen cleaning",
  },
];
