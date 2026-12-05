import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { SeoHead, SITE_ORIGIN } from '../components/SeoHead';
import { getAllEditorialPages, getEditorialPageBySlug } from '../data/movieRepository';
import { FooterPageId } from '../types/movie';

interface EditorialPageProps {
  pageId: FooterPageId;
}

export function EditorialPage({ pageId }: EditorialPageProps) {
  const page = useMemo(() => getEditorialPageBySlug(pageId), [pageId]);
  const allPages = useMemo(() => getAllEditorialPages(), []);

  if (!page) return null;

  const canonicalPath = `/${page.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: page.seoTitle,
        description: page.metaDescription,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        dateModified: page.updatedAtIso,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.title,
            item: `${SITE_ORIGIN}${canonicalPath}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.metaDescription}
        canonicalPath={canonicalPath}
        ogType="website"
        updatedAtIso={page.updatedAtIso}
        jsonLd={jsonLd}
      />

      <article className="mx-auto max-w-[880px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-600">
          <Link
            to="/"
            className="inline-flex items-center gap-1 font-bold text-[#DC2626] hover:text-[#B91C1C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span className="font-semibold text-slate-900">{page.title}</span>
        </nav>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DC2626]">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{page.subtitle}</span>
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance]">
            {page.title}
          </h1>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100">
            {page.highlights.map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
          {page.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="text-base text-slate-700 leading-relaxed max-w-[68ch]">
              {paragraph}
            </p>
          ))}
        </section>

        <nav
          aria-label="Publication and legal pages"
          className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center gap-3 text-xs font-semibold"
        >
          <span className="text-slate-500 uppercase tracking-wider font-bold">
            ARNZO Information:
          </span>
          {allPages.map((sibling) => (
            <Link
              key={sibling.slug}
              to={`/${sibling.slug}`}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                sibling.slug === page.slug
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-[#DC2626] bg-slate-50 border border-slate-200'
              }`}
            >
              {sibling.title}
            </Link>
          ))}
        </nav>
      </article>
    </>
  );
}
