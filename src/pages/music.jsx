import React from 'react';
import Layout from '@theme/Layout';
import Film from '../components/Film';

const films = [
  {id: 'roTqa0EaZM4', title: 'The Song of the Butterfly', credit: 'A collaboration with Estas Tonne and Pablo Arellano.'},
  {id: 'l8Xc2amoUz8', title: 'The Man Who Heals with Music', credit: 'Szilárd Horváth’s Hungarian-language portrait of Jeszenszky István.'},
  {id: 'noiUzKtx8FE', title: 'Avatar Healing Channeling', credit: 'Filmed in Bali in 2020. Music by Pablo Arellano, Murtyan Tibor and Jeszenszky István.'},
];

export default function Music() {
  return <Layout title="Music and films" description="Listen to Istvan Sky on Bandcamp and watch three films from his original website.">
    <main className="collection-page"><h1>Music and films</h1>
      <p><a href="https://istvansky.bandcamp.com/">Listen to Istvan’s albums on Bandcamp</a></p>
      {films.map(film => <section className="music-entry" key={film.id} id={film.id}>
        <h2>{film.title}</h2><p>{film.credit}</p>
        <Film id={film.id} title={film.title} poster={'/films/' + film.id + '.jpg'} />
      </section>)}
      <p><a href="https://www.youtube.com/channel/UColJKcjFMJPzAS9R9rcZWkA">More recordings on Istvan’s YouTube channel</a></p>
    </main>
  </Layout>;
}
