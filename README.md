# Istvan Sky

A Docusaurus memorial and music archive for [istvansky.com](https://www.istvansky.com/). It preserves the public routes of 25 WordPress pages and three articles. Former booking, newsletter, donation and account pages now provide historical context or links. Visitors can browse the collection without signing in. The site accepts no registrations or payments.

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

The deployable site is in `build/`. Node.js runs on the machine that builds the site. Bluehost serves the resulting files.

## Edit the archive

- Edit the homepage and music collection in `src/pages/`. Shared site navigation and the production domain are in `docusaurus.config.js`.
- Edit biographies and other pages in `content/pages/`, and event records and articles in `content/archive/`. Each Markdown file begins with a title, public URL (`slug`) and `kind`. Keep existing slugs when editing so old bookmarks continue to work. The archive index and search read this content at build time.
- Edit `content/gallery.json` to reorder the 35 photographs or update their descriptions. Each entry pairs a full-size photo with a local thumbnail. Public WordPress images and three compressed event films retain their paths under `static/wp-content/uploads/`.
- The featured film thumbnails in `static/films/` come from the three YouTube videos on the original homepage. The filename is the video's YouTube ID. [The Song of the Butterfly](https://www.youtube.com/watch?v=roTqa0EaZM4) · [The Man Who Heals with Music](https://www.youtube.com/watch?v=l8Xc2amoUz8) · [Avatar Healing Channeling](https://www.youtube.com/watch?v=noiUzKtx8FE)
- The homepage uses an AI-assisted interpretation of István’s meadow photograph from 11 July 2017. The edit extends the blue sky and reconstructs facial detail using two archive portraits, `FullSizeRender.jpg` and `IMG_2357.jpg`. The gallery preserves the unedited 960 × 540 photograph at `static/images/istvan-wildflower-meadow.jpg`. [Original meadow photograph](https://www.facebook.com/photo/?fbid=1567736936593002)
- The gold Flower of Life in `static/images/flower-of-life.png` comes from Istvan Sky’s original iOS app. [Original artwork](https://github.com/xfreebird/istvansky-ios/blob/master/Istvan%20Sky/Resources/Assets.xcassets/flower.imageset/flower.png)
- The article RSS feed lives in `static/feed/index.xml`. Update it manually when adding an article. Keep the original item GUIDs so existing subscribers receive each article once. The corresponding category feeds live under `static/category/`. Update those when category membership changes. Empty comments feeds preserve the original site-wide and per-article subscription URLs.

## Stage on Bluehost

1. Record the production document root shown in Bluehost cPanel under **Domains**. Back up WordPress files, including the current `.htaccess`, and export the database. Store the backup outside the public document roots.
2. Create a staging subdomain with its own empty document root. Upload the **contents** of `build/` into that root, including hidden files. Confirm that `.htaccess`, `index.html` and `404.html` are present. If the transfer omitted the dotfile, copy `static/.htaccess` into the staging root. Apache uses it for old WordPress query links, feeds and 404 responses. [Bluehost subdomain setup](https://www.bluehost.com/help/article/subdomains)
3. Visit the staging hostname at its root. Check the memorial, a photo at full size, a film, a dated post, `/?p=292`, a missing page and `/feed/`. The live build uses root-relative paths, so a staging hostname matches production URL structure.

## Switch and roll back

For an addon domain with an editable document root, record its current setting, then point it at the verified static release in cPanel. To roll back, restore the original document root. [Bluehost document-root guidance](https://www.bluehost.com/help/article/bh-document-root-changes)

Bluehost fixes the primary domain to `public_html`. For this case, inventory any subdomains and account-managed directories sharing that folder before the switch. Move the production site's WordPress files and dotfiles together into a private rollback directory, preserving their names and permissions. Keep other domains’ directories in place. Copy the staged static release into the freed production paths. Keep the WordPress database and the private rollback directory intact.

After switching, check the same routes on the production hostname and clear any Bluehost or CDN page cache in use. To reverse a primary-domain switch, move the static release files out of the production root, restore the saved WordPress files and dotfiles to their original paths, then clear the cache again.
