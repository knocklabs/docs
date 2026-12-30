// These sources redirect, but their .md URLs serve a page of their own: every
// endpoint in one file.
const PAGES_WITH_MARKDOWN = new Set(["/api-reference", "/mapi-reference"]);

/**
 * Every docs page is also available at its .md URL, but a redirect only matches
 * the exact path. Returns the same redirects for .md URLs.
 *
 * Put these before the originals. Otherwise "/guides/:guide" matches
 * "/guides/name.md" first.
 */
function markdownRedirects(redirects) {
  return redirects
    .filter(
      ({ source, destination }) =>
        destination.startsWith("/") &&
        !source.endsWith(".md") &&
        !PAGES_WITH_MARKDOWN.has(source),
    )
    .map(({ source, destination, ...rest }) => {
      const [path, hash] = destination.split("#");
      return {
        ...rest,
        source: `${source}.md`,
        destination: `${path}.md${hash ? `#${hash}` : ""}`,
      };
    });
}

module.exports = { markdownRedirects };
