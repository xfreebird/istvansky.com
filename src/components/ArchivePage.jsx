import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import MDXContent from '@theme/MDXContent';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Gallery from './Gallery';
import Film, {videoId} from './Film';
import styles from './Reader.module.css';

function LocalFilm({path, title}) {
  const source = useBaseUrl(path);
  return (
    <figure className={styles.localFilm}>
      <video aria-label={title} src={source} controls playsInline preload="none" />
      <figcaption><a href={source}>{title}</a></figcaption>
    </figure>
  );
}

function ArchiveParagraph({children, ...props}) {
  // Only a link that occupies an entire paragraph becomes a player.
  if (React.isValidElement(children) && typeof children.props.children === 'string') {
    const href = children.props.href;
    if (href) {
      const title = children.props.children;
      const id = videoId(href);
      if (id) return <Film id={id} title={title.replace(/^(?:Watch|Ver) /i, '')} />;
      const path = href.replace(/^pathname:\/\//, '');
      if (/^\/[^/].*\.mp4$/i.test(path)) return <LocalFilm path={path} title={title} />;
    }
  }
  return <p {...props}>{children}</p>;
}

const components = {p: ArchiveParagraph};

function ArticleSharing({permalink, title}) {
  const url = encodeURIComponent(useBaseUrl(permalink, {absolute: true}));
  const label = encodeURIComponent(title);
  const services = [
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + url],
    ['X', 'https://twitter.com/intent/tweet?url=' + url + '&text=' + label],
    ['Reddit', 'https://www.reddit.com/submit?url=' + url + '&title=' + label],
    ['Telegram', 'https://t.me/share/url?url=' + url + '&text=' + label],
    ['WhatsApp', 'https://wa.me/?text=' + label + '%20' + url],
    ['Tumblr', 'https://www.tumblr.com/widgets/share/tool?posttype=link&canonicalUrl=' + url + '&title=' + label],
  ];
  return (
    <footer className={styles.sharing}>
      <h2>Share this article</h2>
      <ul>{services.map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}</ul>
    </footer>
  );
}

export default function ArchivePage({content: Content}) {
  const {metadata, contentTitle} = Content;
  const {title, description, permalink, frontMatter} = metadata;
  const isGallery = frontMatter.slug === '/photos/';
  return (
    <Layout title={title} description={description}>
      {(frontMatter.kind === 'article' || permalink.startsWith('/category/')) && (
        <Head><link rel="alternate" type="application/rss+xml" href={permalink + 'feed/'}
          title={frontMatter.kind === 'article' ? 'Comments on ' + title : title} /></Head>
      )}
      <main className={isGallery ? styles.galleryPage : styles.readingPage}>
        <article lang={frontMatter.lang}>
          {frontMatter.kind === 'event' && <p lang="en" className={styles.eventStatus}>Past event</p>}
          {!contentTitle && <h1>{title}</h1>}
          <div className={styles.prose}>
            <MDXContent><Content components={components} /></MDXContent>
          </div>
          {isGallery && <Gallery />}
          {frontMatter.kind === 'article' && <ArticleSharing permalink={permalink} title={title} />}
        </article>
      </main>
    </Layout>
  );
}
