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
    path: '/',
    component: ComponentCreator('/', 'e5f'),
    exact: true
  },
  {
    path: '/',
    component: ComponentCreator('/', 'b63'),
    routes: [
      {
        path: '/',
        component: ComponentCreator('/', 'cc0'),
        routes: [
          {
            path: '/',
            component: ComponentCreator('/', 'f04'),
            routes: [
              {
                path: '/about-this-documentation/versions-and-sources',
                component: ComponentCreator('/about-this-documentation/versions-and-sources', '3a4'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/architecture/architecture',
                component: ComponentCreator('/architecture/architecture', 'ad7'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/architecture/enterprise-integration',
                component: ComponentCreator('/architecture/enterprise-integration', 'ebd'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/architecture/overview',
                component: ComponentCreator('/architecture/overview', 'fba'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/deploy-business-domains',
                component: ComponentCreator('/business-domains/deploy-business-domains', '59f'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/domain-architecture',
                component: ComponentCreator('/business-domains/domain-architecture', 'a27'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/finance-and-sales',
                component: ComponentCreator('/business-domains/finance-and-sales', 'aaa'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/materialized-lake-views',
                component: ComponentCreator('/business-domains/materialized-lake-views', '863'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/onelake-shortcuts',
                component: ComponentCreator('/business-domains/onelake-shortcuts', '09b'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/business-domains/overview',
                component: ComponentCreator('/business-domains/overview', 'f7a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/audit-and-examples',
                component: ComponentCreator('/data-cleansing-framework/audit-and-examples', '194'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/custom-column-splitting',
                component: ComponentCreator('/data-cleansing-framework/custom-column-splitting', 'ebb'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/data-model-reference',
                component: ComponentCreator('/data-cleansing-framework/data-model-reference', 'd41'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/overview',
                component: ComponentCreator('/data-cleansing-framework/overview', '4dc'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/reporting',
                component: ComponentCreator('/data-cleansing-framework/reporting', '172'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-cleansing-framework/rules-and-functions',
                component: ComponentCreator('/data-cleansing-framework/rules-and-functions', '983'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-observability/logging-and-auditing',
                component: ComponentCreator('/data-observability/logging-and-auditing', '173'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-observability/overview',
                component: ComponentCreator('/data-observability/overview', 'd6d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-observability/reporting',
                component: ComponentCreator('/data-observability/reporting', '6bd'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/audit-and-examples',
                component: ComponentCreator('/data-quality-framework/audit-and-examples', '290'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/configure-rules',
                component: ComponentCreator('/data-quality-framework/configure-rules', '6d0'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/data-model-reference',
                component: ComponentCreator('/data-quality-framework/data-model-reference', '80c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/overview',
                component: ComponentCreator('/data-quality-framework/overview', '1a7'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/reporting',
                component: ComponentCreator('/data-quality-framework/reporting', 'fbf'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/data-quality-framework/rules-and-severity',
                component: ComponentCreator('/data-quality-framework/rules-and-severity', '654'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/deployment-and-configuration/deploy',
                component: ComponentCreator('/deployment-and-configuration/deploy', 'd97'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/deployment-and-configuration/overview',
                component: ComponentCreator('/deployment-and-configuration/overview', '426'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/deployment-and-configuration/upgrade-the-framework',
                component: ComponentCreator('/deployment-and-configuration/upgrade-the-framework', 'a2c'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/deployment-and-configuration/variable-libraries',
                component: ComponentCreator('/deployment-and-configuration/variable-libraries', 'b70'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/faq/customizations-and-upgrades',
                component: ComponentCreator('/faq/customizations-and-upgrades', '564'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/faq/overview',
                component: ComponentCreator('/faq/overview', 'b63'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/faq/sources-and-loading',
                component: ComponentCreator('/faq/sources-and-loading', 'c14'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/faq/troubleshooting',
                component: ComponentCreator('/faq/troubleshooting', 'dff'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/getting-started/overview',
                component: ComponentCreator('/getting-started/overview', 'ef9'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/getting-started/videos',
                component: ComponentCreator('/getting-started/videos', 'd4e'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/getting-started/why-fmd',
                component: ComponentCreator('/getting-started/why-fmd', '288'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/index',
                component: ComponentCreator('/index', 'b69'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/add-an-entity',
                component: ComponentCreator('/metadata-and-onboarding/add-an-entity', '621'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/bulk-onboarding',
                component: ComponentCreator('/metadata-and-onboarding/bulk-onboarding', '442'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/custom-extraction-notebooks',
                component: ComponentCreator('/metadata-and-onboarding/custom-extraction-notebooks', 'd86'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/data-model',
                component: ComponentCreator('/metadata-and-onboarding/data-model', 'bbd'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/onelake-tables',
                component: ComponentCreator('/metadata-and-onboarding/onelake-tables', 'b28'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/overview',
                component: ComponentCreator('/metadata-and-onboarding/overview', 'b89'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/schedule-the-load',
                component: ComponentCreator('/metadata-and-onboarding/schedule-the-load', '883'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/metadata-and-onboarding/supported-sources',
                component: ComponentCreator('/metadata-and-onboarding/supported-sources', '01d'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/operations/diagnose-a-failed-load',
                component: ComponentCreator('/operations/diagnose-a-failed-load', '983'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/operations/operator-cheat-sheet',
                component: ComponentCreator('/operations/operator-cheat-sheet', 'f2a'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/operations/overview',
                component: ComponentCreator('/operations/overview', '243'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/operations/run-fmd-in-production',
                component: ComponentCreator('/operations/run-fmd-in-production', '420'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/full-and-incremental-loads',
                component: ComponentCreator('/pipelines-and-notebooks/full-and-incremental-loads', '327'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/load-flow',
                component: ComponentCreator('/pipelines-and-notebooks/load-flow', 'eb6'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/notebooks',
                component: ComponentCreator('/pipelines-and-notebooks/notebooks', 'd64'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/overview',
                component: ComponentCreator('/pipelines-and-notebooks/overview', 'd29'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/pipelines',
                component: ComponentCreator('/pipelines-and-notebooks/pipelines', 'a89'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/pipelines-and-notebooks/taskflow',
                component: ComponentCreator('/pipelines-and-notebooks/taskflow', '2d9'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/schedule-groups/overview',
                component: ComponentCreator('/schedule-groups/overview', 'd95'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/schedule-groups/schedule-groups',
                component: ComponentCreator('/schedule-groups/schedule-groups', '7ed'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/add-a-sql-source',
                component: ComponentCreator('/tutorials/add-a-sql-source', '2f5'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/custom-extraction-notebook',
                component: ComponentCreator('/tutorials/custom-extraction-notebook', '3ec'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/ingest-a-table',
                component: ComponentCreator('/tutorials/ingest-a-table', '5db'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/load-a-csv',
                component: ComponentCreator('/tutorials/load-a-csv', '2e9'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/overview',
                component: ComponentCreator('/tutorials/overview', 'fa3'),
                exact: true,
                sidebar: "tutorialSidebar"
              },
              {
                path: '/tutorials/tutorial',
                component: ComponentCreator('/tutorials/tutorial', 'd9a'),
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
    path: '*',
    component: ComponentCreator('*'),
  },
];
