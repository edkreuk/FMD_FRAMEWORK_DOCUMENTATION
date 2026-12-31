import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Fabric Metadata-Driven Framework',
  tagline: 'A Microsoft Fabric Framework for Metadata-Driven Data Pipelines',

  favicon: 'img/brand/fmd-logo.png',

  future: {
    v4: true,
  },

  // Production domain
  url: 'https://docs.erwindekreuk.com',
  baseUrl: '/',
  trailingSlash: false,

  organizationName: 'edkreuk',
  projectName: 'FMD_FRAMEWORK',

  onBrokenLinks: 'throw',
  noIndex: false,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
  },

  themes: ['@docusaurus/theme-mermaid'],

  // Structured data for search engines
  headTags: [
    {
      tagName: 'script',
      attributes: {
        type: 'application/ld+json',
      },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Fabric Metadata-Driven Framework Documentation',
        url: 'https://docs.erwindekreuk.com/',
        description:
          'Technical documentation for the Fabric Metadata-Driven Framework for Microsoft Fabric.',
      }),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/edkreuk/FMD_FRAMEWORK_DOCUMENTATION/tree/main/docs/',
          routeBasePath: '/',
        },

        sitemap: {
          filename: 'sitemap.xml',
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
        },

        blog: {
          showReadingTime: true,

          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },

          editUrl:
            'https://github.com/edkreuk/FMD_FRAMEWORK_DOCUMENTATION/tree/main/docs',

          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },

        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/brand/fmd-cover-portal.png',

    metadata: [
      {
        name: 'keywords',
        content:
          'Microsoft Fabric, FMD, Fabric Metadata-Driven Framework, ' +
          'metadata-driven, data engineering, data pipelines, ' +
          'data quality, data governance',
      },
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    ],

    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },

    navbar: {
      title: 'FMD Framework',

      logo: {
        alt: 'FMD Framework Logo',
        src: 'img/brand/fmd-logo.svg',
      },

      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          href: 'https://erwindekreuk.com/fmd-framework/',
          label: 'Blog',
          position: 'left',
        },
        {
          href: 'https://github.com/edkreuk/FMD_FRAMEWORK',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },

    footer: {
      style: 'dark',

      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Getting Started',
              href: 'https://docs.erwindekreuk.com/getting-started/overview',
            },
            {
              label: 'Deployment Guide',
              href:
                'https://github.com/edkreuk/FMD_FRAMEWORK/blob/main/FMD_FRAMEWORK_DEPLOYMENT.md',
            },
            {
              label: 'Business Domain Guide',
              href:
                'https://github.com/edkreuk/FMD_FRAMEWORK/blob/main/FMD_BUSINESS_DOMAIN_DEPLOYMENT.md',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Issues',
              href: 'https://github.com/edkreuk/FMD_FRAMEWORK/issues',
            },
            {
              label: 'Discussions',
              href:
                'https://github.com/edkreuk/FMD_FRAMEWORK/discussions',
            },
            {
              label: 'LinkedIn - Erwin de Kreuk',
              href: 'https://www.linkedin.com/in/erwindekreuk/',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Blog',
              href: 'https://erwindekreuk.com/fmd-framework/',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/edkreuk/FMD_FRAMEWORK',
            },
            {
              label: 'License (MIT)',
              href:
                'https://github.com/edkreuk/FMD_FRAMEWORK/blob/main/LICENSE',
            },
          ],
        },
      ],

      copyright:
        `Copyright © ${new Date().getFullYear()} ` +
        'FMD Framework — Erwin de Kreuk. Built with Docusaurus.',
    },

    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;