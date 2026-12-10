/**
 * Take the studio's street address off the site (Dec 2026).
 *
 * The business moved from the Skyline Dr studio into the owner's home office.
 * Clients are still seen there by appointment, but the address is no longer
 * published: the city (South Ogden) and the "studio, by appointment" wording
 * stay, and clients get the address when they book.
 *
 * What it changes:
 *   - siteSettings: removes address.streetAddress, address.postalCode, geo and
 *     mapUrl, so the LocalBusiness structured data carries city/state only.
 *   - /locations hero: removes the street address, the parking directions, the
 *     Street View photo of the old building and the Google Maps "Navigate"
 *     button; adds a line explaining the address comes with the booking, and a
 *     booking button in place of "Navigate".
 *
 * Safe to run repeatedly. Ends by listing any document that still mentions the
 * old address.
 *
 *   SANITY_TOKEN=<editor-token> node sanity/migrations/hide-studio-address.mjs
 *
 *   --draft     save the changes as drafts for review in the Studio instead of
 *               publishing them (see lib/write-mode.mjs)
 *   --dry-run   print the changes without writing them
 */
import { client, DRAFT, update, requireToken } from './lib/write-mode.mjs';

const OLD_ADDRESS = /skyline|suite 104|studio #4|84403|wasatch dr|oibvNrXQZSPwkgAc7/i;
const MAP_LINK = /maps\.app\.goo\.gl|google\.[a-z.]+\/maps|goo\.gl\/maps/i;

const blockText = (block) =>
  (block?.children ?? []).map((child) => child?.text ?? '').join('').trim();

const ADDRESS_NOTE = {
  _type: 'block',
  _key: 'private-address-note',
  style: 'normal',
  markDefs: [],
  children: [
    {
      _type: 'span',
      _key: 'private-address-note-s',
      marks: [],
      text: 'Our private studio is in South Ogden, UT. Call or text us to book, and we will share the address with your appointment confirmation.',
    },
  ],
};

const BOOK_ACTION = { _key: 'book', label: 'Call or Text to Book', href: '/appointments' };

function planSiteSettings(doc) {
  const unset = ['address.streetAddress', 'address.postalCode', 'geo', 'mapUrl'].filter(
    (path) => path.split('.').reduce((obj, part) => obj?.[part], doc) !== undefined,
  );
  return unset.length > 0 ? { unset, note: `remove ${unset.join(', ')}` } : null;
}

function planLocationsPage(doc) {
  let changed = false;

  const sections = (doc.sections ?? []).map((section) => {
    if (section?._type !== 'heroSection') return section;

    const content = section.content ?? [];
    const mentionsAddress = content.some((block) => OLD_ADDRESS.test(blockText(block)));
    const actions = section.actions ?? [];
    const hasMapLink = actions.some((action) => MAP_LINK.test(action?.href ?? ''));
    if (!mentionsAddress && !hasMapLink && !section.image) return section;

    changed = true;
    const next = { ...section };

    // Drop the address and parking lines, and the empty spacer paragraphs
    // that separated them, then say how clients get the address.
    const kept = content.filter((block) => {
      if (block?._type !== 'block') return true;
      const text = blockText(block);
      return text !== '' && !OLD_ADDRESS.test(text);
    });
    if (!kept.some((block) => block?._key === ADDRESS_NOTE._key)) kept.push(ADDRESS_NOTE);
    next.content = kept;

    const keptActions = actions.filter((action) => !MAP_LINK.test(action?.href ?? ''));
    if (!keptActions.some((action) => action?.href?.startsWith('/appointments'))) keptActions.push(BOOK_ACTION);
    next.actions = keptActions;

    // The hero photo is a Street View shot of the old building.
    delete next.image;
    delete next.imageUrl;
    delete next.imagePosition;
    delete next.imageShadow;
    delete next.imageMaxWidth;

    return next;
  });

  return changed
    ? { set: { sections }, note: 'remove the address, map link and photo from the hero' }
    : null;
}

/** Anything left that still mentions the old address, for a human to look at. */
async function scan() {
  const docs = (await client.fetch('*[!(_id in path("_.**"))]')).filter(
    (doc) => !doc._type?.startsWith('sanity.'),
  );
  const hits = docs.filter((doc) => {
    const json = JSON.stringify(doc);
    return OLD_ADDRESS.test(json) || MAP_LINK.test(json);
  });
  if (hits.length === 0) {
    console.log('\nNo document mentions the old address or map link.');
    return;
  }
  console.log('\nStill mentioning the old address or a map link:');
  for (const doc of hits) console.log(`  - ${doc._type} ${doc._id}`);
  if (DRAFT) {
    console.log('With --draft the published versions keep the address until the drafts are published.');
  }
}

async function main() {
  requireToken();

  await update('siteSettings', planSiteSettings);

  const locations = await client.fetch(
    '*[_type == "page" && slug.current == "locations" && !(_id in path("drafts.**"))][0]._id',
  );
  if (locations) await update(locations, planLocationsPage);
  else console.warn('! No /locations page found');

  await scan(); // read-only, so it runs on a dry run too
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
