import React from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import archiveText from '@site/content/locale/archive-ui.json';
import styles from './Memories.module.css';

// Memories arrive from the archive plugin with the latest publication first.
export function useMemories() {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const date = new Intl.DateTimeFormat(currentLocale, {dateStyle: 'long', timeZone: 'UTC', calendar: 'gregory'});
  return usePluginData('istvan-sky-archive').memories.map(memory => ({
    ...memory,
    publication: <>{memory.publisher} · <time dateTime={memory.published}>{date.format(new Date(memory.published))}</time></>,
  }));
}

export default function Memories({after, limit = 3, heading: Heading = 'h2'}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  const memories = useMemories();
  // On a memory's own page the list continues with the memories that follow it, then returns to the first.
  const next = memories.findIndex(memory => memory.slug === after) + 1;
  const shown = [...memories.slice(next), ...memories.slice(0, next)].filter(memory => memory.slug !== after).slice(0, limit);
  if (!shown.length) return null;
  return (
    <section className={styles.memories} aria-labelledby="memories-heading">
      <Heading id="memories-heading" className={styles.heading}>{copy.memories}</Heading>
      {!after && <p className={styles.order}>{copy.memoriesOrder}</p>}
      <ul className={styles.list}>{shown.map(memory => <li key={memory.slug} className={styles.memory}>
        <Link className={styles.title} to={memory.slug}>{memory.title}</Link>
        <p className={styles.excerpt}>{memory.excerpt}</p>
        <small className={styles.publication}>{memory.publication}</small>
      </li>)}</ul>
      <p className={styles.all}><Link to="/blog/#memories">{copy.allMemories}</Link></p>
    </section>
  );
}
