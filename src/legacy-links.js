import legacyIds from '../content/legacy-ids.json';

// Old WordPress bookmarks also reach static hosts which cannot inspect query parameters.
export function onRouteDidUpdate() {
  const {pathname, search, hash} = window.location;
  if (pathname !== '/' && pathname !== '/index.php') return;
  const params = new URLSearchParams(search);
  const id = params.get('p') || params.get('page_id');
  const route = id && Object.hasOwn(legacyIds, id) ? legacyIds[id] : null;
  if (route) window.location.replace(route + hash);
  else if (params.has('s')) window.location.replace('/archive/?q=' + encodeURIComponent(params.get('s')));
}
