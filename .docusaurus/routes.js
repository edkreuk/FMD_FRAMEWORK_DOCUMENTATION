import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/blog',
    component: ComponentCreator('/blog', '98b'),
    exact: true
  },
  {
    path: '/markdown-page',
    component: ComponentCreator('/markdown-page', '53a'),
    exact: true
  },
  {
    path: '/docs',
    component: ComponentCreator('/docs', '79c'),
    routes: [
      {
        path: '/docs',
        component: ComponentCreator('/docs', '18f'),
        routes: [
          {
            path: '/docs',
            component: ComponentCreator('/docs', '914'),
            routes: [
              {
                path: '/docs/',
                component: ComponentCreator('/docs/', '4a8'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-cleansing-framework/audit-and-examples',
                component: ComponentCreator('/docs/data-cleansing-framework/audit-and-examples', 'a38'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-cleansing-framework/overview',
                component: ComponentCreator('/docs/data-cleansing-framework/overview', 'cf0'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-cleansing-framework/reporting',
                component: ComponentCreator('/docs/data-cleansing-framework/reporting', 'bfa'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-cleansing-framework/rules-and-functions',
                component: ComponentCreator('/docs/data-cleansing-framework/rules-and-functions', '12d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-quality-framework/audit-and-examples',
                component: ComponentCreator('/docs/data-quality-framework/audit-and-examples', 'd4e'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-quality-framework/overview',
                component: ComponentCreator('/docs/data-quality-framework/overview', '003'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-quality-framework/reporting',
                component: ComponentCreator('/docs/data-quality-framework/reporting', '762'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/data-quality-framework/rules-and-severity',
                component: ComponentCreator('/docs/data-quality-framework/rules-and-severity', '826'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/architecture',
                component: ComponentCreator('/docs/explanation/architecture', 'a5b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/business-domains',
                component: ComponentCreator('/docs/explanation/business-domains', '60d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/enterprise-integration',
                component: ComponentCreator('/docs/explanation/enterprise-integration', '291'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/load-flow',
                component: ComponentCreator('/docs/explanation/load-flow', '4f2'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/schedule-groups',
                component: ComponentCreator('/docs/explanation/schedule-groups', '4f7'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/explanation/why-fmd',
                component: ComponentCreator('/docs/explanation/why-fmd', '82a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/add-an-entity',
                component: ComponentCreator('/docs/how-to/add-an-entity', 'ce2'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/configure-silver-data-quality',
                component: ComponentCreator('/docs/how-to/configure-silver-data-quality', 'aac'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/create-materialized-lake-views',
                component: ComponentCreator('/docs/how-to/create-materialized-lake-views', '148'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/create-onelake-shortcuts-in-gold',
                component: ComponentCreator('/docs/how-to/create-onelake-shortcuts-in-gold', '5eb'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/deploy',
                component: ComponentCreator('/docs/how-to/deploy', '683'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/diagnose-a-failed-load',
                component: ComponentCreator('/docs/how-to/diagnose-a-failed-load', 'f28'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/operator-cheat-sheet',
                component: ComponentCreator('/docs/how-to/operator-cheat-sheet', '4f3'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/run-fmd-in-production',
                component: ComponentCreator('/docs/how-to/run-fmd-in-production', '8ea'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/schedule-the-load',
                component: ComponentCreator('/docs/how-to/schedule-the-load', '3dc'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/how-to/upgrade-the-framework',
                component: ComponentCreator('/docs/how-to/upgrade-the-framework', 'd45'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/intro',
                component: ComponentCreator('/docs/intro', '89a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/data-cleansing',
                component: ComponentCreator('/docs/reference/data-cleansing', '626'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/data-model',
                component: ComponentCreator('/docs/reference/data-model', 'a7d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/logging-and-auditing',
                component: ComponentCreator('/docs/reference/logging-and-auditing', 'bc0'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/notebooks',
                component: ComponentCreator('/docs/reference/notebooks', '61d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/pipelines',
                component: ComponentCreator('/docs/reference/pipelines', 'e55'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/silver-data-quality',
                component: ComponentCreator('/docs/reference/silver-data-quality', '88c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/supported-sources',
                component: ComponentCreator('/docs/reference/supported-sources', '477'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/variable-libraries',
                component: ComponentCreator('/docs/reference/variable-libraries', '57f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/reference/version-differences',
                component: ComponentCreator('/docs/reference/version-differences', '7cd'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/docs/tutorial/getting-started',
                component: ComponentCreator('/docs/tutorial/getting-started', '44d'),
                exact: true,
                sidebar: "tutorialSidebar"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '/',
    component: ComponentCreator('/', 'e5f'),
    exact: true
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
