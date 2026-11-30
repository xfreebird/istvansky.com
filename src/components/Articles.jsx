import React from 'react';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import archiveText from '@site/content/locale/archive-ui.json';
import ArchiveEntries from './ArchiveEntries';

export default function Articles({entries}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const biography = useThemeConfig().navbar.items.find(item => item.to === '/about/');
  const copy = archiveText[currentLocale];
  return <Layout title={copy.articleIndex} description={copy.press}>
    <main className="collection-page">
      <p><Link to="/about/">{biography.label}</Link></p>
      <h1>{copy.articleIndex}</h1>
      <section className="archive-group"><h2>{copy.press}</h2>
        <p>{copy.summariesIntro}</p>
        <ArchiveEntries entries={entries.filter(entry => entry.kind === 'press')} />
      </section>
      <section className="archive-group"><h2>{copy.articles}</h2>
        <ArchiveEntries entries={entries.filter(entry => entry.kind === 'article')} />
      </section>
    </main>
  </Layout>;
}
