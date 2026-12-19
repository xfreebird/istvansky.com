import React, {useEffect, useRef, useState} from 'react';
import archiveText from '@site/content/locale/archive-ui.json';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import Memories from './Memories';
import reader from './Reader.module.css';
import styles from './Biography.module.css';

function ChapterNavigation({toc, label}) {
  const [current, setCurrent] = useState(null);
  const menu = useRef(null);

  useEffect(() => {
    const headings = toc.map(({id}) => document.getElementById(id)).filter(Boolean);
    function trackChapter() {
      // Once the final section is in view it may have too little text to reach the top.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const visible = atEnd ? headings.at(-1) : headings.findLast(heading => heading.getBoundingClientRect().top <= 96);
      setCurrent(visible?.id);
    }
    trackChapter();
    window.addEventListener('scroll', trackChapter, {passive: true});
    window.addEventListener('resize', trackChapter);
    return () => {
      window.removeEventListener('scroll', trackChapter);
      window.removeEventListener('resize', trackChapter);
    };
  }, [toc]);

  const list = <ol>{toc.map(({id, value}) => (
    <li key={id}><a href={'#' + id} aria-current={current === id ? 'location' : undefined}>{value}</a></li>
  ))}</ol>;

  return (
    <nav className={styles.contents} aria-label={label}>
      <div className={styles.desktopContents}><strong>{label}</strong>{list}</div>
      <details className={styles.mobileContents} ref={menu} onClick={event => {
        if (event.target.closest('a')) menu.current.open = false;
      }}>
        <summary>{label}</summary>{list}
      </details>
    </nav>
  );
}

export default function Biography({title, description, coverAlt, contentsLabel, toc, children}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  const date = new Intl.DateTimeFormat(currentLocale, {dateStyle: 'long', timeZone: 'UTC', calendar: 'gregory'});
  return <main className={styles.book}>
    <header className={styles.cover}>
      <div>
        <h1>{title}</h1>
        <p className={styles.dates}>
          {copy.birthName} · <bdi lang="hu" dir="ltr">Jeszenszki István</bdi><br />
          <time dateTime="1962-11-10">{date.format(new Date('1962-11-10'))}</time>
          {' – '}
          <time dateTime="2024-07-13">{date.format(new Date('2024-07-13'))}</time>
        </p>
        <p>{description}</p>
      </div>
      <figure className={styles.portrait}>
        <img src="/images/life/flower-crown.jpg" width="720" height="720" alt={coverAlt} />
        <figcaption><a href="https://www.facebook.com/istvanskyspiritual">Istvan Sky · Facebook</a></figcaption>
      </figure>
    </header>
    <div className={styles.readingLayout}>
      <ChapterNavigation toc={toc} label={contentsLabel} />
      <article className={reader.prose + ' ' + styles.chapters}>
        {children}
        <Memories heading="h3" />
        <p className={styles.furtherReading}><Link to="/blog/">{copy.blog} · {copy.press}</Link></p>
      </article>
    </div>
  </main>;
}
