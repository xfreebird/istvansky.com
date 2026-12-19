const fs = require('node:fs/promises');
const path = require('node:path');
const matter = require('gray-matter');
const {legacyRedirects, blogRules} = require('./legacy-redirects');
const press = require('../content/press.json');
const archiveText = require('../content/locale/archive-ui.json');
const blogRedirects = require('../content/blog-redirects.json');

function plainText(markdown) {
  return markdown.replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1').replace(/\s*\{#[^}]+\}/g, '')
    .replace(/<[^>]+>/g, ' ').replace(/[#*_>|]/g, '').replace(/\s+/g, ' ').trim();
}

async function readEntries(sections, locale) {
  const entries = [];
  for (const {section, directory, translation} of sections) {
    const files = await fs.readdir(directory);
    for (const file of files.filter(name => /\.mdx?$/.test(name)).sort()) {
      let source;
      try {
        source = await fs.readFile(path.join(translation || directory, file), 'utf8');
      } catch (error) {
        if (!translation || section !== 'pages' || error.code !== 'ENOENT') throw error;
        source = await fs.readFile(path.join(directory, file), 'utf8');
      }
      const {data, content} = matter(source);
      if (translation && section !== 'pages' && (data.lang !== locale || !content.trim())) {
        throw new Error(`Missing ${locale} translation in ${section}/${file}`);
      }
      if (!data.slug || !data.title) throw new Error('Missing slug or title in ' + file);
      if (data.kind === 'index' || data.slug.startsWith('/category/') || /^\/2017\/(?:\d+\/)*$/.test(data.slug)) continue;
      const text = plainText([data.description, content].filter(Boolean).join(' '));
      const slug = section === 'blog' ? '/blog' + data.slug : data.slug;
      const entry = {title: data.title, slug, kind: data.kind, source: data.source, text};
      if (data.collection === 'memories') {
        if (!data.source) throw new Error('Missing source for the memory in ' + file);
        // The opening paragraph, up to the truncate marker, introduces the memory wherever it is listed.
        entry.excerpt = plainText(content.split('<!-- truncate -->')[0]);
      }
      entries.push(entry);
    }
  }
  return entries.sort((a, b) => a.title.localeCompare(b.title, locale));
}

module.exports = function archivePlugin({siteDir, localizationDir, baseUrl, i18n}) {
  const sourceDir = path.join(siteDir, 'content');
  const localized = i18n.currentLocale !== i18n.defaultLocale;
  const translatedDir = localized ? path.join(localizationDir, 'docusaurus-plugin-content-pages-collection') : null;
  const sections = ['pages', 'archive'].map(section => ({
    section, directory: path.join(sourceDir, section), translation: translatedDir && path.join(translatedDir, section),
  }));
  sections.push({
    section: 'blog', directory: path.join(siteDir, 'blog'),
    translation: localized && path.join(localizationDir, 'docusaurus-plugin-content-blog'),
  });
  return {
    name: 'istvan-sky-archive',
    injectHtmlTags() {
      const {articleFeed, commentFeed} = archiveText[i18n.currentLocale];
      return {headTags: [
        {tagName: 'link', attributes: {rel: 'alternate', type: 'application/rss+xml', title: articleFeed, href: '/feed/'}},
        {tagName: 'link', attributes: {rel: 'alternate', type: 'application/rss+xml', title: commentFeed, href: '/comments/feed/'}},
      ]};
    },
    getPathsToWatch() {
      return sections.flatMap(({directory, translation}) => [directory, translation].filter(Boolean).map(dir => path.join(dir, '*.md{,x}')));
    },
    loadContent() {
      return readEntries(sections, i18n.currentLocale);
    },
    async contentLoaded({content, actions}) {
      const memories = [];
      const sources = press.map(({id, publisher, year, published}) => {
        const {excerpt, ...story} = content.find(entry => entry.source === id) || {};
        if (!story.slug) throw new Error('Missing biographical article: ' + id);
        const publication = [publisher, year].filter(Boolean).join(' · ');
        if (excerpt) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(published)) throw new Error('Missing publication date for the memory: ' + id);
          memories.push({title: story.title, slug: story.slug, publisher, published, excerpt});
        }
        return {...story, publication, text: publication + ' ' + story.text};
      });
      // The biography, the blog and each memory's own page list the memories, latest publication first.
      memories.sort((a, b) => b.published.localeCompare(a.published));
      actions.setGlobalData({memories});
      const otherEntries = content.filter(entry => entry.kind !== 'press');
      const entries = await actions.createData('archive.json', JSON.stringify([...otherEntries, ...sources]));
      actions.addRoute({
        path: baseUrl + 'archive/',
        component: '@site/src/components/ArchiveIndex',
        exact: true,
        modules: {entries},
      });
    },
    async postBuild({outDir}) {
      for (const [oldPath, newPath] of Object.entries(blogRedirects)) {
        const destination = baseUrl + newPath.slice(1);
        const previous = path.join(outDir, oldPath);
        await fs.mkdir(previous, {recursive: true});
        await fs.writeFile(path.join(previous, 'index.html'),
          `<!doctype html><html lang="${i18n.currentLocale}"><meta charset="utf-8"><meta name="robots" content="noindex"><script>location.replace("${destination}"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${destination}"><a href="${destination}">${archiveText[i18n.currentLocale].articleIndex}</a></html>`);
      }

      if (localized && baseUrl !== '/') {
        // Each locale's error response must keep its language and the HTTP 404 status.
        await fs.writeFile(path.join(outDir, '.htaccess'),
          'DirectoryIndex index.html index.xml\nErrorDocument 404 ' + baseUrl + '404.html\n');
      } else {
        const original = await fs.readFile(path.join(siteDir, 'static/.htaccess'), 'utf8');
        const redirects = '<IfModule mod_rewrite.c>\n' + legacyRedirects() + '</IfModule>\n';
        await fs.writeFile(path.join(outDir, '.htaccess'), original.replace('# Published blog redirects', () => blogRules()) + redirects);
      }
    },
  };
};
