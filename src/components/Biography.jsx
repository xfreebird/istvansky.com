import React, {useEffect, useRef, useState} from 'react';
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

export default function Biography({title, description, contentsLabel, toc, children}) {
  return <main className={styles.book}>
    <header className={styles.cover}>
      <div><h1>{title}</h1><p>{description}</p></div>
      <img src="/images/istvan-biography.webp" width="840" height="560" alt="" />
    </header>
    <div className={styles.readingLayout}>
      <ChapterNavigation toc={toc} label={contentsLabel} />
      <article className={reader.prose + ' ' + styles.chapters}>{children}</article>
    </div>
  </main>;
}
