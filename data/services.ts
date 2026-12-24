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
    published: false,
    cardBenefit: "Keep desks, pantry and washrooms ready for staff and visitors.",
    cardImage: "/images/office-cleaning.webp",
    cardImageAlt: "Illustrative photo of cleaners wiping desks in a bright office",
    heroImage: "/images/office-cleaning.webp",
    heroImageAlt: "Illustrative photo of office cleaning in a modern workplace",
    title: "Office cleaning services in Mohali",
    metaDescription:
      "Office cleaning for workplaces in Mohali, Kharar and Chandigarh. Share your requirement for a quote by WhatsApp, call or form.",
    h1: "Office cleaning services in Mohali",
    intro:
      "Regular or one-time office cleaning for teams in Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["home-cleaning", "maid-service"],
    sections: [],
    faqs: [],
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
    title: "Home cleaning services in Mohali",
    metaDescription:
      "Home cleaning services in Mohali, Kharar and Chandigarh for flats and houses. Share rooms, date and area to get a quote.",
    h1: "Home cleaning services in Mohali",
    intro:
      "Home cleaning for working families and new residents in Mohali, Kharar and Chandigarh. Tell us the size of your home, the type of clean you need, and a preferred date. We confirm the scope and quote before any work starts.",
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
          "Home cleaning services in Mohali are useful when the house needs more than a quick sweep. Dust settles on fans, window tracks and kitchen shelves. Cooking leaves a film on the hob and tiles. After a festival, a guest stay, or a long work week, many households want a planned clean rather than a rushed evening tidy.",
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
          "The process is the same whether you live in a Mohali society flat, a Kharar independent house, or a Chandigarh sector home.",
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
          "Working families use home cleaning when both adults are out during the day and weekends disappear into chores. New residents use it after shifting into Mohali or Kharar, when cartons are gone but construction dust is not. Landlords and tenants use it at handover. People hosting family also book a clean before guests arrive.",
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
        heading: "Home cleaning across Mohali, Kharar and Chandigarh",
        paragraphs: [
          "Enquiries are welcome from Mohali, Kharar and Chandigarh. Travel time and building access can affect the slot we offer, so include your sector, society or landmark in the form. Photos of the kitchen or bathrooms help if the home needs a deep clean, but they are optional.",
          "Images on this page are illustrative. They show the kind of work involved. They are not photos of our staff or of past jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you provide home cleaning services in Mohali for both flats and houses?",
        answer:
          "Yes. Share whether the home is a flat or an independent house, plus the number of rooms and bathrooms, so the visit can be planned.",
      },
      {
        question: "What is the difference between a regular clean and a deep clean?",
        answer:
          "A regular clean covers everyday dust, floors, kitchen surfaces and bathrooms. A deep clean spends more time on fans, tracks, grease, skirting and areas that are skipped in a weekly tidy.",
      },
      {
        question: "Can I book a clean before I move into a new home in Kharar or Chandigarh?",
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
    published: false,
    cardBenefit: "Daily or part-time help for utensils, sweeping and kitchen work.",
    cardImage: "/images/maid-service.webp",
    cardImageAlt: "Illustrative photo of a maid washing utensils in a home kitchen",
    heroImage: "/images/maid-service.webp",
    heroImageAlt: "Illustrative photo of maid service in an Indian kitchen",
    title: "Maid service in Mohali",
    metaDescription:
      "Maid service in Mohali, Kharar and Chandigarh for daily household help. Share timings and tasks to get a quote.",
    h1: "Maid service in Mohali",
    intro: "Part-time household help for homes in Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["full-time-maid", "home-cleaning"],
    sections: [],
    faqs: [],
  },
  {
    slug: "full-time-maid",
    name: "Full-Time Maid",
    shortName: "Full-Time Maid",
    published: false,
    cardBenefit: "A dedicated helper for households that need support through the day.",
    cardImage: "/images/full-time-maid.webp",
    cardImageAlt: "Illustrative photo of a helper folding laundry in a bedroom",
    heroImage: "/images/full-time-maid.webp",
    heroImageAlt: "Illustrative photo of full-time household help at home",
    title: "Full-time maid in Mohali",
    metaDescription:
      "Full-time maid support for homes in Mohali, Kharar and Chandigarh. Share duties and hours to discuss a placement.",
    h1: "Full-time maid in Mohali",
    intro: "Full-time household help for families in Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["maid-service", "home-cleaning"],
    sections: [],
    faqs: [],
  },
  {
    slug: "car-cleaning",
    name: "Car Cleaning",
    shortName: "Car Cleaning",
    published: false,
    cardBenefit: "Doorstep car cleaning so the vehicle is ready without a workshop visit.",
    cardImage: "/images/car-cleaning.webp",
    cardImageAlt: "Illustrative photo of a worker washing a white car outside a home",
    heroImage: "/images/car-cleaning.webp",
    heroImageAlt: "Illustrative photo of doorstep car cleaning",
    title: "Car cleaning at home in Mohali",
    metaDescription:
      "Doorstep car cleaning in Mohali, Kharar and Chandigarh. Share car type and location to get a quote.",
    h1: "Car cleaning at home in Mohali",
    intro: "Doorstep car cleaning for residents in Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["home-cleaning", "house-shifting"],
    sections: [],
    faqs: [],
  },
  {
    slug: "house-shifting",
    name: "House Shifting",
    shortName: "House Shifting",
    published: false,
    cardBenefit: "Packing and moving support for local home shifts.",
    cardImage: "/images/house-shifting.webp",
    cardImageAlt: "Illustrative photo of movers carrying a wrapped sofa to a truck",
    heroImage: "/images/house-shifting.webp",
    heroImageAlt: "Illustrative photo of house shifting outside an apartment block",
    title: "House shifting services in Mohali",
    metaDescription:
      "House shifting in Mohali, Kharar and Chandigarh. Share pickup, drop and home size to get a quote.",
    h1: "House shifting services in Mohali",
    intro: "Local house shifting support across Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["home-cleaning", "catering"],
    sections: [],
    faqs: [],
  },
  {
    slug: "catering",
    name: "Catering",
    shortName: "Catering",
    published: false,
    cardBenefit: "Food for home gatherings, office meals and small events.",
    cardImage: "/images/catering.webp",
    cardImageAlt: "Illustrative photo of catering staff arranging dishes on a dining table",
    heroImage: "/images/catering.webp",
    heroImageAlt: "Illustrative photo of home catering for a family gathering",
    title: "Catering services in Mohali",
    metaDescription:
      "Catering for homes and small events in Mohali, Kharar and Chandigarh. Share guest count and date to get a quote.",
    h1: "Catering services in Mohali",
    intro: "Catering for family gatherings and small events in Mohali, Kharar and Chandigarh.",
    highlights: [],
    relatedSlugs: ["house-shifting", "home-cleaning"],
    sections: [],
    faqs: [],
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
      "We take enquiries from Mohali, Kharar and Chandigarh. Include your sector, society or landmark so we can confirm the visit.",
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
