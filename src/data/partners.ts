// CLARIAH-NL partners. Logos live in /public/images/partners/.
// type "member": partner organisations of CLARIAH-NL.
// type "network": national and European infrastructures and networks CLARIAH works with.

export type Partner = {
  name: string;
  abbr?: string;
  url: string;
  logo?: string;
  type: 'member' | 'network';
};

export const partners: Partner[] = [
  { name: 'University of Groningen', abbr: 'RUG', url: 'https://www.rug.nl/', logo: 'logo_RUG_grey.png', type: 'member' },
  { name: 'Vrije Universiteit Amsterdam', abbr: 'VU', url: 'https://vu.nl/', logo: 'logo_VU_grey.png', type: 'member' },
  { name: 'University of Amsterdam', abbr: 'UvA', url: 'https://www.uva.nl/', logo: 'logo_UvA_grey.png', type: 'member' },
  { name: 'Utrecht University', abbr: 'UU', url: 'https://www.uu.nl/', logo: 'logo_UU_grey.png', type: 'member' },
  { name: 'Leiden University', abbr: 'UL', url: 'https://www.universiteitleiden.nl/', type: 'member' },
  { name: 'Radboud University', abbr: 'RU', url: 'https://www.ru.nl/', logo: 'logo_Radboud_grey.jpg', type: 'member' },
  { name: 'University of Twente', abbr: 'UT', url: 'https://www.utwente.nl/', logo: 'logo_UT_grey.png', type: 'member' },
  { name: 'Maastricht University', abbr: 'UM', url: 'https://www.maastrichtuniversity.nl/', type: 'member' },
  { name: 'KNAW Huygens Institute', abbr: 'HI', url: 'https://www.huygens.knaw.nl/', logo: 'logo_huygens_grey.png', type: 'member' },
  { name: 'KNAW Meertens Institute', abbr: 'MI', url: 'https://www.meertens.knaw.nl/', logo: 'logo_meertens_grey.png', type: 'member' },
  { name: 'KNAW International Institute of Social History', abbr: 'IISG', url: 'https://iisg.amsterdam/', logo: 'logo_IISG_grey.png', type: 'member' },
  { name: 'KNAW Humanities Cluster, Digital Infrastructure department', abbr: 'HuC-DI', url: 'https://di.huc.knaw.nl/', type: 'member' },
  { name: 'Data Archiving and Networked Services', abbr: 'DANS', url: 'https://dans.knaw.nl/', logo: 'logo_DANS_grey.png', type: 'member' },
  { name: 'SURF', url: 'https://www.surf.nl/', type: 'member' },
  { name: 'Netherlands eScience Center', url: 'https://www.esciencecenter.nl/', type: 'member' },
  { name: 'Max Planck Institute for Psycholinguistics', abbr: 'MPI', url: 'https://www.mpi.nl/', logo: 'logo_MaxPlanck_grey.png', type: 'member' },
  { name: 'Netherlands Institute for Sound & Vision', abbr: 'NISV', url: 'https://www.beeldengeluid.nl/', logo: 'logo_BeeldEnGeluid_grey.png', type: 'member' },
  { name: 'KB, National Library of the Netherlands', abbr: 'KB', url: 'https://www.kb.nl/', logo: 'logo_KB_grey.png', type: 'member' },
  { name: 'Dutch Language Institute', abbr: 'INT', url: 'https://ivdnt.org/', logo: 'logo_instituuut_nederlandsetaal_grey.png', type: 'member' },
  { name: 'Fryske Akademy', url: 'https://www.fryske-akademy.nl/', type: 'member' },
  { name: 'Nationaal Archief', abbr: 'NA', url: 'https://www.nationaalarchief.nl/', type: 'member' },

  { name: 'Dutch Digital Heritage Network', abbr: 'NDE', url: 'https://netwerkdigitaalerfgoed.nl/', type: 'network' },
  { name: 'European Holocaust Research Infrastructure', abbr: 'EHRI', url: 'https://www.ehri-project.eu/', type: 'network' },
  { name: 'EHRI-S', url: 'https://www.ehri-project.eu/', type: 'network' },
  { name: 'ODISSEI', url: 'https://odissei-data.nl/', type: 'network' },
  { name: 'DARIAH-EU', url: 'https://www.dariah.eu/', type: 'network' },
  { name: 'CLARIN ERIC', url: 'https://www.clarin.eu/', type: 'network' },
  { name: 'CLARIAH-VL', url: 'https://clariahvl.hypotheses.org/', type: 'network' },
  { name: 'RESILIENCE', url: 'https://www.resilience-ri.eu/', type: 'network' },
];
