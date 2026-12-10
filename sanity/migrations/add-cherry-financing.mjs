/**
 * Add Cherry patient financing to the site (Dec 2026).
 *
 *   - Creates the /payment-plans page: Cherry's widget (financingWidgetSection)
 *     followed by a booking CTA.
 *   - Adds a "Treat now, pay later" CTA to the home page, after the
 *     "Why The Road to Zero?" cards, linking to /payment-plans and to the
 *     practice's Cherry application.
 *   - Adds "Payment Plans" to the top of the Pricing menu.
 *
 * Run AFTER the build with FinancingWidgetSection is deployed, and after the
 * Studio schema is deployed (cd sanity && npx sanity deploy). Before that the
 * new page would render without its widget.
 *
 * Safe to run repeatedly: each step checks whether it is already done.
 *
 *   SANITY_TOKEN=<editor-token> node sanity/migrations/add-cherry-financing.mjs
 *
 *   --draft     save the changes as drafts for review in the Studio instead of
 *               publishing them (see lib/write-mode.mjs). The new page is then
 *               a draft too: publish it before the home page and menu, or
 *               their links point at a page that isn't live yet.
 *   --dry-run   print the changes without writing them
 */
import { client, create, update, requireToken } from './lib/write-mode.mjs';

const CHERRY_APPLY_URL = 'https://pay.withcherry.com/the-road-to-zero-aesthetics-wellness';
const PAGE_PATH = '/payment-plans';

const block = (_key, text) => ({
  _type: 'block',
  _key,
  style: 'normal',
  markDefs: [],
  children: [{ _type: 'span', _key: `${_key}-s`, marks: [], text }],
});

const paymentPlansPage = {
  _id: 'page-payment-plans',
  _type: 'page',
  title: 'Payment Plans',
  slug: { _type: 'slug', current: 'payment-plans' },
  seo: {
    title: 'Payment Plans & Financing | The Road to Zero',
    description:
      'Treat now, pay later. Split the cost of aesthetic and wellness treatments into payments with Cherry. See if you qualify in about a minute, with no hard credit check.',
  },
  sections: [
    {
      _type: 'financingWidgetSection',
      _key: 'cherry-widget',
      defaultPurchaseAmount: 750,
    },
    {
      _type: 'ctaSection',
      _key: 'book',
      title: 'Ready to Book?',
      content: [
        block(
          'book-text',
          'Call or text us to choose your treatment. We are happy to help you pick a payment plan that fits.',
        ),
      ],
      actions: [{ _key: 'book', label: 'Call or Text to Book', href: '/appointments' }],
    },
  ],
};

const homeCta = {
  _type: 'ctaSection',
  _key: 'financing',
  title: 'Treat Now, Pay Later',
  content: [
    block(
      'financing-text',
      'Spread the cost of your treatments into easy payments with Cherry. Checking whether you qualify takes about a minute, with no hard credit check.',
    ),
  ],
  actions: [
    { _key: 'plans', label: 'See Payment Plans', href: PAGE_PATH },
    { _key: 'apply', label: 'Check If You Qualify', href: CHERRY_APPLY_URL },
  ],
};
const HOME_CTA_AFTER = 'why-us';

const navItem = { _key: 'payment-plans', label: 'Payment Plans', href: PAGE_PATH };
const PRICING_LABEL = /^pricing$/i;

async function createPage() {
  const existing = await client.fetch(
    '*[_type == "page" && slug.current == "payment-plans"]{ _id }',
  );
  if (existing.length > 0) {
    console.log(`· /payment-plans already exists (${existing.map((d) => d._id).join(', ')})`);
    return;
  }
  await create(paymentPlansPage);
}

function planHomeCta(doc) {
  const sections = doc.sections ?? [];
  if (sections.some((s) => s?._key === homeCta._key)) return null;
  const after = sections.findIndex((s) => s?._key === HOME_CTA_AFTER);
  // Fall back to just after the hero if the cards section has been removed.
  const index = after >= 0 ? after + 1 : Math.min(1, sections.length);
  return {
    set: { sections: [...sections.slice(0, index), homeCta, ...sections.slice(index)] },
    note: `add the financing CTA at position ${index + 1}`,
  };
}

function planNavItem(doc) {
  const items = doc.items ?? [];
  if (JSON.stringify(items).includes(`"href":"${PAGE_PATH}"`)) return null;
  const pricing = items.findIndex((item) => PRICING_LABEL.test(item?.label?.trim() ?? ''));
  if (pricing < 0) {
    // No Pricing menu: add it top-level instead.
    return { set: { items: [...items, navItem] }, note: 'add Payment Plans to the top-level menu' };
  }
  return {
    set: {
      items: items.map((item, i) =>
        i === pricing ? { ...item, children: [navItem, ...(item.children ?? [])] } : item,
      ),
    },
    note: 'add Payment Plans to the Pricing menu',
  };
}

async function main() {
  requireToken();
  await createPage();
  await update('page-home', planHomeCta);
  await update('mainNavigation', planNavItem);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
