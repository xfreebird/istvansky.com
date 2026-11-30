import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Film from '../components/Film';
import useMusicLocale from '../components/musicLocale';
import PlatformLink, {streamingPlatforms} from '../components/PlatformLink';
import {ReleaseCoverLink, ReleaseLinks} from '../components/RecordingLinks';
import Reveal from '../components/Reveal';
import VinylPlayer from '../components/VinylPlayer';
import releases from '@site/content/music-releases.json';
import styles from '../css/meadow.module.css';

const portrait = '/images/istvan-frame-drum.webp';

const featuredReleases = releases.filter(release => release.featured);
const performances = [
  {id: 'YiD7B1uclYc', title: 'Divine Love Chanting with Magic Hang Drum'},
  {id: 'Aetp_ac2xV8', title: 'Fényünnep · Szeged, 2019'},
];

export default function Home() {
  const {t, locale} = useMusicLocale();
  return (
    <Layout wrapperClassName="memorial-page" title={t('homeTitle')} description={t('homeDescription')}>
      <Head>
        <meta property="og:image" content={'https://www.istvansky.com' + portrait} />
        <meta name="twitter:image" content={'https://www.istvansky.com' + portrait} />
      </Head>
      <main>
        <section className={styles.memorial} aria-labelledby="artist-name">
          <picture>
            <source media="(max-width: 760px) and (orientation: portrait)" srcSet="/images/istvan-frame-drum-mobile.webp" width="1280" height="1600" />
            <img className={styles.portrait} src={portrait} width="2100" height="1400" alt={t('portraitAlt')} fetchPriority="high" />
          </picture>
          <div className={styles.sky}>
            <p className={styles.dedication}>{t('dedication')}</p>
            <h1 id="artist-name">Istvan Sky</h1>
            <VinylPlayer />
          </div>
        </section>
        <Reveal as="section" className={styles.life} id="documentary" aria-labelledby="documentary-heading">
          <div className={styles.filmText}>
            <p className={styles.credit}>{t('documentaryBy')}</p>
            <h2 id="documentary-heading">{t('documentaryTitle')}</h2>
            {locale !== 'hu' && <p className={styles.originalTitle} lang="hu">Az ember, aki zenével gyógyít</p>}
            <p>{t('documentaryDescription')}</p>
            <Link className={styles.textLink} to="/the-man-who-heals-with-music/">{t('readStory')} <span aria-hidden="true">→</span></Link>
          </div>
          <Film id="l8Xc2amoUz8" title={t('documentaryTitle')} start={1} editorial alwaysShowWatchLink />
        </Reveal>

        <section className={styles.recordings} id="bandcamp" aria-labelledby="bandcamp-heading">
          <Reveal className={styles.recordingHead}>
            <div>
              <PlatformLink className={styles.platform} platform="bandcamp" aria-label={t('bandcampCatalogue')} />
              <h2 id="bandcamp-heading">{t('selected')}</h2>
            </div>
            <Link className={styles.textLink} to="/music/">{t('exploreAll', {count: releases.length})} <span aria-hidden="true">→</span></Link>
          </Reveal>
          <ul className={styles.recordGrid}>
            {featuredReleases.map(release => <Reveal as="li" key={release.url}>
              <ReleaseCoverLink release={release} className={styles.record}>
                <img src={release.cover} loading="lazy" width="500" height="500" alt="" />
                <div><h3>{release.title}</h3><span>{release.year}</span></div>
              </ReleaseCoverLink>
              <ReleaseLinks release={release} />
            </Reveal>)}
          </ul>
          <Reveal as="nav" aria-label={t('streamingServices')} className={styles.streams}>
            <span>{t('alsoListen')}</span>
            {streamingPlatforms.map(platform => <PlatformLink key={platform} platform={platform} />)}
          </Reveal>
        </section>

        <Reveal as="section" className={styles.memories} id="facebook" aria-labelledby="facebook-heading">
          <img className={styles.pond} src="/wp-content/uploads/2019/05/WhatsApp-Image-2019-05-05-at-21.38.21.jpeg"
            alt={t('pondAlt')} width="1280" height="960" loading="lazy" />
          <div className={styles.memoryText}>
            <PlatformLink className={styles.platform} platform="facebook" aria-label={t('facebookProfile')} />
            <h2 id="facebook-heading">{t('photographs')}</h2>
            <p>{t('meadowStory')}</p>
            <a className={styles.textLink} href="https://www.facebook.com/photo/?fbid=1567736936593002">{t('originalPost')} <span aria-hidden="true">↗</span></a>
            <Link className={styles.textLink} to="/photos/">{t('browsePhotos')} <span aria-hidden="true">→</span></Link>
          </div>
        </Reveal>
        <section className={styles.performances} id="youtube" aria-labelledby="youtube-heading">
          <Reveal className={styles.recordingHead}>
            <h2 id="youtube-heading">{t('channel')}</h2>
            <PlatformLink className={styles.textLink} platform="youtube" href="https://www.youtube.com/channel/UColJKcjFMJPzAS9R9rcZWkA/videos" action="allVideosOn" />
          </Reveal>
          <div className={styles.performancesGrid}>
            {performances.map(({id, title}) => <Reveal key={id}>
              <Film id={id} title={title} editorial />
              <h3>{title}</h3>
            </Reveal>)}
          </div>
        </section>
      </main>
    </Layout>
  );
}
