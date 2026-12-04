import siteConfig from '@generated/docusaurus.config';
import blogRedirects from '../content/blog-redirects.json';
import legacyIds from '../content/legacy-ids.json';

const datedPosts = Object.keys(blogRedirects).filter(path => path.startsWith('/2017/'));
const barePosts = new Map(datedPosts.map(path => [path.split('/').at(-2), path]));

// Apache handles these bookmarks in production. Preview and static hosts can also resolve them.
export function onRouteDidUpdate() {
  const {pathname, search, hash} = window.location;
  const base = siteConfig.baseUrl;
  if (!pathname.startsWith(base)) return;
  const path = pathname.slice(base.length).replace(/^index\.php(?:\/|$)/, '').replace(/(?:\/index\.html|\/)$/, '');
  const params = new URLSearchParams(search);
  const id = params.get('p') || params.get('page_id');
  const name = params.get('name') || params.get('pagename');
  let oldPath;
  if (path) {
    oldPath = barePosts.get(path) ?? '/' + path + '/';
    if (!Object.hasOwn(blogRedirects, oldPath)) return;
  } else if (Object.hasOwn(legacyIds, id)) {
    oldPath = legacyIds[id];
  } else if (barePosts.has(name)) {
    oldPath = barePosts.get(name);
  } else {
    if (params.has('s')) window.location.replace(base + 'archive/?q=' + encodeURIComponent(params.get('s')));
    return;
  }
  const isFeed = datedPosts.includes(oldPath) && /^(rss|rss2|feed|rdf|atom)$/.test(params.get('feed'));
  const target = isFeed ? oldPath + 'feed/' : blogRedirects[oldPath] ?? oldPath;
  window.location.replace(base + target.slice(1) + (path && !isFeed ? search : '') + hash);
}
