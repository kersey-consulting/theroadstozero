/**
 * Shared write logic for migrations that edit live content, so each script
 * can either publish its changes or leave them as drafts for the client to
 * review and publish in the Studio.
 *
 *   (default)   Patches the published document, and its draft if one exists.
 *               Live as soon as the script runs.
 *   --draft     Writes only to the draft (drafts.<id>), creating it from the
 *               published document when there isn't one yet. Nothing goes live
 *               until someone presses Publish in the Studio.
 *   --dry-run   Prints what would change; writes nothing. Combines with --draft.
 */
import { createClient } from '@sanity/client';

export const DRY_RUN = process.argv.includes('--dry-run');
export const DRAFT = process.argv.includes('--draft');

export const client = createClient({
  projectId: 'dm3m4n0d',
  dataset: 'production',
  apiVersion: '2026-03-31',
  token: process.env.SANITY_TOKEN,
  useCdn: false,
  perspective: 'raw', // see drafts as well as published documents
});

export const draftId = (id) => (id.startsWith('drafts.') ? id : `drafts.${id}`);

export function requireToken() {
  if (!process.env.SANITY_TOKEN) {
    if (!DRY_RUN) throw new Error('Set SANITY_TOKEN to an editor token.');
    console.log('No SANITY_TOKEN: dry run against published content only (drafts are invisible without a token).');
  }
  const mode = DRAFT ? 'saving changes as DRAFTS (publish them in the Studio)' : 'PUBLISHING changes';
  console.log(`${DRY_RUN ? '[dry run] ' : ''}${mode}\n`);
}

/** The published document and its draft, either of which may be missing. */
async function versions(id) {
  const docs = await client.fetch('*[_id in [$id, $draft]]', { id, draft: draftId(id) });
  return {
    published: docs.find((doc) => doc._id === id),
    draft: docs.find((doc) => doc._id === draftId(id)),
  };
}

/** A published document's content as a new draft: same fields, no system fields. */
function asDraft(doc) {
  const { _rev, _createdAt, _updatedAt, _system, ...content } = doc;
  return { ...content, _id: draftId(doc._id) };
}

/**
 * Apply a change to one document.
 *
 * `plan(doc)` looks at a version of the document and returns the change it
 * needs, `{ set?: {...}, unset?: [...], note: 'what changed' }`, or null when
 * that version is already done.
 */
export async function update(id, plan) {
  const { published, draft } = await versions(id);
  if (!published && !draft) {
    console.warn(`! ${id}: not found`);
    return;
  }

  if (DRAFT) {
    // The draft is what the Studio shows and what Publish will make live, so
    // plan against it; without one, start a draft from the published version.
    const base = draft ?? published;
    const change = plan(base);
    if (!change) {
      console.log(`· ${id}: already done${draft ? ' (in the draft)' : ''}`);
      return;
    }
    const target = draftId(id);
    await run(`${target}: ${change.note}${draft ? '' : ' (new draft)'}`, () => {
      const tx = client.transaction();
      if (!draft) tx.createIfNotExists(asDraft(published));
      return tx.patch(target, toPatch(change)).commit();
    });
    return;
  }

  for (const doc of [published, draft].filter(Boolean)) {
    const change = plan(doc);
    if (!change) {
      console.log(`· ${doc._id}: already done`);
      continue;
    }
    await run(`${doc._id}: ${change.note}`, () =>
      client.patch(doc._id, toPatch(change)).commit(),
    );
  }
}

/** Create a new document: published, or as a draft with --draft. */
export async function create(doc) {
  const target = DRAFT ? asDraft(doc) : doc;
  await run(`${target._id}: create${DRAFT ? ' as a draft' : ''}`, () =>
    client.createIfNotExists(target),
  );
}

function toPatch({ set, unset }) {
  const ops = {};
  if (set && Object.keys(set).length > 0) ops.set = set;
  if (unset && unset.length > 0) ops.unset = unset;
  return ops;
}

async function run(label, write) {
  if (DRY_RUN) {
    console.log(`[dry run] would write ${label}`);
    return;
  }
  await write();
  console.log(`✓ ${label}`);
}
