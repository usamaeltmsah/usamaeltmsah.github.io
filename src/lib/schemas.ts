import { z } from 'astro/zod';

/** "", "2024", "2024-03" */
const date = z.string().regex(/^$|^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Use YYYY or YYYY-MM').default('');
/** Activities also allow a year range such as "2018-2019". */
const looseDate = z.string().regex(/^$|^\d{4}(-(0[1-9]|1[0-2]))?$|^\d{4}-\d{4}$/, 'Use YYYY, YYYY-MM or YYYY-YYYY').default('');
const url = z.union([z.literal(''), z.url()]).default('');
const text = z.string().trim().min(1);
const list = z.array(text).default([]);
/** A link to another entry by its file name (slug), e.g. "nugttah". Empty means no link. */
const ref = z.string().regex(/^$|^[a-z0-9-]+$/, 'Pick an entry in the CMS').default('');

export const profileSchema = z.object({
  name: text,
  label: text,
  headline: text,
  image: z.string().default(''),
  email: z.email(),
  /** Optional; most ATS look for a phone number. International format, e.g. +20 100 000 0000. */
  phone: z.string().regex(/^$|^\+?[0-9 ()-]{7,20}$/, 'Use international format, e.g. +20 100 000 0000').default(''),
  url: z.url(),
  availability: z.string().default(''),
  summary: text,
  location: z.object({ city: text, countryCode: z.string().length(2), region: z.string().default('') }),
  stats: z.array(z.object({ value: text, label: text })).max(4),
  /** What clients and teams hire me for, shown on the homepage. */
  services: z.array(z.object({ title: text, text })).max(6).default([]),
  /** "How I work" steps on the homepage, in order. */
  process: z.array(z.object({ title: text, text })).max(6).default([]),
  /** Client questions on the homepage. No prices or rates: content tests block money amounts. */
  faq: z.array(z.object({ question: text, answer: text })).max(8).default([]),
  profiles: z.array(z.object({ network: text, username: z.string().default(''), url: z.url() })),
});

export const skillsSchema = z.object({
  technical: z.array(z.object({ name: text, keywords: list })),
  soft: z.array(z.object({ name: text, description: text })),
  languages: z.array(z.object({ language: text, fluency: text })),
  interests: z.array(z.object({ name: text, keywords: list })),
});

export const experienceTypes = ['Full-time', 'Part-time', 'Freelance', 'Contract', 'Internship'] as const;

export const experienceSchema = z.object({
  company: text,
  position: text,
  type: z.enum(experienceTypes),
  url,
  location: z.string().default(''),
  startDate: date,
  endDate: date,
  summary: text,
  highlights: list,
});

export const volunteeringSchema = z.object({
  organization: text,
  role: text,
  url,
  location: z.string().default(''),
  startDate: date,
  endDate: date,
  summary: text,
  highlights: list,
  image: z.string().default(''),
});

export const educationSchema = z.object({
  institution: text,
  degree: text,
  area: z.string().default(''),
  url,
  startDate: date,
  endDate: date,
  score: z.string().default(''),
  courses: list,
});

export const projectSchema = z.object({
  name: text,
  /** Managed by the CMS drag-and-drop; new entries sort last until reordered. */
  order: z.number().int().positive().default(999),
  featured: z.boolean().default(false),
  /** Client or employer work: no links, shown with a "Private" label and described without client details. */
  private: z.boolean().default(false),
  /** Include in the 2-page CV (keep it to the 6 or so strongest). */
  onCv: z.boolean().default(false),
  period: looseDate,
  /** The role this project was built in (experience slug). */
  experience: ref,
  description: text,
  highlights: list,
  tech: list,
  url,
  demo: url,
  image: z.string().default(''),
  color: z.string().regex(/^$|^#[0-9a-fA-F]{6}$/, 'Use a hex color like #2563eb').default(''),
  /** Case study write-up. A public project with a problem filled in gets its own page at /projects/<slug>/. */
  problem: z.string().trim().default(''),
  approach: z.string().trim().default(''),
  challenge: z.string().trim().default(''),
  outcome: z.string().trim().default(''),
  /** Extra screenshots for the case study page. */
  gallery: z.array(z.string()).default([]),
  /** A short screen recording for the case study, uploaded to public/media/clips. */
  clip: z.string().regex(/^$|^\/media\/clips\/[\w.-]+\.(mp4|webm)$/, 'Upload an MP4 or WebM clip').default(''),
});

export const activitySchema = z.object({
  name: text,
  /** Managed by the CMS drag-and-drop; new entries sort last until reordered. */
  order: z.number().int().positive().default(999),
  role: text,
  date: looseDate,
  /** Optional link to the job or volunteering role this activity happened in. */
  experience: ref,
  volunteering: ref,
  description: text,
  url,
  image: z.string().default(''),
});

export const testimonialSources = ['Upwork', 'LinkedIn', 'Email', 'Other'] as const;

export const testimonialSchema = z.object({
  /** The client's words, exactly as written. */
  quote: text,
  /** Managed by the CMS drag-and-drop. */
  order: z.number().int().positive().default(999),
  source: z.enum(testimonialSources),
  /** How the author is shown. Keep clients anonymous unless they agreed to be named. */
  author: text,
  /** What the work was, e.g. "SwiftUI mobile app". */
  context: z.string().default(''),
  date,
  rating: z.number().int().min(0).max(5).default(0),
  /** Where the review can be verified, e.g. the Upwork profile or LinkedIn recommendations. */
  url,
  project: ref,
  experience: ref,
  onCv: z.boolean().default(false),
});

export const credentialKinds = ['Certificate', 'Award'] as const;

export const credentialSchema = z.object({
  kind: z.enum(credentialKinds),
  name: text,
  issuer: text,
  date,
  url,
  summary: z.string().default(''),
  /** Listed on the CV; turn off for courses unrelated to iOS work. */
  onCv: z.boolean().default(true),
});

export const writingSchema = z.object({
  title: text,
  publisher: text,
  date: z.string().regex(/^$|^\d{4}-\d{2}(-\d{2})?$/, 'Use YYYY-MM-DD'),
  url: z.url(),
  summary: z.string().default(''),
});

export type Profile = z.infer<typeof profileSchema>;
export type Skills = z.infer<typeof skillsSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Volunteering = z.infer<typeof volunteeringSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Credential = z.infer<typeof credentialSchema>;
export type Writing = z.infer<typeof writingSchema>;

/** Folder collections: directory under src/content → schema. Shared by Astro, the CMS test and the content test. */
export const folders = {
  experience: experienceSchema,
  volunteering: volunteeringSchema,
  education: educationSchema,
  projects: projectSchema,
  activities: activitySchema,
  testimonials: testimonialSchema,
  credentials: credentialSchema,
  writing: writingSchema,
} as const;

/** Relation fields: [collection, field] → target collection. Checked by tests and at build time. */
export const relations = [
  { from: 'projects', field: 'experience', to: 'experience' },
  { from: 'activities', field: 'experience', to: 'experience' },
  { from: 'activities', field: 'volunteering', to: 'volunteering' },
  { from: 'testimonials', field: 'project', to: 'projects' },
  { from: 'testimonials', field: 'experience', to: 'experience' },
] as const;

/** Single-file entries under src/content. */
const statRow = z.object({ name: text, count: z.int().min(0), percent: z.number().min(0).max(100).optional() });
const statPeriod = z.object({
  label: text,
  start: z.iso.date(),
  end: z.iso.date(),
  visitors: z.int().min(0),
  cvViews: z.int().min(0),
  cvDownloads: z.int().min(0),
  contacts: z.int().min(0),
  /** Average visible time per page view, from the visit-<bucket> events; approximate. */
  averageTimeOnPage: z.string().default(''),
  averageTimeOnPageSeconds: z.int().min(0).default(0),
  pageViewsTimed: z.int().min(0).default(0),
  visitLengths: z.array(statRow).default([]),
  /** Change against the same length of time just before, e.g. "+30% (was 32)". */
  visitorsChange: z.string().default(''),
  cvViewsChange: z.string().default(''),
  cvDownloadsChange: z.string().default(''),
  contactsChange: z.string().default(''),
  averageTimeChange: z.string().default(''),
  topPages: z.array(statRow).default([]),
  sections: z.array(statRow).default([]),
  readingTime: z.array(statRow).default([]),
  contactClicks: z.array(statRow).default([]),
  referrers: z.array(statRow).default([]),
  countries: z.array(statRow).default([]),
});

/** Visitor stats pulled daily from GoatCounter by .github/workflows/stats.yml; shown read-only in the CMS. */
export const statsSchema = z.object({
  updated: z.union([z.literal(''), z.iso.datetime()]).default(''),
  dashboard: url,
  /** Links tagged with ?ref= for each outreach channel. */
  shareLinks: z.array(z.object({ name: text, url: z.url() })).default([]),
  periods: z.array(statPeriod).default([]),
});
export type Stats = z.infer<typeof statsSchema>;
export type StatPeriod = z.infer<typeof statPeriod>;

export const singletons = {
  profile: profileSchema,
  skills: skillsSchema,
  stats: statsSchema,
} as const;
