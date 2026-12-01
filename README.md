# Developer portfolio

A fast, dependency-free portfolio site: plain HTML, CSS and JavaScript.

- **GitHub data is live.** Repos, stars, forks, languages and recent activity come from the public GitHub API on every page load (cached in the browser for a few minutes to avoid rate limits).
- **LinkedIn data comes from `linkedin.json`.** LinkedIn has no free public API and scraping breaks its terms, so you keep your experience, education, skills and certifications in one JSON file.

## Files

```
portfolio/
├── index.html          page structure + SEO tags
├── styles.css          design, light/dark themes
├── app.js              renders config, linkedin.json and live GitHub data
├── config.js           YOUR info and settings (edit this)
├── linkedin.json       experience, education, skills, certifications (edit this)
├── assets/
│   ├── favicon.svg
│   ├── og-image.png    social preview image (1200x630)
│   └── resume.pdf      add your own (or set resumeUrl to "" in config.js)
└── .github/workflows/deploy.yml
```

## 1. Customize

1. Open `config.js` and set your name, title, bio, email, `githubUsername`, `linkedinUrl` and `siteUrl`.
2. In `index.html`, update the `<title>`, `description`, `canonical`, `og:` tags and `og:image` URL to match your site address. (Social crawlers don't run JavaScript, so these must be edited in the HTML.)
3. Replace `assets/og-image.png` with your own 1200x630 image if you like.
4. Optional: add `assets/photo.jpg` and set `photo: "assets/photo.jpg"` in `config.js`. If you leave it empty, your GitHub avatar is used.
5. Pin or hide repos with `github.pinned` and `github.exclude` in `config.js`.

## 2. Update your LinkedIn data

1. On LinkedIn: **Settings > Data privacy > Get a copy of your data**.
2. Choose the **Positions, Education, Skills and Certifications** files (or everything) and request the archive. It arrives by email, usually within minutes to a day.
3. Open the CSVs (`Positions.csv`, `Education.csv`, `Skills.csv`, `Certifications.csv`) and copy the details into `linkedin.json`, following the sample format.
4. Commit and push. The site picks it up on the next load.

Tip: you can paste the CSVs into Claude and ask it to convert them into `linkedin.json`.

## 3. Preview locally

Opening `index.html` directly blocks `linkedin.json` loading in most browsers, so use a tiny local server:

```
cd portfolio
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## 4. Deploy free on GitHub Pages

1. Create a repository. For a root address like `https://USERNAME.github.io/`, name it exactly `USERNAME.github.io`. Any other name works too and is served at `https://USERNAME.github.io/REPO/`.
2. Push all of these files to the `main` branch.
3. In the repository go to **Settings > Pages**, and under **Build and deployment** set **Source** to **GitHub Actions**.
4. The included workflow deploys on every push to `main`, and also rebuilds daily at 03:00 UTC and on demand from the **Actions** tab.
5. Your site appears at the URL shown in the workflow run.

You don't need the workflow if you prefer the simple route: set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, and delete `.github/workflows/deploy.yml`.

### Vercel or Netlify (alternative)

Import the repository. Leave the build command empty and set the publish/output directory to `.` (the project root).

### Use your own domain

1. Buy a domain from any registrar.
2. In **Settings > Pages > Custom domain**, enter it and save. GitHub may add a `CNAME` file for you.
3. At your registrar's DNS settings:
   - For a subdomain like `www.example.com`, add a `CNAME` record pointing to `USERNAME.github.io`.
   - For an apex domain like `example.com`, add `A` records for GitHub's Pages IPs (listed in GitHub's Pages docs) .
4. Wait for DNS to propagate, then tick **Enforce HTTPS**.
5. Update `siteUrl` in `config.js` and the canonical and Open Graph URLs in `index.html` to your new domain.

## Notes

- The GitHub API allows 60 unauthenticated requests per hour per visitor IP. The built-in cache keeps you well under that, and an error card with a retry button appears if it's exceeded.
- The contribution graph uses the free `ghchart.rshah.org` image service. Set `showContributionGraph: false` in `config.js` to turn it off.
- The contact form opens the visitor's email app (`mailto:`), so no backend is needed.
