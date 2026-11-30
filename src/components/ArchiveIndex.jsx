import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import archiveText from '@site/content/locale/archive-ui.json';

const groups = [['article', 'articles'], ['event', 'events'], ['page', 'pages']];

function normalize(text, locale) {
  return text.toLocaleLowerCase(locale).normalize('NFD').replace(/\p{M}/gu, '');
}

export default function ArchiveIndex({entries}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  const action = useBaseUrl('/archive/');
  const [query, setQuery] = useState('');
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get('q') || '');
  }, []);
  const terms = normalize(query.trim(), currentLocale).split(/\s+/).filter(Boolean);
  const matches = entries.filter(entry => {
    const text = normalize(entry.title + ' ' + entry.text, currentLocale);
    return terms.every(term => text.includes(term));
  });
  const count = matches.length;
  const summary = count === 0 ? copy.noResults : count === 1 ? copy.oneResult : copy.manyResults.replace('{count}', count);
  return (
    <Layout title={copy.title} description={copy.description}>
      <main className="collection-page">
        <h1>{copy.title}</h1>
        <p>{copy.introduction}</p>
        <form role="search" action={action} className="archive-search">
          <label htmlFor="archive-query">{copy.search}</label>
          <input id="archive-query" type="search" name="q" value={query} placeholder={copy.placeholder}
            onChange={event => setQuery(event.target.value)} />
          <button type="submit">{copy.submit}</button>
        </form>
        <p aria-live="polite">{terms.length > 0 && summary}</p>
        {groups.map(([kind, group]) => {
          const list = matches.filter(entry => entry.kind === kind);
          if (!list.length) return null;
          return <section className="archive-group" key={kind}><h2>{copy[group]}</h2><ul>
            {list.map(entry => <li key={entry.slug}><Link to={entry.slug}>{entry.title}</Link></li>)}
          </ul></section>;
        })}
      </main>
    </Layout>
  );
}
