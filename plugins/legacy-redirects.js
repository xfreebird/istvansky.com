// Routes from the original public WordPress sitemap and media library.
const path = require('node:path').posix;
const pageIds = require('../content/legacy-ids.json');
const media = require('../content/legacy-media.json');
const blogRedirects = require('../content/blog-redirects.json');

const quotePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const categories = {1: 'uncategorized', 4: 'teaching', 8: 'interview'};
const dates = ['2017', '2017/08', '2017/09', '2017/08/13', '2017/08/28', '2017/09/17'];
const pathRule = (pattern, target) => `RewriteRule ^(?:index\\.php/)?${pattern}/?$ ${target} [R=301,L]`;
const queryRule = (pattern, target) => [
  `RewriteCond %{QUERY_STRING} (?:^|&)${pattern}(?:&|$)`,
  `RewriteRule ^(?:index\\.php/?)?$ ${target} [R=301,L,QSD]`,
].join('\n');

function blogRules() {
  const rules = [];
  // The dated WordPress posts also circulated as bare names and index.php permalinks.
  const prefix = '^((?:[a-z]{2}/)?)(?:index\\.php/)?';
  for (const [oldPath, destination] of Object.entries(blogRedirects)) {
    const slug = oldPath.slice(1, -1);
    const paths = /^2017\//.test(slug) ? [slug, path.basename(slug)] : [slug];
    for (const alias of paths) {
      const pattern = `${prefix}${quotePattern(alias)}(?:/index\\.html|/)?$`;
      if (oldPath.startsWith('/2017/')) {
        rules.push('RewriteCond %{QUERY_STRING} (?:^|&)feed=(?:rss|rss2|feed|rdf|atom)(?:&|$)',
          `RewriteRule ${pattern} /$1${slug}/feed/ [R=301,L,QSD]`);
      }
      rules.push(`RewriteRule ${pattern} /$1${destination.slice(1)} [R=301,L]`);
    }
  }
  for (const [id, oldPath] of Object.entries(pageIds)) {
    const destination = blogRedirects[oldPath];
    if (!destination) continue;
    const postQuery = `(?:^|&)(?:(?:p|page_id)=${id}|(?:pagename|name)=${quotePattern(path.basename(oldPath))})(?:&|$)`;
    const index = '^((?:[a-z]{2}/)?)(?:index\\.php/?)?$';
    rules.push(
      `RewriteCond %{QUERY_STRING} ${postQuery}`,
      'RewriteCond %{QUERY_STRING} (?:^|&)feed=(?:rss|rss2|feed|rdf|atom)(?:&|$)',
      `RewriteRule ${index} /$1${oldPath.slice(1)}feed/ [R=301,L,QSD]`,
      `RewriteCond %{QUERY_STRING} ${postQuery}`,
      `RewriteRule ${index} /$1${destination.slice(1)} [R=301,L,QSD]`,
    );
  }
  return rules.join('\n');
}

function legacyRedirects() {
  const rules = [
    pathRule('(?:sitemap-1|image-sitemap-1|video-sitemap-1|news-sitemap)\\.xml', '/sitemap.xml'),
    pathRule('category/concerts', '/tour-dates/'),
    pathRule('category/news', '/2017/'),
    pathRule('author/vortigon7', '/2017/'),
    pathRule('author/vortigon7/feed', '/feed/'),
    queryRule('author=1', '/2017/'),
    queryRule('cat=2', '/tour-dates/'),
    queryRule('cat=9', '/2017/'),
    'RewriteRule ^search/([^/]+)/?$ /archive/?q=$1 [R=302,L,B,BNP,NE]',
  ];
  for (const [id, slug] of Object.entries(categories)) {
    rules.push(queryRule(`cat=${id}`, `/category/${slug}/`));
  }
  for (const date of dates) {
    rules.push(queryRule(`m=${date.replaceAll('/', '')}`, `/${date}/`));
  }
  // Early WordPress links used /index.php/ before the permalink.
  const routes = [...Object.values(pageIds), ...dates.map(date => `/${date}/`),
    ...Object.values(categories).map(slug => `/category/${slug}/`)].filter(route => route !== '/');
  for (const route of routes) {
    if (blogRedirects[route]) continue;
    const slug = route.slice(1, -1);
    rules.push(`RewriteRule ^index\\.php/${quotePattern(slug)}/?$ ${route} [R=301,L]`);
    if (Object.values(pageIds).includes(route)) {
      const name = path.basename(route);
      rules.push(queryRule(`(?:pagename|name)=${quotePattern(name)}`, route));
    }
  }
  rules.push('RewriteCond %{QUERY_STRING} ^$', 'RewriteRule ^index\\.php/?$ / [R=301,L]');
  for (const item of media) {
    const dir = path.dirname(item.file);
    const target = encodeURI(item.target ? path.join(dir, item.target) : item.file);
    // Match URLs after Apache percent-decodes them. Some clients normalize accented filenames.
    const patterns = text => [...new Set([text, text.normalize('NFC')])].map(quotePattern).join('|');
    rules.push(pathRule(`(?:${patterns(item.permalink.slice(1, -1))})`, target));
    rules.push(queryRule(`(?:attachment_id|p|page_id)=${item.id}`, target));
    const extension = path.extname(item.file);
    const stem = item.file.slice(1, -extension.length).replace(/-scaled$/, '');
    const aliases = [];
    if (item.sizes.length) {
      aliases.push(`(?:${patterns(stem)})-(?:${item.sizes.join('|')})${quotePattern(extension)}`);
    }
    if (item.original) aliases.push(patterns(path.join(dir, item.original).slice(1)));
    if (item.target) aliases.push(patterns(item.file.slice(1)));
    if (aliases.length) rules.push(`RewriteRule ^(?:${aliases.join('|')})$ ${target} [R=301,L,NE]`);
  }
  // Unknown IDs should still produce a real 404 after WordPress is retired.
  rules.push('RewriteCond %{QUERY_STRING} (?:^|&)(?:p|page_id|attachment_id)=[0-9]+(?:&|$)',
    'RewriteRule ^(?:index\\.php/?)?$ - [R=404,L]');
  return rules.join('\n') + '\n';
}

module.exports = {legacyRedirects, blogRules};
