import React from 'react';
import Link from '@docusaurus/Link';

export default function ArchiveEntries({entries}) {
  return <ul>{entries.map(entry => <li key={entry.slug}>
    <Link to={entry.slug}>{entry.title}</Link>
    {entry.publication && <small className="source-publication">{entry.publication}</small>}
  </li>)}</ul>;
}
