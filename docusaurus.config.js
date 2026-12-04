const platforms = require('./content/platforms.json');

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'Istvan Sky',
  tagline: 'Music, photos and writings from the life of Jeszenszky István.',
  url: 'https://www.istvansky.com',
  baseUrl: '/',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hu', 'it', 'es', 'de', 'fr', 'ro', 'cs', 'ru', 'sk', 'fa', 'ar', 'vi', 'hi'],
    localeConfigs: {
      en: {label: 'English'},
      hu: {label: 'Magyar'},
      it: {label: 'Italiano'},
      es: {label: 'Español'},
      de: {label: 'Deutsch'},
      fr: {label: 'Français'},
      ro: {label: 'Română'},
      vi: {label: 'Tiếng Việt'},
      hi: {label: 'हिन्दी'},
      cs: {label: 'Čeština'},
      ru: {label: 'Русский'},
      sk: {label: 'Slovenčina'},
      fa: {label: 'فارسی', direction: 'rtl'},
      ar: {label: 'العربية', direction: 'rtl'},
    },
  },
  favicon: 'images/flower-of-life.png',
  clientModules: [require.resolve('./src/legacy-links')],
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: {format: 'detect', hooks: {onBrokenMarkdownLinks: 'throw'}},
  presets: [
    ['classic', {
      docs: false,
      blog: {
        blogDescription: 'Interviews, memories and stories from István’s life in music.',
        blogListComponent: '@site/src/components/BlogIndex',
        blogPostComponent: '@site/src/components/ArchivePage',
        postsPerPage: 'ALL',
        archiveBasePath: null,
      },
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
        {label: 'Blog', to: '/blog/'},
        {label: 'Photos', to: '/photos/'},
        {label: 'Archive', to: '/archive/'},
      ],
    },
    footer: {
      links: ['bandcamp', 'youtube', 'instagram', 'facebook'].map(key => ({
        label: platforms[key].name, href: platforms[key].url,
      })),
    },
  },
};
