import React, {useRef, useState} from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Film from '../components/Film';
import styles from '../css/meadow.module.css';

const meadow = '/images/istvan-in-the-field.webp';
const recording = 'https://www.youtube.com/watch?v=roTqa0EaZM4';

export default function Home() {
  const [playing, setPlaying] = useState(false);
  const player = useRef(null);
  const trigger = useRef(null);
  const closeButton = useRef(null);

  function begin(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !player.current?.showModal) return;
    event.preventDefault();
    setPlaying(true);
    player.current.showModal();
    closeButton.current.focus();
  }

  return (
    <Layout wrapperClassName="memorial-page" title="In memory of Istvan Sky" description="Remembering Jeszenszky István through his music, his photographs, and the places where he lived and played.">
      <Head>
        <meta property="og:image" content={'https://www.istvansky.com' + meadow} />
        <meta name="twitter:image" content={'https://www.istvansky.com' + meadow} />
      </Head>
      <main>
        <section className={styles.memorial} aria-labelledby="artist-name">
          <div className={styles.sky}>
            <img className={styles.emblem} src="/images/flower-of-life.png" width="373" height="372" alt="Flower of Life" />
            <p className={styles.dedication}>In memory of</p>
            <h1 id="artist-name">Istvan Sky</h1>
            <a className={styles.listen} href={recording} onClick={begin} ref={trigger}>
              <span className={styles.playIcon} aria-hidden="true" />
              <span>Listen to The Song of the Butterfly</span>
            </a>
          </div>
          <img className={styles.meadow} src={meadow} srcSet={'/images/istvan-in-the-field-960.webp 960w, ' + meadow + ' 1920w'} sizes="100vw" alt="Istvan sits cross-legged among meadow flowers, wearing saffron and white, his palms open." width="1920" height="1280" fetchPriority="high" />
        </section>
        <section className={styles.life} id="documentary" aria-labelledby="documentary-heading">
          <div>
            <p className={styles.filmCredit}>A documentary by Szilárd Horváth</p>
            <h2 id="documentary-heading">The Man Who Heals with Music</h2>
            <p className={styles.originalTitle} lang="hu">Az ember, aki zenével gyógyít</p>
            <p>István learned music from his family and from nature. This Hungarian-language film visits him near the forest where he lived and made music.</p>
            <Link to="/about/">Read István’s story</Link>
          </div>
          <Film id="l8Xc2amoUz8" title="The Man Who Heals with Music" poster="/films/l8Xc2amoUz8.jpg" start={1} alwaysShowWatchLink />
        </section>
      </main>
      <dialog className={styles.player} ref={player} aria-labelledby="recording-title" onClose={() => {
        setPlaying(false);
        trigger.current?.focus();
      }}>
        <div className={styles.controls}>
          <h2 id="recording-title">The Song of the Butterfly</h2>
          <button type="button" ref={closeButton} onClick={() => player.current.close()}>Close</button>
        </div>
        {playing && <iframe className="film-frame" src="https://www.youtube-nocookie.com/embed/roTqa0EaZM4?autoplay=1" title="The Song of the Butterfly" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
        <p>Istvan Sky, Estas Tonne and Pablo Arellano. <a href={recording}>Watch on YouTube</a></p>
      </dialog>
    </Layout>
  );
}
