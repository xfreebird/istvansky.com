import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

const groups = [
  ['article', 'Writings and interviews'],
  ['event', 'Past concerts and retreats'],
  ['page', 'Around the archive'],
];

function normalize(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

export default function ArchiveIndex({entries}) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get('q') || '');
  }, []);
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = entries.filter(entry => {
    const text = normalize(entry.title + ' ' + entry.text);
    return terms.every(term => text.includes(term));
  });
  return (
    <Layout title="Archive" description="Search the writings, concerts, photographs and retreats from Istvan Sky’s website.">
      <main className="collection-page">
        <h1>Archive</h1>
        <p>Browse Istvan’s writings, workshops and performances, or search for a place, a collaborator or a song.</p>
        <form role="search" action="/archive/" className="archive-search">
          <label htmlFor="archive-query">Search the archive</label>
          <input id="archive-query" type="search" name="q" value={query} placeholder="Title, place or phrase" onChange={event => setQuery(event.target.value)} />
          <button type="submit">Search</button>
        </form>
        {terms.length > 0 && <p aria-live="polite">{matches.length === 0 ? 'No entries found. Try another word or clear the search.' : matches.length + (matches.length === 1 ? ' entry found.' : ' entries found.')}</p>}
        {groups.map(([key, label]) => {
          const list = matches.filter(entry => entry.kind === key);
          if (!list.length) return null;
          return <section className="archive-group" key={key}><h2>{label}</h2><ul>
            {list.map(entry => <li key={entry.slug}><Link to={entry.slug}>{entry.title}</Link></li>)}
          </ul></section>;
        })}
      </main>
    </Layout>
  );
}
