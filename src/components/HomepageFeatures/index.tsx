import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  icon: string;
  to: string;
  description: ReactNode;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Dynamic Pipelines',
    icon: '⚡',
    to: '/architecture/architecture',
    description: (
      <>
        Automatically adjusts pipeline execution based on metadata — ideal for
        large-scale, multi-source Landing Zone, Bronze, and Silver ingestion.
      </>
    ),
  },
  {
    title: 'Scalable & Extensible',
    icon: '🧩',
    to: '/architecture/architecture',
    description: (
      <>
        A modular architecture that separates data, code, and orchestration,
        allowing custom logic and new transformations without breaking
        existing workloads.
      </>
    ),
  },
  {
    title: 'Governance & Observability',
    icon: '📊',
    to: '/data-observability/overview',
    description: (
      <>
        Track rows processed, load statuses, timestamps, and operational
        metrics through centralized metadata and logging in the Fabric SQL
        Database.
      </>
    ),
  },
  {
    title: 'Data Cleansing',
    icon: '🧹',
    to: '/data-cleansing-framework/overview',
    description: (
      <>
        Metadata-defined cleansing rules on Bronze and Silver entities — trim,
        fill nulls, parse dates or register your own functions — with every
        execution audited.
      </>
    ),
  },
  {
    title: 'Data Quality',
    icon: '✅',
    to: '/data-quality-framework/overview',
    description: (
      <>
        Validate Silver data with configurable rules. Warn, quarantine failing
        rows or stop the load, backed by an audit trail and a Power BI report.
      </>
    ),
  },
  {
    title: 'Business Domains',
    icon: '🏢',
    to: '/business-domains/overview',
    description: (
      <>
        Domain-owned Gold, code, semantic and reporting workspaces on top of
        shared Silver, so teams such as Finance and Sales build independently.
      </>
    ),
  },
];

function Feature({title, icon, to, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <span className={styles.featureIcon} role="img" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">
          <Link to={to}>{title}</Link>
        </Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
