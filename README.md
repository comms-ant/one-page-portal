# A New Thing London · One-page site

Everything from the team portal on a single scrolling page: directory, Rise & Shine prayer, guides,
serve teams, 1:1 bookings and safeguarding. It's a separate site from the multi-page portal, with its
own copies of the files, so it can live in its own GitHub repository.

```
index.html     The page (built from content.js when it opens)
content.js     ← ALL the words and links. This is the file you edit.
styles.css     The look (colours and layout)
site.js        Builds the page from content.js
logo.png       Logo
robots.txt     Asks search engines not to crawl the site
.nojekyll      Tells GitHub Pages to serve the files as they are
```

## Editing

Open **`content.js`**. It's the same layout as the multi-page portal's `content.js`, so the notes at the
top of the file apply here too. Links to portal pages, like `"serve.html"` or `"guides.html#expenses"`,
jump to that section of this page.

If you want both sites to say the same thing, copy the portal's `content.js` over this one.

## Putting it on GitHub Pages

1. On github.com, click **+ → New repository**. Name it something like `church-one-page`, make it
   **Public** (needed for GitHub Pages on a free account), and leave "Add a README" unticked.
   Click **Create repository**.
2. On the new repository page, click **uploading an existing file**.
3. In Finder, open this `one-page` folder, press `Cmd+Shift+.` to show hidden files, then `Cmd+A`
   to select everything **inside** it. Drag the selection into the upload box and click **Commit changes**.
4. Go to **Settings → Pages**. Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**, **Save**.
5. After a minute or two it's live at `https://YOUR-USERNAME.github.io/church-one-page/`.

## Privacy

The same rules as the portal apply. On a free account the repository is public, so anyone can read
`content.js` on github.com. Keep private things (prayer notes, form answers) in Google with their own
sharing settings, and never put personal phone numbers or addresses in this file.
