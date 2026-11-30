import React from 'react';
import Layout from '@theme/Layout';
import releases from '@site/content/music-releases.json';
import Film from '../components/Film';
import PlatformLink, {streamingPlatforms} from '../components/PlatformLink';
import {ReleaseCoverLink} from '../components/RecordingLinks';
import {ReleaseLinks} from '../components/ListeningOptions';
import Reveal from '../components/Reveal';
import useMusicLocale from '../components/musicLocale';
import styles from './music.module.css';

const formats = [
  {value: 'all', label: 'all', count: releases.length},
  {value: 'album', label: 'albums', count: releases.filter(release => release.type === 'album').length},
  {value: 'track', label: 'tracks', count: releases.filter(release => release.type === 'track').length},
];

const films = [
  {id: 'roTqa0EaZM4', title: 'The Song of the Butterfly', credit: 'butterflyCredit'},
  {id: 'l8Xc2amoUz8', credit: 'documentaryCredit'},
  {id: 'noiUzKtx8FE', title: 'Avatar Healing Channeling', credit: 'baliCredit'},
];

// Preserve the date order of releases and give each series one place in that order.
const catalogue = [];
const series = new Map();
for (const release of releases) {
  if (!release.series) {
    catalogue.push(release);
    continue;
  }
  if (!series.has(release.series)) {
    const entry = {series: release.series, parts: []};
    series.set(release.series, entry);
    if (entry.series !== 'moscowConcert') catalogue.push(entry);
  }
  series.get(release.series).parts.push(release);
}
for (const entry of series.values()) entry.parts.sort((a, b) => a.part - b.part);

function ReleaseCard({release, eager = false, heading: Heading = 'h3'}) {
  const {t} = useMusicLocale();
  return (
    <Reveal as="li" data-format={release.type} data-recording-card="">
      <ReleaseCoverLink release={release} className={styles.release}>
        <img src={release.cover} alt="" width="500" height="500" loading={eager ? 'eager' : 'lazy'} decoding="async" />
        <Heading>{release.title}<span aria-hidden="true" className={styles.albumArrow}>↗</span></Heading>
      </ReleaseCoverLink>
      <p className={styles.year}>
        {t(release.type)} · {release.dateType === 'published' && t('published') + ' '}
        <time dateTime={release.date}>{release.year}</time>
      </p>
      <ReleaseLinks release={release} />
    </Reveal>
  );
}

export default function Music() {
  const {t} = useMusicLocale();
  const moscow = series.get('moscowConcert');
  return (
    <Layout title={t('musicTitle')} description={t('musicDescription')}>
      <main className={styles.catalogue}>
        <header className={styles.intro}>
          <div>
            <h1>{t('musicTitle')}</h1>
            <nav className={styles.services} aria-label={t('listenArtist')}>
              <PlatformLink platform="bandcamp" />
              {streamingPlatforms.map(platform => <PlatformLink key={platform} platform={platform} />)}
            </nav>
          </div>
          <a className={styles.sectionLink} href="#films">{t('jumpFilms')} <span aria-hidden="true">↓</span></a>
        </header>

        <section className={styles.releases} aria-labelledby="releases-heading">
          <div className={styles.sectionHeader}>
            <h2 id="releases-heading">{t('recordings')}</h2>
            <fieldset className={styles.filters}>
              <legend className={styles.srOnly}>{t('filter')}</legend>
              {formats.map(({value, label, count}) => (
                <label key={value}>
                  <input type="radio" name="release-format" value={value} defaultChecked={value === 'all'} />
                  <span>{t(label)} <small>{count}</small></span>
                </label>
              ))}
            </fieldset>
          </div>
          <ul className={styles.releaseGrid}>
            {catalogue.map((entry, index) => entry.parts ? (
              <li key={entry.series} className={styles.series} data-series-format={entry.parts[0].type}>
                <section aria-labelledby={entry.series}>
                  <h3 id={entry.series}>{t(entry.series)}</h3>
                  <ol className={styles.seriesParts}>
                    {entry.parts.map(part => <ReleaseCard key={part.url} release={part} heading="h4" />)}
                  </ol>
                </section>
              </li>
            ) : <ReleaseCard key={entry.url} release={entry} eager={index < 4} />)}
          </ul>
        </section>

        <Reveal as="section" className={styles.films} id="films" aria-labelledby="films-heading">
          <div className={styles.sectionHeader}>
            <h2 id="films-heading">{t('films')}</h2>
            <PlatformLink platform="youtube" />
          </div>
          <div className={styles.filmGrid}>
            {films.map(film => {
              const title = film.title ?? t('documentaryTitle');
              return (
                <section id={film.id} key={film.id} className={styles.film} aria-labelledby={'title-' + film.id}>
                  <Film id={film.id} title={title} editorial />
                  <h3 id={'title-' + film.id}>{title}</h3>
                  <p>{t(film.credit)}</p>
                </section>
              );
            })}
          </div>
        </Reveal>

        {moscow && <section className={styles.concert} data-series-format={moscow.parts[0].type} aria-labelledby={moscow.series}>
          <div className={styles.sectionHeader}><h2 id={moscow.series}>{t(moscow.series)}</h2></div>
          <ol className={styles.seriesParts}>
            {moscow.parts.map(part => <ReleaseCard key={part.url} release={part} />)}
          </ol>
        </section>}
      </main>
    </Layout>
  );
}
