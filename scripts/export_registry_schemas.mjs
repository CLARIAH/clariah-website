// Export the JSON Schemas of the registry collections to ./registry/schemas/.
//
// For now the field definitions have a single source: the Zod schemas in src/content.config.ts. Astro turns
// them into JSON Schema (.astro/collections/*.schema.json, written by `astro sync`/`astro build`); this script
// cleans those up for the registry, which validates its data with them independently of the website:
// - a cross-reference (Zod `ref('x')`) becomes {"type": "string", "x-references": "x"}, checked by
//   registry/scripts/validate.py against the ids in data/x/ (an id, or a file path as Pages CMS stores it);
// - dates accept YAML dates or ISO strings.
//
// Usage: npm run registry:schemas   (runs astro sync first)
import { readFileSync, writeFileSync } from 'node:fs';

const COLLECTIONS = ['organisations', 'people', 'projects', 'themes', 'facilities', 'labs'];
const config = readFileSync('src/content.config.ts', 'utf8');

// field -> referenced collection, per collection, read from the Zod source
function references(name) {
  const block = config.split(`const ${name} = defineCollection(`)[1].split('defineCollection(')[0];
  return Object.fromEntries([...block.matchAll(/(\w+): (?:z\.array\()?(?:ref|reference)\('(\w+)'\)/g)].map((m) => [m[1], m[2]]));
}

const isReference = (s) => s.anyOf?.some((x) => x.properties?.collection);
const isDate = (s) => s.anyOf?.some((x) => x.format === 'unix-time');

for (const name of COLLECTIONS) {
  const generated = JSON.parse(readFileSync(`.astro/collections/${name}.schema.json`, 'utf8'));
  const def = generated.definitions[name];
  const refs = references(name);
  const props = {};
  for (const [field, s] of Object.entries(def.properties)) {
    if (field === '$schema') continue;
    if (isReference(s)) props[field] = { type: 'string', 'x-references': refs[field] };
    else if (s.type === 'array' && isReference(s.items)) props[field] = { type: 'array', items: { type: 'string', 'x-references': refs[field] }, default: s.default };
    else if (isDate(s)) props[field] = { type: 'string', format: 'date' };
    else props[field] = s;
  }
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: `https://w3id.org/clariah/registry/schema/${name}.schema.json`,
    title: `CLARIAH registry: ${name}`,
    description: `Front matter of data/${name}/*. Generated from clariah-website/src/content.config.ts; do not edit by hand.`,
    type: 'object',
    properties: props,
    required: def.required ?? [],
    additionalProperties: false,
  };
  writeFileSync(`registry/schemas/${name}.schema.json`, JSON.stringify(schema, null, 2) + '\n');
  console.log(`registry/schemas/${name}.schema.json (${Object.keys(props).length} fields, ${Object.keys(refs).length} references)`);
}
