/**
 * Links back to uxuiprinciples.com carry UTM parameters, so a visit that
 * starts from an answer of this server shows as `utm_source=mcp` on the site,
 * with the tool as `utm_campaign` (the checkout link of proHint does the same).
 * The parameters name the tool, never the user: nothing that identifies who
 * asked is added. Links to other sites, and links that already carry
 * utm_source, are returned unchanged.
 */

const SITE_HOSTS = new Set(['uxuiprinciples.com', 'www.uxuiprinciples.com']);

export function withUtm(url: string, tool: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (!SITE_HOSTS.has(parsed.hostname) || parsed.searchParams.has('utm_source')) return url;
  parsed.searchParams.set('utm_source', 'mcp');
  parsed.searchParams.set('utm_medium', 'tool');
  parsed.searchParams.set('utm_campaign', tool);
  return parsed.toString();
}

// A site link inside prose or markdown. Sentence punctuation after the link is
// left outside it, so "see https://uxuiprinciples.com/en/principles/x." keeps
// its full stop.
const SITE_LINK = /https?:\/\/(?:www\.)?uxuiprinciples\.com(?:\/[^\s)\]"'<>]*)?/g;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

export function tagSiteLinks(text: string, tool: string): string {
  return text.replace(SITE_LINK, (match) => {
    const trailing = match.match(TRAILING_PUNCTUATION)?.[0] ?? '';
    const link = trailing ? match.slice(0, -trailing.length) : match;
    return withUtm(link, tool) + trailing;
  });
}
