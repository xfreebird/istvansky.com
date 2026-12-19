import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {useMemories} from './Memories';
import archiveText from '@site/content/locale/archive-ui.json';
import press from '@site/content/press.json';
import styles from './BlogIndex.module.css';

export default function BlogIndex({items, metadata}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  const date = new Intl.DateTimeFormat(currentLocale, {dateStyle: 'long', timeZone: 'UTC', calendar: 'gregory'});
  const posts = items.map(({content}) => content.metadata).filter(post => post.frontMatter.collection !== 'memories');
  const memories = useMemories();
  // The biography and each memory link to this section.
  useBrokenLinks().collectAnchor('memories');
  return <Layout title={metadata.blogTitle} description={metadata.blogDescription}>
    <main className={styles.blog}>
      <header>
        <h1>{metadata.blogTitle}</h1>
        <p>{metadata.blogDescription}</p>
      </header>
      {['articles', 'press'].map(group => <section key={group}>
        <h2>{copy[group]}</h2>
        {group === 'press' && <p>{copy.summariesIntro}</p>}
        <ul>{posts.filter(post => (post.frontMatter.kind === 'press') === (group === 'press')).map(post => {
          const source = press.find(item => item.id === post.frontMatter.source);
          return <li key={post.permalink}>
            <Link to={post.permalink}>{post.title}</Link>
            <small>{source ? [source.publisher, source.year].filter(Boolean).join(' · ') :
              <time dateTime={post.date.slice(0, 10)}>{date.format(new Date(post.date))}</time>}</small>
          </li>;
        })}</ul>
      </section>)}
      <section id="memories">
        <h2>{copy.memories}</h2>
        <p>{copy.memoriesOrder}</p>
        <ul>{memories.map(memory => <li key={memory.slug}>
          <Link to={memory.slug}>{memory.title}</Link>
          <small>{memory.publication}</small>
        </li>)}</ul>
      </section>
    </main>
  </Layout>;
}
