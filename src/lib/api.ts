// Shared builder for the /api/*.json exports, llms.txt and llms-full.txt.
import { data } from './data';
import {
  clariahLd, orgLd, personLd, projectLd, themeLd, facilityLd, labLd, eventLd, newsLd, storyLd, fundingLd, publicationLd, documentLd,
} from './jsonld';
import { publications } from './publications';
import { isUpcoming } from './base';

export const collections = [
  'organisations', 'people', 'projects', 'themes', 'facilities', 'labs', 'events', 'news', 'stories', 'funding', 'documents', 'publications',
] as const;

export async function build(collection: (typeof collections)[number]) {
  const d = await data();
  switch (collection) {
    case 'organisations': return [clariahLd(), ...d.organisations.map(orgLd)];
    case 'people': return Promise.all(d.people.map(personLd));
    case 'projects': return Promise.all(d.projects.map(projectLd));
    case 'themes': return d.themes.map(themeLd);
    case 'facilities': return d.facilities.map(facilityLd);
    case 'labs': return d.labs.map(labLd);
    case 'stories': return d.stories.map(storyLd);
    case 'events': return d.events.map(eventLd);
    case 'news': return d.news.map(newsLd);
    case 'funding':
      return d.funding.filter((c) => !c.data.deadline || isUpcoming(c.data.deadline)).map(fundingLd);
    case 'documents': return d.documents.map(documentLd);
    case 'publications': return (await publications()).items.map(publicationLd);
  }
}

