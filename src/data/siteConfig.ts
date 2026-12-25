/**
 * Central configuration for the ADVAYA '27 Tech Fest website.
 * Update dates, brochure URL, social handles, and contact details here.
 */

export const SITE_CONFIG = {
  festName: "ADVAYA '27",
  editionLabel: 'EDITION 2027',
  tagline: 'The Campus Has a Story. This Year, It Makes History.',
  institution: 'Government Engineering College Idukki',
  institutionShort: 'GEC IDUKKI',
  union: 'College Union 2026–27',
  location: 'Painavu, Idukki, Kerala 685603',
  coordinates: '9.8495° N • 76.9422° E',
  mapsUrl: 'https://maps.google.com/?q=Government+Engineering+College+Idukki+Painavu',

  // Target kickoff date for the countdown timer (ISO 8601 with IST offset)
  // From Stitch project brief: March 14, 2027
  targetDateIso: '2027-03-14T09:00:00+05:30',
  displayDate: '14 MAR 2027',
  displayTime: '09:00 IST',

  // Drop the final PDF into `public/advaya-27-brochure.pdf` and set `isLive: true`
  // to switch from the "Notify Me" modal to an instant direct download.
  brochure: {
    isLive: false,
    pdfUrl: '/advaya-27-brochure.pdf',
    fileName: 'ADVAYA-27-Official-Brochure.pdf',
    statusLabel: 'PDF • RELEASING SOON',
  },

  socials: {
    instagram: {
      handle: '@advaya_geci',
      url: 'https://www.instagram.com/advaya_geci/',
      label: 'Official Instagram',
      description:
        'Follow for teaser drops, speaker reveals, countdown reels, and behind-the-scenes prep from Painavu.',
    },
    youtube: {
      handle: 'ADVAYA GEC Idukki',
      url: 'https://www.youtube.com/@advayageci',
      label: 'Official YouTube',
      description:
        'Watch official promo trailers, past edition aftermovies, logo reveals, and keynote recordings.',
    },
  },

  contact: {
    email: 'advaya@gecidukki.ac.in',
    collegeEmail: 'info@gecidukki.ac.in',
    phone: '+91 94000 26027',
    collegePhone: '04862-233250',
    deskLabel: 'College Union 2026–27 • Student Convenor Desk',
  },
} as const;

export interface MemoryItem {
  id: string;
  year: string;
  src: string;
  alt: string;
  title: string;
  description: string;
}

export const PAST_MEMORIES: MemoryItem[] = [
  {
    id: 'code-sprint',
    year: '2019',
    src: '/assets/memory-hackathon.jpg',
    alt: 'Students coding late at night during an earlier ADVAYA hackathon at GEC Idukki',
    title: 'Overnight Code Sprint',
    description:
      '24-hour student teams building software prototypes in the main academic block.',
  },
  {
    id: 'rover-trials',
    year: '2019',
    src: '/assets/memory-rover.jpg',
    alt: 'Autonomous student rovers tested on the misty GEC Idukki campus track',
    title: 'Highland Rover Trials',
    description:
      'Custom-built bots navigating steep Idukki terrain in the courtyard arena.',
  },
  {
    id: 'main-stage',
    year: '2020',
    src: '/assets/memory-stage.jpg',
    alt: 'Misty night main stage concert and keynotes at GEC Idukki',
    title: 'Misty Night Main Stage',
    description:
      'Keynotes and evening showcases framed by Painavu fog and stage lights.',
  },
  {
    id: 'drone-expo',
    year: '2018',
    src: '/assets/memory-drone.jpg',
    alt: 'Hardware and quadcopter student project exhibition at GEC Idukki',
    title: 'Hardware & Drone Expo',
    description:
      'Quadcopters, embedded circuits, and student-built instrumentation demos.',
  },
];

export interface TeaserTrack {
  id: string;
  icon: 'terminal' | 'bot' | 'graduation';
  title: string;
  description: string;
  status: string;
  tone: 'teal' | 'crimson' | 'parchment';
}

export const FEST_TEASERS: TeaserTrack[] = [
  {
    id: 'hackathons',
    icon: 'terminal',
    title: 'Flagship Hackathons',
    description:
      '24-hour software sprints and highland sustainability engineering challenges.',
    status: 'TRACKS UNLOCKING SOON',
    tone: 'teal',
  },
  {
    id: 'robotics',
    icon: 'bot',
    title: 'Robotics & Hardware',
    description:
      'All-terrain rover trials, drone sprints, and embedded circuit arenas.',
    status: 'RULEBOOKS IN PREP',
    tone: 'crimson',
  },
  {
    id: 'workshops',
    icon: 'graduation',
    title: 'Industry Workshops',
    description:
      'Hands-on sessions on edge AI, cloud architecture, and clean energy.',
    status: 'SPEAKERS TBA',
    tone: 'parchment',
  },
];

export type FaqCategory = 'All' | 'Event' | 'Registration' | 'Campus & Travel';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'when',
    category: 'Event',
    question: "When is ADVAYA '27 taking place?",
    answer:
      "ADVAYA '27 kicks off on March 14, 2027 at 09:00 IST at Government Engineering College Idukki, Painavu. The full multi-day schedule for hackathons, robotics arenas, workshops, talks, and pro-shows will be published with the official brochure.",
  },
  {
    id: 'brochure',
    category: 'Registration',
    question: 'When will the official brochure be available for download?',
    answer:
      'The official ADVAYA ’27 PDF brochure is currently being finalized with competition rulebooks, prize pools, workshop tracks, and sponsorship tiers. Click "Download Brochure" anywhere on this page to leave your email and get alerted the moment it drops.',
  },
  {
    id: 'eligibility',
    category: 'Registration',
    question: 'Who is eligible to participate in competitions and workshops?',
    answer:
      'Students from all recognized engineering, polytechnic, architecture, and degree colleges across India are welcome to participate. A valid physical college ID card is mandatory at campus check-in.',
  },
  {
    id: 'tracks',
    category: 'Event',
    question: 'What kind of events and tracks can we expect?',
    answer:
      'ADVAYA features flagship hackathons, autonomous robotics challenges, hands-on industry workshops, design & hardware showcases, technical expos, keynote sessions, and evening pro-shows curated by GEC Idukki students.',
  },
  {
    id: 'travel',
    category: 'Campus & Travel',
    question: 'How do we reach GEC Idukki from major cities?',
    answer:
      'GEC Idukki is located at Kuyilimala, Painavu (Idukki, Kerala – 685603). Direct KSRTC and private buses operate regularly from Ernakulam (~110 km), Kottayam (~95 km), and Thodupuzha (~42 km). Nearest railway stations are Kottayam and Aluva.',
  },
  {
    id: 'stay',
    category: 'Campus & Travel',
    question: 'Is accommodation provided for outstation participants?',
    answer:
      'Yes — limited on-campus and nearby student accommodation slots will be opened alongside event registrations for outstation teams. Early registration is recommended once the brochure goes live.',
  },
];

export const TRAVEL_ROUTES = [
  { from: 'Thodupuzha', distance: '42 km', mode: 'Bus / Road • ~1 hr 15m' },
  { from: 'Kottayam', distance: '95 km', mode: 'Rail + Bus • ~3 hr' },
  { from: 'Ernakulam', distance: '110 km', mode: 'KSRTC / Road • ~3 hr 30m' },
] as const;

export const MARQUEE_ITEMS = [
  "ADVAYA '27",
  'GEC IDUKKI',
  '14 MARCH 2027',
  'THE CAMPUS HAS A STORY',
  'THIS YEAR, IT MAKES HISTORY',
  'COMING SOON',
  'PAINAVU • KERALA',
];
