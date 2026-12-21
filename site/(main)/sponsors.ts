import awsLogo from "./logos/aws.svg";
import databricksLogo from "./logos/databricks.svg";
import edbLogo from "./logos/edb.svg";
import microsoftLogo from "./logos/microsoft.svg";
import pganalyzeLogo from "./logos/pganalyze.svg";
import planetscaleLogo from "./logos/planetscale.svg";

export type Sponsor = {
  name: string;
  url: string;
  logo: string;
  description?: string;
};

export type SponsorList = Record<"gold" | "silver" | "bronze", Sponsor[]>;

// Add confirmed sponsors here; both the home and sponsor pages use this list.
// Import logo files from ./logos/ so their URLs also work under a base path.
export const SPONSORS: SponsorList = {
  gold: [
    {
      name: "Microsoft",
      url: "https://aka.ms/pg-at-microsoft",
      logo: microsoftLogo,
      description:
        "At Microsoft, our Postgres team is focused on advancing Postgres—by contributing to open source; by offering Azure Database for PostgreSQL and Azure HorizonDB; by growing the ecosystem with Citus, Patroni, and VS Code; and by supporting the community, including PGCA, Talking Postgres, and POSETTE.",
    },
    {
      name: "EDB",
      description:
        "Data, governance, agents, and control on one sovereign system. EDB Postgres AI brings AI to where your data already lives, so you can run transactional, analytical, and agentic AI at scale. No ETL. No silos.",
      logo: edbLogo,
      url: "https://enterprisedb.com",
    },
    {
      name: "Amazon Web Services",
      description:
        "Amazon Web Services (AWS) is the world's most comprehensive & broadly adopted cloud provider, with 200+ fully featured services spanning over 35 geographic regions. With many solutions built for & around PostgreSQL, we strive to be a leading employer & contributor within the PostgreSQL community.",
      logo: awsLogo,
      url: "https://aws.amazon.com",
    },
    {
      name: "PlanetScale",
      description:
        "PlanetScale brings you the fastest databases in the cloud, built for speed and reliability. For workloads that outgrow a single node, Vitess and Neki, our sharded MySQL and Postgres products, add horizontal scaling, online schema changes, no-downtime upgrades, built-in connection pooling, and more.",
      logo: planetscaleLogo,
      url: "https://planetscale.com",
    },
    {
      name: "Databricks",
      description:
        "Databricks is the Data and AI company. More than 20,000 organizations worldwide rely on the Databricks Platform to build and scale data and AI apps, analytics and agents. Databricks offers a unified platform that includes Genie, Lakebase, Agent Bricks, Lakeflow, Lakehouse, and Unity Catalog.",
      logo: databricksLogo,
      url: " https://www.databricks.com",
    },
  ],
  silver: [
    {
      name: "pganalyze",
      url: "https://pganalyze.com/",
      logo: pganalyzeLogo,
    },
  ],
  bronze: [],
};
