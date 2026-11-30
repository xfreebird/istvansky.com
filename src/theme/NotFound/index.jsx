import React from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import archiveText from '@site/content/locale/archive-ui.json';

export default function NotFound() {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  return (
    <Layout title={copy.notFound} description={copy.notFoundMessage}>
      <main className="collection-page">
        <h1>{copy.notFound}</h1>
        <p>{copy.notFoundMessage}</p>
        <p><Link to="/archive/">{copy.browse}</Link> · <Link to="/">{copy.home}</Link></p>
      </main>
    </Layout>
  );
}
