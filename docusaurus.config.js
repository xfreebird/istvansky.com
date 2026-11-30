/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'Istvan Sky',
  tagline: 'Music, photographs and writings from the life of Jeszenszky István.',
  url: 'https://www.istvansky.com',
  baseUrl: '/',
  favicon: 'images/flower-of-life.png',
  clientModules: [require.resolve('./src/legacy-links')],
  headTags: [
    {
      tagName: 'link',
      attributes: {rel: 'alternate', type: 'application/rss+xml', title: 'Istvan Sky articles', href: '/feed/'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'alternate', type: 'application/rss+xml', title: 'Istvan Sky comments', href: '/comments/feed/'},
    },
  ],
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: {format: 'detect', hooks: {onBrokenMarkdownLinks: 'throw'}},
  presets: [
    ['classic', {
      docs: false,
      blog: false,
      theme: {customCss: require.resolve('./src/css/archive.css')},
      sitemap: {changefreq: null, priority: null},
    }],
  ],
  plugins: [
    ['@docusaurus/plugin-content-pages', {
      id: 'collection',
      path: 'content',
      mdxPageComponent: '@site/src/components/ArchivePage',
      include: ['**/*.{md,mdx}'],
    }],
    require.resolve('./plugins/archive'),
  ],
  themeConfig: {
    image: 'wp-content/uploads/2019/07/IMG_2357.jpg',
    colorMode: {defaultMode: 'light', disableSwitch: true},
    navbar: {
      title: 'Istvan Sky Music',
      items: [
        {label: 'Music', to: '/music/'},
        {label: 'His life', to: '/about/'},
        {label: 'Photographs', to: '/photos/'},
        {label: 'Archive', to: '/archive/'},
      ],
    },
    footer: {
      links: [
        {label: 'Bandcamp', href: 'https://istvansky.bandcamp.com/'},
        {label: 'YouTube', href: 'https://www.youtube.com/channel/UColJKcjFMJPzAS9R9rcZWkA'},
        {label: 'Instagram', href: 'https://www.instagram.com/istvansky1/'},
        {label: 'Facebook', href: 'https://www.facebook.com/istvan.sky.3'},
      ],
    },
  },
};
