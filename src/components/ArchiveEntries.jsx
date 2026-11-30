import React from 'react';
import Link from '@docusaurus/Link';

export default function ArchiveEntries({entries}) {
  return <ul>{entries.map(entry => <li key={entry.slug}>
    {entry.kind === 'press' ? <>
      <a href={entry.slug} hrefLang={entry.language}>{entry.title}</a>
      <small className="source-publication">{entry.text}</small>
    </> : <Link to={entry.slug}>{entry.title}</Link>}
  </li>)}</ul>;
}
