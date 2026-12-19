# Istvan Sky

A Docusaurus memorial and music archive for [istvansky.com](https://www.istvansky.com/). It preserves the public routes of the original WordPress pages and articles. Former booking, newsletter, donation and account pages now provide historical context or links. Visitors can browse the collection without signing in. The site accepts no registrations or payments.

## Work locally

Install Node.js 22 or later and npm. From the repository root, install the locked dependencies and start the development server.

```sh
npm ci
npm start
```

For a production preview, stop the development server, generate the static files and serve them locally.

```sh
npm run build
npm run serve
```

The production build generates English at the root and Hungarian, Italian, Spanish, German, French, Romanian, Czech, Russian, Slovak, Persian (Farsi), Arabic, Vietnamese and Hindi under their respective language prefixes (`/hu/`, `/it/`, `/es/`, `/de/`, `/fr/`, `/ro/`, `/cs/`, `/ru/`, `/sk/`, `/fa/`, `/ar/`, `/vi/`, `/hi/`). The language menu opens the matching page. To work on one language in development, run e.g. `npm start -- --locale hu`. The deployable site is in `build/`. Node.js runs on the machine that builds the site. Bluehost serves the resulting files.

## Edit the archive

- Edit the homepage and music collection in `src/pages/`. Shared site navigation and the production domain are in `docusaurus.config.js`.
- Translated archive pages and events mirror their source filenames under `i18n/<locale>/docusaurus-plugin-content-pages-collection/`. Keep the same slugs and public media URLs in each language. The long-form archive translations used machine translation with editorial corrections and would benefit from native-speaker review.
- Edit the biography in `content/pages/about.md` and events in `content/archive/`. Articles and press summaries live in `blog/`, with translations under `i18n/<locale>/docusaurus-plugin-content-blog/`. The blog plugin adds `/blog` to each post slug. The archive search also indexes these posts. Previous article paths and their canonical destinations are in `content/blog-redirects.json`; WordPress post IDs retain their feed URLs.
- Memories from friends, visitors and listeners form their own collection. To add one, write a summary in `blog/` with `kind: press`, a `source` and `collection: memories`, translate it for each language and add the source to `content/press.json` with its `published` date. The opening paragraph, up to `<!-- truncate -->`, introduces the memory wherever it is listed. Memories appear by publication date with the most recent first, and each list says so. The biography ends with the three most recent. Each memory’s page leads on to the next two, and the blog lists them all under `/blog/#memories`.
- Edit `content/gallery.json` to reorder the 35 photographs or update their descriptions. Each entry pairs a full-size photo with a local thumbnail. Public WordPress images and three compressed event films retain their paths under `static/wp-content/uploads/`.
- The homepage vinyl player plays “Heal My Love” from the supplied stereo WAV. The 128 kbps MP3 lasts 5:17 and lives in `static/audio/heal-my-love.mp3`. Hover over the track title on desktop or open More on a touchscreen to choose a streaming service. István used the English title for this song on his own channel. The player displays its title in the selected language. The album lists the song as “Gyogyulj gyere gyere” on *Pachamama*. [Artist’s English title](https://www.youtube.com/watch?v=El94LDDBlPE) · [Bandcamp recording](https://istvansky.bandcamp.com/track/gyogyulj-gyere-gyere)
- YouTube recordings across the site use local poster files in `static/films/`, named by video ID. The music page includes the original Butterfly film, the documentary and the Bali session. [The Song of the Butterfly](https://www.youtube.com/watch?v=roTqa0EaZM4) · [The Man Who Heals with Music](https://www.youtube.com/watch?v=l8Xc2amoUz8) · [Avatar Healing Channeling](https://www.youtube.com/watch?v=noiUzKtx8FE)
- The music catalogue in `content/music-releases.json` combines István’s Bandcamp releases with albums from his streaming discography. Each entry has a primary URL and a local cover under `static/images/releases/`. The optional `platform` field identifies the primary service and defaults to Bandcamp. Add exact release URLs under `services` and use `featured: true` to feature a release on the homepage. Check track lists and durations when a title differs between services. [Bandcamp catalogue](https://istvansky.bandcamp.com/music)
- The homepage also features [Divine Love Chanting with Magic Hang Drum](https://www.youtube.com/watch?v=YiD7B1uclYc) and [Fényünnep in Szeged](https://www.youtube.com/watch?v=Aetp_ac2xV8) from István’s own channel. The poster images are served locally and the YouTube players load on activation.
- The site loads Atkinson Hyperlegible Next locally, including Hungarian characters. Service links use their wordmark artwork in `static/images/brands/` and expose the service name to screen readers.
- The two photographs in “His life” come from the public profile pictures on [István’s music page](https://www.facebook.com/istvanskyspiritual) and [his personal Facebook profile](https://www.facebook.com/istvan.sky.3). Copies are served from `static/images/life/`.
- The homepage portrait is from the supplied original photograph `DSCF4998.JPG`. István, in an orange shirt, looks up with a hand on his frame drum. [Homepage portrait](static/images/istvan-frame-drum.webp)
- The Photos page preserves the separate hillside portrait that appeared on his original WordPress site. [Original WordPress homepage photograph](static/wp-content/uploads/2017/08/landing-header-img.jpg)
- The gallery also preserves the separate photograph of István among white meadow flowers that he shared on Facebook on 11 July 2017. [Archived meadow photograph](static/images/istvan-wildflower-meadow.jpg) · [Original Facebook post](https://www.facebook.com/photo/?fbid=1567736936593002)
- The gold Flower of Life in `static/images/flower-of-life.png` comes from Istvan Sky’s original iOS app. [Original artwork](https://github.com/xfreebird/istvansky-ios/blob/master/Istvan%20Sky/Resources/Assets.xcassets/flower.imageset/flower.png)
- The blog publishes localized feeds at `/blog/rss.xml` and `/blog/atom.xml` under each language prefix. The original WordPress article RSS feed lives in `static/feed/index.xml`. Update it manually when adding an article. Set `commentsFeed: false` on new articles without a legacy comments feed. Keep the original item GUIDs so existing subscribers receive each article once. The corresponding category feeds live under `static/category/`. Update those when category membership changes. Empty comments feeds preserve the original site-wide and per-article subscription URLs.

## Stage on Bluehost

1. Record the production document root shown in Bluehost cPanel under **Domains**. Back up WordPress files, including the current `.htaccess`, and export the database. Store the backup outside the public document roots.
2. Create a staging subdomain with its own empty document root. Upload the **contents** of `build/` into that root, including hidden files. Confirm that `.htaccess`, `index.html` and `404.html` are present. If the transfer omitted the dotfile, copy `static/.htaccess` into the staging root. Apache uses it for old WordPress query links, feeds and 404 responses. [Bluehost subdomain setup](https://www.bluehost.com/help/article/subdomains)
3. Visit the staging hostname at its root. Check the memorial, a photo at full size, a film, a dated post, `/?p=292`, a missing page and `/feed/`. The live build uses root-relative paths, so a staging hostname matches production URL structure.

## Switch and roll back

For an addon domain with an editable document root, record its current setting, then point it at the verified static release in cPanel. To roll back, restore the original document root. [Bluehost document-root guidance](https://www.bluehost.com/help/article/bh-document-root-changes)

Bluehost fixes the primary domain to `public_html`. For this case, inventory any subdomains and account-managed directories sharing that folder before the switch. Move the production site's WordPress files and dotfiles together into a private rollback directory, preserving their names and permissions. Keep other domains’ directories in place. Copy the staged static release into the freed production paths. Keep the WordPress database and the private rollback directory intact.

After switching, check the same routes on the production hostname and clear any Bluehost or CDN page cache in use. To reverse a primary-domain switch, move the static release files out of the production root, restore the saved WordPress files and dotfiles to their original paths, then clear the cache again.

## Deploy from GitHub Actions

The **Deploy to Bluehost** workflow builds all configured languages on each push to `main`. Use **Actions → Deploy to Bluehost → Run workflow** for a manual release from that branch. The workflow uploads a static archive over SSH with a dedicated key and a pinned Bluehost host key. It verifies the public revision, translated headings, client assets, legacy redirects, RSS, gallery, audio seeking and the 404 response. If that check fails, it switches back to the previous release provided that no intervening release has taken its place. Bluehost keeps cached copies of pages across releases, so the workflow then clears that cache and confirms that browsers receive every published page. If some pages are still out of date, the run fails and names them while the release stays active.

### Configure Bluehost once

1. Complete the WordPress backup and document-root inventory above. Enable shell access for the hosting account. Create `~/public_html/memorial-static` and install `deploy/receiver.py` as `~/.local/libexec/istvansky-release`, with mode `0700`. The receiver uses Python 3.9 or later. It stages files privately and only publishes static files and redirects. A single rename switches the active release.
2. Create a dedicated OpenSSH deployment key. In the hosting account's `~/.ssh/authorized_keys`, prefix its public key with `restrict,command="/ABSOLUTE/HOME/.local/libexec/istvansky-release"` using the actual home path. This key can stage static releases, read the active revision and switch between previously staged releases. The receiver has no interactive shell command. Keep the key's restrictions when updating it.
3. In **Settings → Secrets and variables → Actions**, set `BLUEHOST_DEPLOY_KEY` as a repository secret. Set the repository variables `BLUEHOST_SSH_USER`, `BLUEHOST_SSH_HOST` and `BLUEHOST_KNOWN_HOSTS`. The last value is the complete verified OpenSSH known-hosts entry for that hostname. The workflow only exposes the private key in the publish step.
4. Use the manual workflow option **Stage the first release before the Bluehost document-root switch**. Record the release ID printed by the run. This option stages the archive with WordPress still serving visitors. Ordinary pushes require an active release. For local staging with the same environment variables, use `deploy/publish.sh build "$(git rev-parse HEAD)" --first-cutover`.
5. Using the restricted SSH identity, issue `activate RELEASE_ID none`. Preserve the root Apple app association file, original JPEGs in `toobigimages/`, `.well-known/`, and any unrelated domains. Move the original WordPress files and dotfiles outside the public root. From `public_html`, create links for `assets`, `audio`, `films`, `images`, `wp-content`, `hu`, `it`, `es`, `de`, `fr`, `ro`, `cs`, `ru`, `sk`, `fa`, `ar`, `vi` and `hi`, each pointing to `memorial-static/public-current/<same name>`. These provide the physical paths Bluehost uses to serve static media. Install `deploy/production.htaccess` as `public_html/.htaccess`. Clear the hosting cache and run `python3 deploy/check.py RELEASE_ID` from the staged source revision.

The deployed release ID combines the commit SHA, GitHub run ID and attempt. Unchanged media collections and content-hashed client bundles are shared across releases. To roll back, read the active ID with the restricted SSH command `current`, then issue `activate PREVIOUS_ID CURRENT_ID`. Verify using `python3 deploy/check.py PREVIOUS_ID` from the corresponding source revision, then clear the hosting cache with `python3 deploy/refresh.py`. To return to WordPress, restore its saved files and Apache configuration from the private backup.
