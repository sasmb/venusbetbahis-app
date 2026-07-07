// Editorial author profiles, used to enrich Article structured data for E-E-A-T.
//
// `jobTitle`  : surfaced as schema.org Person.jobTitle.
// `sameAs`    : the author's REAL external profile URLs (LinkedIn, etc.). Leave
//               empty until you have a verified URL. Never invent one: this is a
//               YMYL (betting) site and fabricated author identities violate
//               Google's structured-data and E-E-A-T guidelines.
// `factChecker`: the persona who reviews this author's posts. It powers the
//               schema.org `reviewedBy` Person on ArticleJsonLd. The value must
//               match the other author's key exactly.
//
// Keys MUST match the WordPress user display name exactly, otherwise the lookup
// (keyed on the post's author name at render time) silently resolves to nothing
// and the extra markup is simply omitted.
export const AUTHOR_PROFILES = {
  'Samuel Ogbonna': {
    jobTitle: 'Sports Betting Writer',
    sameAs: [], // e.g. ['https://www.linkedin.com/in/samuel-ogbonna']
    factChecker: 'Humble Jason',
  },
  'Humble Jason': {
    jobTitle: 'Sports Writer',
    sameAs: [], // e.g. ['https://www.linkedin.com/in/humble-jason']
    factChecker: 'Samuel Ogbonna',
  },
};

/**
 * getAuthorProfile
 * Returns the editorial profile for a given author display name, or undefined.
 */
export function getAuthorProfile(name) {
  if (!name) return undefined;
  return AUTHOR_PROFILES[name];
}

/**
 * resolveReviewer
 * Given an author display name, returns the fact-checker's name + profile so the
 * caller can build a `reviewedBy` Person. Returns undefined when no mapping (or
 * no matching profile) exists, so the markup is omitted rather than half-formed.
 */
export function resolveReviewer(authorName) {
  const profile = getAuthorProfile(authorName);
  if (!profile?.factChecker) return undefined;

  const reviewerProfile = getAuthorProfile(profile.factChecker) || {};

  return {
    name: profile.factChecker,
    ...reviewerProfile,
  };
}
