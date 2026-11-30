const fs = require('node:fs/promises');
const path = require('node:path');
const matter = require('gray-matter');

async function readEntries(siteDir) {
  const entries = [];
  for (const section of ['pages', 'archive']) {
    const directory = path.join(siteDir, 'content', section);
    const files = (await fs.readdir(directory)).filter(file => /\.mdx?$/.test(file)).sort();
    for (const file of files) {
      const {data, content} = matter(await fs.readFile(path.join(directory, file), 'utf8'));
      if (!data.slug || !data.title) throw new Error('Missing slug or title in ' + file);
      if (data.kind === 'index' || data.slug.startsWith('/category/') || /^\/2017\/(?:\d+\/)*$/.test(data.slug)) continue;
      const searchable = content.replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1').replace(/<[^>]+>/g, ' ').replace(/[#*_>|]/g, '').replace(/\s+/g, ' ').trim();
      entries.push({title: data.title, slug: data.slug, kind: data.kind, text: searchable});
    }
  }
  return entries.sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

module.exports = function archivePlugin({siteDir}) {
  return {
    name: 'istvan-sky-archive',
    getPathsToWatch() { return [path.join(siteDir, 'content/**/*.md{,x}')]; },
    loadContent() { return readEntries(siteDir); },
    async contentLoaded({content, actions}) {
      const entries = await actions.createData('archive.json', JSON.stringify(content));
      actions.addRoute({path: '/archive/', component: '@site/src/components/ArchiveIndex', exact: true, modules: {entries}});
    },
  };
};
