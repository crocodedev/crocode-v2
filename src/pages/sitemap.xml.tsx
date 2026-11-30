import { GetServerSideProps } from 'next';

import { fetchGraphQL } from '@/lib/graphql';

const STATIC_PATHS = [
  '/',
  '/uslugi',
  '/tworzenie-gier',
  '/tworzenie-front-endu',
  '/tworzenie-back-endu',
  '/technologie',
  '/rozwoj-mvp',
  '/rozwoj-mobilny',
  '/rozwoj-headless-cms',
  '/rozwoj-handlu-elektronicznego',
  '/projekty',
  '/oprogramowanie-na-zamowienie',
  '/o-nas',
  '/kontakt',
  '/doradztwo',
  '/dedykowane-zespoly',
  '/blog',
];

const SITEMAP_QUERY = `
  query Sitemap {
    allArticlesItem { slug { current } }
    allCasesItem { slug { current } }
    allTechnologies { slug { current } }
  }
`;

type SitemapQueryResult = {
  allArticlesItem?: Array<{ slug?: { current?: string | null } | null }>;
  allCasesItem?: Array<{ slug?: { current?: string | null } | null }>;
  allTechnologies?: Array<{ slug?: { current?: string | null } | null }>;
};

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const getDynamicPath = (slug: string | null | undefined, prefix: string) => {
  const normalizedSlug = slug?.split('/').filter(Boolean).at(-1);

  return normalizedSlug
    ? `${prefix}/${encodeURIComponent(normalizedSlug)}`
    : null;
};

const Sitemap = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const siteUrl = 'https://crocodelab.pl';
  const { data } = await fetchGraphQL<SitemapQueryResult>(SITEMAP_QUERY);

  const dynamicPaths = [
    ...(data?.allArticlesItem ?? []).map(({ slug }) =>
      getDynamicPath(slug?.current, '/blog'),
    ),
    ...(data?.allCasesItem ?? []).map(({ slug }) =>
      getDynamicPath(slug?.current, '/projekty'),
    ),
    ...(data?.allTechnologies ?? []).map(({ slug }) =>
      getDynamicPath(slug?.current, '/technologie'),
    ),
  ].filter((path): path is string => path !== null);

  const urls = [...new Set([...STATIC_PATHS, ...dynamicPaths])]
    .map((path) => `  <url><loc>${escapeXml(`${siteUrl}${path}`)}</loc></url>`)
    .join('\n');

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
  ].join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=3600, stale-while-revalidate=86400',
  );
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default Sitemap;
