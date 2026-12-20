import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import styles from "../legal.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "How IQBulls handles account, watchlist, and portfolio data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>Your data</span>
        <h1>Privacy</h1>
        <p>
          IQBulls collects only what it needs to sign you in, sync the lists you choose,
          and run the product.
        </p>
        <span className={styles.updated}>Updated December 20, 2026</span>
      </header>

      <section className={styles.section}>
        <h2>What stays on this device</h2>
        <p>Your default edition and recent seen and read story identifiers are stored in this browser. They are not synced to your account. Clearing site data removes them and any guest lists stored here.</p>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Product analytics:</strong> page visits and milestones such as opening
            Movers, creating a brief, exploring a scenario, responding to a pricing survey, submitting a search, and adding your first holding. Milestones are stored
            as daily aggregate counts in our database. We use Vercel Web Analytics for page
            visits without attaching search terms, tickers, share counts, cost, or account
            details to events. Query strings and company symbols are removed from analytics
            URLs. Your priority company stays in this browser. We use browser dates to count visits and group morning activity by first morning date. Analytics receives the date and milestone only. A local flag hides the survey after you respond; it is not
            a personal identifier. We honor your browser’s Do Not Track setting.
          </li>
          <li>
            <strong>Google account basics:</strong> your name, email address, profile image,
            and Google account identifier when you choose to sign in.
          </li>
          <li>
            <strong>Your lists:</strong> the tickers and position details you add to your
            watchlist or portfolio.
          </li>
          <li>
            <strong>Essential technical data:</strong> session cookies and limited service
            logs used to keep the app secure and reliable.
          </li>
          <li>
            <strong>Daily sentiment:</strong> bullish or bearish votes, plus a one-way,
            day-specific identifier used to limit duplicate voting. IQBulls does not store
            the raw network address with the vote.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>How we use it</h2>
        <p>
          We use this information to authenticate you, sync your watchlist and portfolio
          across devices, aggregate daily market sentiment, protect the service, diagnose
          errors, and improve IQBulls. We do not sell your personal information or use your
          Google data for advertising.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Where it lives</h2>
        <p>
          Signed-in watchlists, portfolios, and account records are stored in Neon Postgres.
          IQBulls is hosted on Vercel, and Google provides sign-in. Guest data remains in
          your browser unless you choose to sign in and sync it. IQBulls never receives
          your Google password.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Sharing and retention</h2>
        <p>
          We share data only with service providers that operate IQBulls, when required by
          law, or to protect the service and its users. We retain account data while your
          account is active and as reasonably necessary for security, legal, and operational
          purposes.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Your choices</h2>
        <p>
          You can use IQBulls in guest mode, edit or remove synced tickers from Manage,
          and sign out at any time. To request access to or deletion of your account data,
          email <a href="mailto:nathandrapkin@gmail.com">nathandrapkin@gmail.com</a>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Updates</h2>
        <p>
          We may update this policy as the product changes. The effective date above will be
          revised when that happens. IQBulls is not directed to children under 13.
        </p>
      </section>

      <nav className={styles.links} aria-label="Legal and product links">
        <Link href="/terms">Terms</Link>
        <Link href="/">Back to IQBulls</Link>
      </nav>
    </main>
  );
}
