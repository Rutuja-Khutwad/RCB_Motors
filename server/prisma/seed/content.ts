export const TESTIMONIALS = [
  {
    name: "Aditya Menon",
    city: "Gurugram",
    rating: 5,
    quote:
      "They pointed out a small stone chip on the bonnet before I noticed it. The inspection report had already photographed it and the price reflected it. That honesty is why I bought the X3.",
    carName: "BMW X3 20d M Sport",
    order: 1
  },
  {
    name: "Ritika Shah",
    city: "Mumbai",
    rating: 5,
    quote:
      "The Mini was exactly as described. The handover took an hour, everything from RC to insurance was already filed, and they followed up a month later to check the car was settling in.",
    carName: "MINI Cooper S 3-Door",
    order: 2
  },
  {
    name: "Farhan Qureshi",
    city: "Hyderabad",
    rating: 5,
    quote:
      "I wanted a convertible and had looked at three elsewhere. RCB Motors was the only place with a proper dossier â€” service records, paint readings, even the roof mechanism test. The Z4 was worth the wait.",
    carName: "BMW Z4 sDrive20i",
    order: 3
  },
  {
    name: "Meera Krishnan",
    city: "Bengaluru",
    rating: 5,
    quote:
      "The ES 300h was for my parents. They spent an afternoon with the car, no one rushed them, and the hybrid battery report was ready without asking. A very calm way to buy a car.",
    carName: "Lexus ES 300h Luxury",
    order: 4
  },
  {
    name: "Rohit Sethi",
    city: "New Delhi",
    rating: 4,
    quote:
      "Straightforward part exchange on my old A4 and fair paperwork throughout. One small delay with the RC transfer, but they kept me updated every week until it was done.",
    carName: "Audi A4 Premium Plus",
    order: 5
  },
  {
    name: "Ananya Ghosh",
    city: "Pune",
    rating: 5,
    quote:
      "I was nervous about buying my first EV used. They walked me through the battery state of health, charging speeds and what to expect in summer. Two months in, the range is exactly as promised.",
    carName: "Tata Nexon EV Max",
    order: 6
  }
] as const;

export const FAQS = [
  {
    question: "How thoroughly is each car inspected?",
    answer:
      "Every car goes through a 12-point mechanical and cosmetic inspection by our own technicians. We photograph and note anything that fails, including cosmetic wear, and the report forms part of the vehicle dossier. You can read it before you drive the car.",
    category: "Inspection",
    order: 1
  },
  {
    question: "Can I book a test drive?",
    answer:
      "Yes. Test drives are by appointment at our Andheri West, Mumbai showroom. Share your preferred date and time and we will confirm the slot with the car ready. Bring a valid driving licence.",
    category: "Buying",
    order: 2
  },
  {
    question: "Do you help with car finance?",
    answer:
      "We work with reputed lending partners and can introduce you to them. Approval, interest rate and tenure are decided by the lender based on your profile. We do not charge a fee for the introduction.",
    category: "Finance",
    order: 3
  },
  {
    question: "Can I exchange my current car?",
    answer:
      "Yes. Send us the make, model, year, kilometres and a few photographs, and our team will give you an indicative valuation. The final figure is confirmed after a physical inspection.",
    category: "Exchange",
    order: 4
  },
  {
    question: "How do you verify the odometer?",
    answer:
      "We check the odometer against service records, insurance history, tyre wear and diagnostic data. If a car has an inconsistency we either do not list it or state the finding clearly in the dossier.",
    category: "Inspection",
    order: 5
  },
  {
    question: "Do you handle the RC transfer?",
    answer:
      "Yes. Our team manages the RC transfer, hypothecation removal, NOC and insurance transfer. We keep you updated at each stage and share the completed documents once the process closes.",
    category: "Paperwork",
    order: 6
  },
  {
    question: "Is there any warranty on a pre-owned car?",
    answer:
      "Where the manufacturer warranty or extended warranty is still valid, it transfers to you. On cars outside warranty we disclose that clearly. Extended warranty may be available at additional cost, subject to the provider's inspection.",
    category: "Warranty",
    order: 7
  },
  {
    question: "Can you deliver outside Mumbai?",
    answer:
      "Yes. We can arrange enclosed or open transport to most Indian cities at cost. The car is insured for transit and we share the driver and vehicle details before dispatch.",
    category: "Delivery",
    order: 8
  }
] as const;

export const BANNERS = [
  {
    key: "banner-1",
    title: "The art of arriving.",
    subtitle: "A small, deliberate collection of pre-owned luxury cars. Mumbai.",
    linkUrl: "/#showrooms",
    placement: "HOME_HERO" as const,
    order: 1
  },
  {
    key: "banner-2",
    title: "One address. One standard.",
    subtitle: "Visit us in Andheri West, Mumbai. Private viewings seven days a week.",
    linkUrl: "/#showrooms",
    placement: "HOME_SECONDARY" as const,
    order: 1
  },
  {
    key: "banner-3",
    title: "Finance, without the fine print.",
    subtitle: "Speak to our team about lending partners, tenure and on-road funding.",
    linkUrl: "/#visit",
    placement: "FINANCE" as const,
    order: 1
  },
  {
    key: "banner-4",
    title: "About RCB Motors",
    subtitle: null,
    linkUrl: null,
    placement: "ABOUT_HERO" as const,
    order: 1,
    imageUrl: "/img/about-hero.webp"
  }
] as const;

export const PAGE_SEO = [
  {
    path: "/",
    title: "RCB Motors â€” Curated Luxury Automobiles",
    description:
      "A small, deliberate collection of inspected pre-owned luxury automobiles, presented with full history and transparent pricing.",
    ogImageKey: "banner-1"
  },
  {
    path: "/collection",
    title: "Current Stock | RCB Motors",
    description:
      "Browse the current RCB Motors collection of pre-owned luxury automobiles, each inspected and documented before it reaches the floor.",
    ogImageKey: "banner-2"
  },
  {
    path: "/sell-your-car",
    title: "Sell Your Car | RCB Motors",
    description:
      "Sell or part-exchange your luxury car with RCB Motors. A clear valuation, an inspection and a straightforward transfer.",
    ogImageKey: "banner-3"
  },
  {
    path: "/bespoke-sourcing",
    title: "Bespoke Sourcing | RCB Motors",
    description:
      "Tell RCB Motors what you are looking for. We source specific specifications and colours from trusted owners and dealers.",
    ogImageKey: "banner-2"
  },
  {
    path: "/about",
    title: "About RCB Motors â€” Curated Luxury Automobiles",
    description:
      "Meet the people and principles behind RCB Motors, a quiet, considered way to buy a pre-owned luxury automobile.",
    ogImageKey: "banner-1"
  },
  {
    path: "/our-founders",
    title: "Our Founders | RCB Motors",
    description:
      "Meet the founders of RCB Motors â€” the people behind our curated pre-owned luxury cars in Mumbai.",
    ogImageKey: "banner-2"
  },
  {
    path: "/clients",
    title: "Our Clients | RCB Motors",
    description:
      "RCB Motors is proud to be the preferred choice for India's leading automotive brands, banks, studios and corporate houses.",
    ogImageKey: "banner-2"
  },
  {
    path: "/contact",
    title: "Contact RCB Motors",
    description:
      "Call, message or visit RCB Motors. Book a private viewing and speak to the team about a car in the collection.",
    ogImageKey: "banner-3"
  }
] as const;

export const FOUNDERS = [
  {
    name: "Mayyank Peswaani",
    role: "Founder & Entrepreneur",
    tagline: "A Passion for Automobiles. A Commitment to Trust.",
    headline: "The Man Behind RCB Motors",
    bio: [
      "With over a decade of experience in the automobile industry, Mayyank Peswaani founded RCB Motors with a vision to redefine the pre-owned luxury car experience.",
      "Driven by a passion for exceptional automobiles and an uncompromising approach to quality, he has built his business around carefully selected vehicles, transparent transactions and lasting customer relationships.",
      "His philosophy is simple: luxury is not just about the car you drive, but the confidence you have in the person you buy it from."
    ],
    stats: [
      { value: "10+", label: "Years in the automobile industry" },
      { value: "RCB", label: "Built on trust and quality" }
    ],
    quote: "Quality over quantity. Trust over transactions.",
    quoteAttribution: "Mayyank Peswaani Â· Founder, RCB Motors",
    phone: "+91 95555 55632",
    photoUrl: null,
    position: 1,
    active: true
  },
  {
    name: "Sharan Phulwani",
    role: "Founder & Partner",
    tagline: "The Numbers Behind the Business. The Mind Behind the Finance.",
    headline: "",
    bio: [
      "With 10 years in the business, Sharan brings a numbers-driven approach to RCB Motors. His strengths lie in financial planning, business analysis, deal evaluation and understanding the economics behind every transaction.",
      "He plays a key role in the financial and analytical side of the business, ensuring decisions are backed by numbers, discipline and commercial understanding."
    ],
    stats: [{ value: "10", label: "Years in the business" }],
    quote: "Every great business decision starts with understanding the numbers.",
    quoteAttribution: "Sharan Phulwani Â· Founder & Partner, RCB Motors",
    phone: "+91 96531 85202",
    photoUrl: null,
    position: 2,
    active: true
  }
] as const;

/**
 * Seeded clients, in display order. Every client is active and ships with a
 * typographic wordmark image under client/public/logos/clients/ (generated by
 * scripts/generate-client-logos.mjs). The owner can replace any wordmark with
 * an official logo, hide a client or reorder the list from Admin â†’ Clients.
 */
export const CLIENTS = [
  { name: "BMW", logoUrl: "/logos/clients/bmw.webp" },
  { name: "Mercedes-Benz", logoUrl: "/logos/clients/mercedes-benz.webp" },
  { name: "Audi", logoUrl: "/logos/clients/audi.webp" },
  { name: "Range Rover", logoUrl: "/logos/clients/range-rover.webp" },
  { name: "Kotak Mahindra Bank", logoUrl: "/logos/clients/kotak-mahindra-bank.webp" },
  { name: "HSBC", logoUrl: "/logos/clients/hsbc.webp" },
  { name: "Bank of America", logoUrl: "/logos/clients/bank-of-america.webp" },
  { name: "The Collective Studio", logoUrl: "/logos/clients/the-collective-studio.webp" },
  { name: "Yash Raj Films", logoUrl: "/logos/clients/yash-raj-films.webp" },
  { name: "ICICI Bank", logoUrl: "/logos/clients/icici-bank.webp" },
  { name: "HDFC Bank", logoUrl: "/logos/clients/hdfc-bank.webp" },
  { name: "Bajaj Finance", logoUrl: "/logos/clients/bajaj-finance.webp" },
  {
    name: "Motilal Oswal Financial Services",
    logoUrl: "/logos/clients/motilal-oswal-financial-services.webp"
  },
  { name: "Nippon India", logoUrl: "/logos/clients/nippon-india.webp" }
] as const;

export const SITE_SETTINGS = [
  {
    key: "dealership",
    value: {
      name: "RCB Motors",
      logoUrl: "/brand/logo-on-dark.png",
      phone: "+91 95555 55632",
      whatsapp: "91955555632",
      email: "Info.rightcarbuy@gmail.com",
      address: "Lotus Business Park, Veera Desai Industrial Estate, Andheri West, Mumbai, Maharashtra 400053",
      openingHours: "Monâ€“Sun Â· 10:00â€“19:30",
      socials: {
        instagram: "",
        facebook: "",
        youtube: "",
        linkedin: "",
        x: ""
      }
    }
  },
  {
    key: "trustStats",
    // Empty by default: stats appear only when an admin enters verified
    // figures in Admin â†’ Settings. Never seed unverified numbers.
    value: []
  },
  {
    key: "showSoldCars",
    value: true
  },
  {
    key: "googleReviewsUrl",
    value: ""
  },
  {
    key: "googleWriteReviewUrl",
    value: ""
  },
  {
    key: "googleRating",
    value: null
  },
  {
    key: "googleReviewCount",
    value: null
  },
  {
    key: "showReviews",
    value: true
  }
] as const;

