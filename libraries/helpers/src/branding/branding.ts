// Product identity of the Stronger Communities fork, kept in one place.
// Read by the frontend (page titles, logo, theme default, the "Built on Postiz"
// credit in components/layout/built.on.postiz.tsx), by the translation setup
// (libraries/react-shared-libraries/src/translation/i18next.ts) and by backend
// emails. Change the product name or source link here only.

export const brand = {
  // Shown wherever the upstream app said "Postiz".
  name: 'Stronger Communities Studio',
  // Source of this deployment, linked from every page (AGPL-3.0 section 13).
  sourceUrl: 'https://github.com/emris-git/postiz-strongercommunities',
  // The open-source project this app is built on, credited next to the source link.
  upstreamName: 'Postiz',
  upstreamUrl: 'https://github.com/gitroomhq/postiz-app',
  // Theme used until a person picks one with the sun/moon toggle (cookie "mode").
  defaultMode: 'light' as 'light' | 'dark',
};

// Replaces the upstream product name in a user-visible text with ours.
// Only whole words with a capital P, so URLs and ids (postiz.com, postiz-app)
// keep working.
export const replaceUpstreamName = (text: string) =>
  typeof text === 'string' ? text.replace(/\bPostiz\b/g, brand.name) : text;
