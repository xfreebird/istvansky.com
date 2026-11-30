import siteConfig from '@generated/docusaurus.config';
import legacyIds from '../content/legacy-ids.json';

// Old WordPress bookmarks also reach static hosts which cannot inspect query parameters.
export function onRouteDidUpdate() {
  const {pathname, search, hash} = window.location;
  const base = siteConfig.baseUrl;
  if (pathname !== base && pathname !== base + 'index.php') return;
  const params = new URLSearchParams(search);
  const id = params.get('p') || params.get('page_id');
  const route = id && Object.hasOwn(legacyIds, id) ? legacyIds[id] : null;
  if (route) window.location.replace(base + route.slice(1) + hash);
  else if (params.has('s')) window.location.replace(base + 'archive/?q=' + encodeURIComponent(params.get('s')));
}
