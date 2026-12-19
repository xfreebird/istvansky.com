import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import {blogPostContainerID} from '@docusaurus/utils-common';
import Link from '@docusaurus/Link';
import MDXContent from '@theme/MDXContent';
import MDXLink from '@theme/MDXComponents/A';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import archiveText from '@site/content/locale/archive-ui.json';
import press from '@site/content/press.json';
import platforms from '@site/content/platforms.json';
import photographs from '@site/content/gallery.json';
import Biography from './Biography';
import Memories from './Memories';
import Gallery, {photoAnchor} from './Gallery';
import Film, {videoId} from './Film';
import PlatformLink from './PlatformLink';
import styles from './Reader.module.css';

const galleryPhotos = new Map(photographs.map(photo => [photo.src, photo]));
const photoCredits = {
  en: 'István Sky photo archive', hu: 'István Sky fotóarchívuma', it: 'Archivio fotografico di István Sky',
  es: 'Archivo fotográfico de István Sky', de: 'Fotoarchiv von István Sky', fr: 'Archives photographiques d’István Sky',
  ro: 'Arhiva foto a lui István Sky', cs: 'Fotoarchiv Istvána Skye', ru: 'Фотоархив Иштвана Ская',
  vi: 'Kho ảnh của István Sky', hi: 'इश्तवान स्काई का फ़ोटो संग्रह',
  sk: 'Fotoarchív Istvána Skya', fa: 'بایگانی عکس‌های ایشتوان اسکای', ar: 'أرشيف صور إشتفان سكاي',
};

function EditorialPhoto({photo, alt, caption}) {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const sources = photo.width > 640 ? photo.thumbnail + ' 640w, ' + (photo.display ?? photo.src) + ' ' + photo.width + 'w' : undefined;
  return (
    <figure className={styles.editorialPhoto} style={{maxWidth: photo.width}}>
      <img src={photo.thumbnail} srcSet={sources} sizes="(max-width: 50.5rem) calc(100vw - 2.5rem), 48rem"
        alt={alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
      <figcaption>{caption}{' '}
        <Link to={'/photos/#' + photoAnchor(photo)}>{photoCredits[currentLocale]}</Link>
      </figcaption>
    </figure>
  );
}

function LocalFilm({path, title}) {
  return (
    <figure className={styles.localFilm}>
      <video aria-label={title} src={path} controls playsInline preload="none" />
      <figcaption><a href={path}>{title}</a></figcaption>
    </figure>
  );
}

function ArchiveParagraph({children, ...props}) {
  const parts = React.Children.toArray(children);
  const image = parts.length === 1 && React.isValidElement(parts[0]) ? parts[0].props : null;
  const photo = image?.title && galleryPhotos.get(image.src);
  if (photo) return <EditorialPhoto photo={photo} alt={image.alt} caption={image.title} />;
  const films = new Map();
  for (const part of parts) {
    if (!React.isValidElement(part) || typeof part.props.href !== 'string' || typeof part.props.children !== 'string') continue;
    const {href, children: title} = part.props;
    const id = videoId(href);
    if (id) {
      films.set(id, title.replace(/^(?:Watch|Ver|Vezi|Urmărește|Vizionează|Guarda|Voir|Regarder|Ansehen|Video ansehen)\s*[:–-]?\s+/i, ''));
    } else if (parts.length === 1) {
      const path = href.replace(/^pathname:\/\//, '');
      if (/^\/[^/].*\.mp4$/i.test(path)) return <LocalFilm path={path} title={title} />;
    }
  }
  return <>
    {(parts.length !== 1 || !films.size) && <p {...props}>{children}</p>}
    {Array.from(films, ([id, title]) => <Film key={id} id={id} title={title} />)}
  </>;
}

const components = {p: ArchiveParagraph};
const profileLinks = new Map(Object.entries(platforms).map(([key, profile]) => [profile.url.replace(/\/$/, ''), key]));
profileLinks.set('https://istvansky.bandcamp.com', 'bandcamp');
profileLinks.set('https://www.facebook.com/istvan.sky.3', 'facebook');

function ProfileLink({href, children, ...props}) {
  const key = profileLinks.get(href?.replace(/\/$/, ''));
  if (!key || typeof children !== 'string') return <MDXLink href={href} {...props}>{children}</MDXLink>;
  const name = platforms[key].name;
  if (children.includes(name)) {
    return <PlatformLink platform={key} href={href} label={children.replace(name, '{platform}')} {...props} />;
  }
  return <MDXLink href={href} {...props}>{children}</MDXLink>;
}

const profileComponents = {...components, a: ProfileLink};

function ArticleSharing({permalink, title, heading}) {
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
      <h2>{heading}</h2>
      <ul>{services.map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}</ul>
    </footer>
  );
}

export default function ArchivePage({content: Content}) {
  const {i18n: {currentLocale, defaultLocale}} = useDocusaurusContext();
  const copy = archiveText[currentLocale];
  const {metadata, contentTitle} = Content;
  const {title, description, permalink, frontMatter} = metadata;
  if (frontMatter.slug === '/about/') {
    return (
      <Layout title={title} description={description}>
        <Biography title={title} description={description} coverAlt={frontMatter.coverAlt} contentsLabel={frontMatter.contentsLabel} toc={Content.toc}>
          <MDXContent><Content components={components} /></MDXContent>
        </Biography>
      </Layout>
    );
  }
  const isPost = Boolean(metadata.date);
  const source = press.find(item => item.id === frontMatter.source);
  const edition = source?.editions?.[currentLocale];
  const linkedLanguage = edition ? currentLocale : source?.language;
  const languageName = source && new Intl.DisplayNames([currentLocale], {type: 'language'}).of(linkedLanguage);
  const isGallery = frontMatter.slug === '/photos/';
  const hasProfileLinks = frontMatter.slug === '/contact/' || frontMatter.slug === '/original-home/';
  return (
    <Layout title={title} description={description}>
      {(frontMatter.commentsFeed || frontMatter.slug?.startsWith('/category/')) && (
        <Head><link rel="alternate" type="application/rss+xml" href={frontMatter.commentsFeed || frontMatter.slug + 'feed/'}
          title={frontMatter.kind === 'article' ? copy.commentsOn.replace('{title}', title) : title} /></Head>
      )}
      <main className={isGallery ? styles.galleryPage : styles.readingPage}>
        <article lang={currentLocale === defaultLocale ? frontMatter.lang : currentLocale}>
          {frontMatter.kind === 'event' && <p lang={currentLocale} className={styles.eventStatus}>{copy.pastEvent}</p>}
          {isPost && <p><Link to="/blog/">{copy.blog}</Link></p>}
          {(isPost || !contentTitle) && <h1>{title}</h1>}
          {source && <p className={styles.eventStatus}>{copy.summary} · {source.publisher}</p>}
          <div className={styles.prose} id={isPost ? blogPostContainerID : undefined}>
            <MDXContent><Content components={hasProfileLinks ? profileComponents : components} /></MDXContent>
            {source && <footer>
              <strong>{copy.originalSource}</strong> · {source.publisher}{source.year && ' · ' + source.year} · {languageName}
              <p><a lang={linkedLanguage} hrefLang={linkedLanguage} href={edition?.url ?? source.url}>{edition?.title ?? source.title}</a></p>
            </footer>}
            {frontMatter.collection === 'memories' && <Memories after={'/blog' + frontMatter.slug} limit={2} />}
          </div>
          {isGallery && <Gallery />}
          {frontMatter.kind === 'article' && <ArticleSharing permalink={permalink} title={title} heading={copy.sharing} />}
        </article>
      </main>
    </Layout>
  );
}
