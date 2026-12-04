import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Image paths are relative to /public and start with a slash, e.g. "/images/news/photo.jpg".

const news = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),      // Short summary for cards and the sidebar
    author: z.string().optional(),
    image: z.string().optional(),            // e.g. "/images/news/my-photo.jpg"
    image_alt: z.string().optional(),
    linkedin_text: z.string().optional(),    // Optional text for a LinkedIn post
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),                   // Start date
    end_date: z.coerce.date().optional(),
    time: z.string().optional(),             // e.g. "09:00–17:00"
    location: z.string().optional(),
    online: z.boolean().default(false),
    // "clariah": organised by CLARIAH-NL. "partner": organised by a partner or the wider network.
    organiser: z.enum(['clariah', 'partner']).default('clariah'),
    organiser_name: z.string().optional(),   // e.g. "DARIAH-EU", for partner events
    categories: z.array(z.string()).default([]),
    description: z.string().optional(),
    image: z.string().optional(),
    image_alt: z.string().optional(),
    registration_url: z.string().url().optional(),
    website: z.string().url().optional(),    // External event website
  }),
});

const people = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),                        // CLARIAH function, e.g. "Chair of the Supervisory Board"
    group: z.enum(['supervisory-board', 'management-board', 'coordination-team', 'former']),
    affiliation: z.string().optional(),
    represents: z.string().optional(),       // Supervisory Board seat
    email: z.string().email().optional(),
    photo: z.string().optional(),            // e.g. "/images/people/firstname-lastname.jpg"
    order: z.number().default(99),
    period: z.string().optional(),           // For former members, e.g. "2023–2025"
  }),
});

const fellows = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/fellows' }),
  schema: z.object({
    name: z.string(),
    project: z.string(),                     // Project title
    type: z.enum(['research', 'teaching']),
    year: z.number(),                        // Call year
    affiliation: z.string().optional(),
    photo: z.string().optional(),
    link: z.string().url().optional(),       // Result, publication or project page
  }),
});

export const collections = { news, events, people, fellows };
