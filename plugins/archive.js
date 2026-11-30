const fs = require('node:fs/promises');
const path = require('node:path');
const matter = require('gray-matter');
const legacyRedirects = require('./legacy-redirects');
const press = require('../content/press.json');
const archiveText = require('../content/locale/archive-ui.json');

async function loadPage(section, file, sourceDir, translatedDir) {
  if (translatedDir) {
    try {
      return await fs.readFile(path.join(translatedDir, section, file), 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT' || section === 'archive' || file.startsWith('press-')) throw error;
    }
  }
  return fs.readFile(path.join(sourceDir, section, file), 'utf8');
}

async function readEntries(sourceDir, translatedDir, locale) {
  const entries = [];
  for (const section of ['pages', 'archive']) {
    const files = await fs.readdir(path.join(sourceDir, section));
    for (const file of files.filter(name => /\.mdx?$/.test(name)).sort()) {
      const {data, content} = matter(await loadPage(section, file, sourceDir, translatedDir));
      if ((section === 'archive' || data.kind === 'press') && translatedDir && (data.lang !== locale || !content.trim())) {
        throw new Error(`Missing ${locale} translation in ${section}/${file}`);
      }
      if (!data.slug || !data.title) throw new Error('Missing slug or title in ' + file);
      if (data.kind === 'index' || data.slug.startsWith('/category/') || /^\/2017\/(?:\d+\/)*$/.test(data.slug)) continue;
      const text = [data.description, content].filter(Boolean).join(' ').replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
        .replace(/\s*\{#[^}]+\}/g, '').replace(/<[^>]+>/g, ' ').replace(/[#*_>|]/g, '').replace(/\s+/g, ' ').trim();
      entries.push({title: data.title, slug: data.slug, kind: data.kind, source: data.source, text});
    }
  }
  return entries.sort((a, b) => a.title.localeCompare(b.title, locale));
}

module.exports = function archivePlugin({siteDir, localizationDir, baseUrl, i18n}) {
  const sourceDir = path.join(siteDir, 'content');
  const localized = i18n.currentLocale !== i18n.defaultLocale;
  const translatedDir = localized ? path.join(localizationDir, 'docusaurus-plugin-content-pages-collection') : null;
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
      return [sourceDir, translatedDir].filter(Boolean).map(dir => path.join(dir, '**/*.md{,x}'));
    },
    loadContent() {
      return readEntries(sourceDir, translatedDir, i18n.currentLocale);
    },
    async contentLoaded({content, actions}) {
      const sources = press.map(({id, publisher, year}) => {
        const story = content.find(entry => entry.source === id);
        if (!story) throw new Error('Missing biographical article: ' + id);
        const publication = [publisher, year].filter(Boolean).join(' · ');
        return {...story, publication, text: publication + ' ' + story.text};
      });
      const otherEntries = content.filter(entry => entry.kind !== 'press');
      const articles = await actions.createData('articles.json', JSON.stringify([
        ...sources, ...content.filter(entry => entry.kind === 'article').map(({title, slug, kind}) => ({title, slug, kind})),
      ]));
      actions.addRoute({
        path: baseUrl + 'about/articles/',
        component: '@site/src/components/Articles',
        exact: true,
        modules: {entries: articles},
      });
      const entries = await actions.createData('archive.json', JSON.stringify([...otherEntries, ...sources]));
      actions.addRoute({
        path: baseUrl + 'archive/',
        component: '@site/src/components/ArchiveIndex',
        exact: true,
        modules: {entries},
      });
    },
    async postBuild({outDir}) {
      const destination = baseUrl + 'about/articles/';
      const previous = path.join(outDir, 'articles');
      await fs.mkdir(previous, {recursive: true});
      await fs.writeFile(path.join(previous, 'index.html'),
        `<!doctype html><html lang="${i18n.currentLocale}"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${destination}"><a href="${destination}">${archiveText[i18n.currentLocale].articleIndex}</a></html>`);

      if (localized && baseUrl !== '/') {
        // Each locale's error response must keep its language and the HTTP 404 status.
        await fs.writeFile(path.join(outDir, '.htaccess'),
          'DirectoryIndex index.html index.xml\nErrorDocument 404 ' + baseUrl + '404.html\n');
      } else {
        const original = await fs.readFile(path.join(siteDir, 'static/.htaccess'), 'utf8');
        const redirects = '<IfModule mod_rewrite.c>\n' + legacyRedirects() + '</IfModule>\n';
        await fs.writeFile(path.join(outDir, '.htaccess'), original + redirects);
      }
    },
  };
};
