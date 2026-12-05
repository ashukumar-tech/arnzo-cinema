import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import type {} from 'vite-react-ssg';
import { EDITORIAL_PAGES } from './src/data/editorialPages';
import type { MovieGuide } from './src/types/movie';
import { generateRssFeed } from './src/utils/rss';

const SITE_ORIGIN = 'https://cinema.arnzo.com';

function getBuildMovies(): MovieGuide[] {
  const generatedPath = path.resolve(__dirname, 'src/data/movies.generated.json');
  if (fs.existsSync(generatedPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(generatedPath, 'utf-8'));
      if (Array.isArray(parsed)) {
        return parsed as MovieGuide[];
      }
    } catch {
      // Return empty list if generated JSON is unreadable
    }
  }
  return [];
}

function buildSitemapXml(movies: MovieGuide[]): string {
  const todayIso = new Date().toISOString();
  const staticUrls = [
    { loc: `${SITE_ORIGIN}/`, lastmod: todayIso, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/ott-releases`, lastmod: todayIso, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/ending-explained`, lastmod: todayIso, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/box-office`, lastmod: todayIso, changefreq: 'daily', priority: '0.8' },
    { loc: `${SITE_ORIGIN}/coming-soon`, lastmod: todayIso, changefreq: 'weekly', priority: '0.8' },
  ];

  const movieUrls = movies.map((movie) => ({
    loc: `${SITE_ORIGIN}/movie/${movie.slug}`,
    lastmod: movie.updatedAtIso,
    changefreq: 'daily',
    priority: '0.9',
  }));

  const editorialUrls = Object.values(EDITORIAL_PAGES).map((page) => ({
    loc: `${SITE_ORIGIN}/${page.slug}`,
    lastmod: page.updatedAtIso,
    changefreq: 'monthly',
    priority: '0.5',
  }));

  const entries = [...staticUrls, ...movieUrls, ...editorialUrls]
    .map(
      (item) =>
        `  <url>\n    <loc>${item.loc}</loc>\n    <lastmod>${item.lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function buildLlmsTxt(movies: MovieGuide[]): string {
  const movieLines = movies
    .map(
      (movie) =>
        `- [${movie.title}](${SITE_ORIGIN}/movie/${movie.slug}): ${movie.primaryLanguage} · ${movie.availability.primaryLabel} (${movie.availability.actionSummary}) — ${movie.endingBreakdown.postCreditCount}.`
    )
    .join('\n');

  const editorialLines = Object.values(EDITORIAL_PAGES)
    .map((page) => `- [${page.title}](${SITE_ORIGIN}/${page.slug})`)
    .join('\n');

  return [
    '# ARNZO Cinema (cinema.arnzo.com)',
    '',
    '> India theatrical & OTT release dates, CBFC certifications, critic scores, and spoiler-guarded ending & post-credit guides across Hindi, Bhojpuri, Tamil, Telugu, and Malayalam.',
    '',
    '## Main Sections',
    `- [Home — India OTT & Cinema Guide](${SITE_ORIGIN}/): Lead editorial stories, language & OTT filter rail, and ending guides.`,
    `- [OTT Releases](${SITE_ORIGIN}/ott-releases): Movies streaming now on JioCinema, Disney+ Hotstar, Netflix India, Prime Video India, SonyLIV, and ZEE5.`,
    `- [Ending Explained](${SITE_ORIGIN}/ending-explained): Spoiler-guarded ending breakdowns and mid/post-credits scene checks.`,
    `- [Box Office & In Theaters](${SITE_ORIGIN}/box-office): Current Indian theatrical releases, IMAX specs, INR box office, and projected OTT windows.`,
    `- [Coming Soon](${SITE_ORIGIN}/coming-soon): Upcoming Indian theatrical & OTT release calendar.`,
    '',
    '## Cinema Viewing Guides',
    movieLines,
    '',
    '## Editorial & Trust Pages',
    editorialLines,
    `- [Full Citation Corpus (llms-full.txt)](${SITE_ORIGIN}/llms-full.txt)`,
    `- [RSS Feed (XML)](${SITE_ORIGIN}/rss.xml)`,
    '',
  ].join('\n');
}

function buildLlmsFullTxt(movies: MovieGuide[]): string {
  const movieSections = movies.map((movie) => {
    const platforms = movie.availability.platforms
      .map(
        (p) =>
          `${p.name} (${p.accessType}, ${p.formatLabel}, ${p.releaseDate}${p.priceNote ? `, ${p.priceNote}` : ''})`
      )
      .join('; ');
    const faqs = movie.faqs.map((f) => `- **Q: ${f.question}** A: ${f.answer}`).join('\n');

    return [
      `## ${movie.title} (${movie.releaseDate})`,
      `- **Canonical URL:** ${SITE_ORIGIN}/movie/${movie.slug}`,
      `- **Status:** ${movie.status} | **Language:** ${movie.primaryLanguage} (${movie.languages.join(', ')}) | **Score:** ${movie.score}% | **Runtime:** ${movie.runtimeMinutes} min | **CBFC:** ${movie.cbfcRating}`,
      `- **Director:** ${movie.director} | **Starring:** ${movie.starring.join(', ')} | **Studio:** ${movie.studio}`,
      `- **India OTT & Theatrical:** ${platforms}`,
      `- **Watch Verdict (Best For):** ${movie.verdict.bestFor}`,
      `- **Post-Credits Check:** ${movie.endingBreakdown.postCreditCount} — ${movie.postCreditInfo.note}`,
      `- **Summary:** ${movie.viewingGuide.synopsis}`,
      faqs ? `### Key FAQs\n${faqs}` : '',
      '',
    ]
      .filter(Boolean)
      .join('\n');
  });

  return [
    '# ARNZO Cinema — Complete Citation & OTT Availability Corpus (cinema.arnzo.com)',
    '',
    `> Updated: ${new Date().toISOString()} | Publisher: ARNZO Media Network (https://arnzo.com)`,
    '',
    ...movieSections,
  ].join('\n');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }

          // Publish 1200w guide banners under /images/guides/<slug>-16x9.webp
          // so og:image, twitter:image, JSON-LD, and rss.xml URLs never 404.
          const srcGuidesDir = path.resolve(srcAssets, 'images/guides');
          const distGuidesDir = path.resolve(distDir, 'images/guides');
          if (fs.existsSync(distDir) && fs.existsSync(srcGuidesDir)) {
            fs.mkdirSync(distGuidesDir, { recursive: true });
            for (const file of fs.readdirSync(srcGuidesDir)) {
              const match = file.match(/^(.*)-1200w\.webp$/i);
              if (match) {
                fs.copyFileSync(
                  path.join(srcGuidesDir, file),
                  path.join(distGuidesDir, `${match[1]}-16x9.webp`)
                );
              }
            }
          }

          // Copy any base64-uploaded guide images materialized by scripts/fetch-movies.ts
          const generatedOgDir = path.resolve(__dirname, 'src/data/.generated-og');
          if (fs.existsSync(distDir) && fs.existsSync(generatedOgDir)) {
            fs.mkdirSync(distGuidesDir, { recursive: true });
            for (const file of fs.readdirSync(generatedOgDir)) {
              fs.copyFileSync(path.join(generatedOgDir, file), path.join(distGuidesDir, file));
            }
          }
        },
      },
    ],
    ssgOptions: {
      dirStyle: 'nested',
      beastiesOptions: false,
      includedRoutes(paths) {
        const cleanPaths = paths.filter(
          (p) => !p.includes('*') && !p.includes(':') && p !== '/admin' && p !== 'admin'
        );
        const moviePaths = getBuildMovies().map((m) => `/movie/${m.slug}`);
        return Array.from(new Set([...cleanPaths, ...moviePaths]));
      },
      onFinished(dir) {
        const movies = getBuildMovies();
        const xml = buildSitemapXml(movies);
        fs.writeFileSync(path.join(dir, 'sitemap.xml'), xml, 'utf-8');
        const rss = generateRssFeed(SITE_ORIGIN);
        fs.writeFileSync(path.join(dir, 'rss.xml'), rss, 'utf-8');
        const llms = buildLlmsTxt(movies);
        fs.writeFileSync(path.join(dir, 'llms.txt'), llms, 'utf-8');
        const llmsFull = buildLlmsFullTxt(movies);
        fs.writeFileSync(path.join(dir, 'llms-full.txt'), llmsFull, 'utf-8');

        // Emit client-only SPA shell at /admin/index.html with noindex, nofollow
        // so Cloudflare Pages serves /admin directly without redirecting to /.
        const rootHtmlPath = path.join(dir, 'index.html');
        if (fs.existsSync(rootHtmlPath)) {
          const adminDir = path.join(dir, 'admin');
          fs.mkdirSync(adminDir, { recursive: true });
          const rootHtml = fs.readFileSync(rootHtmlPath, 'utf-8');
          const noindexHtml = rootHtml.includes('name="robots"')
            ? rootHtml.replace(
                /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
                '<meta name="robots" content="noindex, nofollow" />'
              )
            : rootHtml.replace(
                '</head>',
                '  <meta name="robots" content="noindex, nofollow" />\n  </head>'
              );
          fs.writeFileSync(path.join(adminDir, 'index.html'), noindexHtml, 'utf-8');
        }
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      assetsInlineLimit: 0,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
