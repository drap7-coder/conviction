/**
 * Public product copy — describe IQBulls as it ships today.
 * Keep marketing, About, Q&A, and JSON-LD aligned here.
 */

export const PRODUCT_ONE_LINER = "Read for free. Follow a company to start your personal brief.";
export const PRODUCT_ABOUT_LEDE = "Catch up on world events, understand the markets and see what changed for the companies you follow.";
export const PRODUCT_SURFACES = [
  {name:"Home",href:"/",blurb:"Start with general news, switch to Finance or make For You your default."},
  {name:"For You",href:"/for-you",blurb:"See recent reports on your holdings and watchlist. Mark articles as read on this browser."},
  {name:"Finance",href:"/finance",blurb:"Read the market brief and explore the day’s moves."},
  {name:"News Explorer",href:"/news",blurb:"Browse world and business reporting, compare sources or filter for official releases."},
  {name:"Markets",href:"/pulse",blurb:"Explore indexes, sectors, movers and global markets."},
  {name:"Portfolio",href:"/portfolio",blurb:"Track holdings, review concentration and practice with a fictional portfolio."},
  {name:"Watchlist",href:"/portfolio?view=watchlist",blurb:"Follow prices without entering shares."},
  {name:"Retirement",href:"/retirement",blurb:"Explore a projected balance or model how a contribution changes your mix."},
  {name:"Crowd",href:"/crowd",blurb:"Compare fictional campus portfolios."},
];

export type FaqItem = {
  question: string;
  answer: string;
};

/** Q&A for the FAQ page and FAQPage JSON-LD. */
export const PRODUCT_FAQ: FaqItem[] = [
  {
    question: "What is IQBulls?",
    answer:
      "IQBulls brings general news, market research and your personal company brief together. Choose General, Finance or For You on Home. Use the Make my home control to save an edition on this browser.",
  },
  {
    question: "What is new in For You?",
    answer: "The brief checks reports from the last 48 hours, starting with holdings. It shows up to three reports. New means you haven’t seen that headline in this browser’s recent briefs. Missing coverage is flagged. Marking a report as read is optional and reversible.",
  },
  {
    question: "Where is Pulse?",
    answer: "Open Markets. Overview covers U.S. indexes, commodities and sectors. Choose Movers, Crypto or Intl to see the other boards.",
  },
  {
    question: "How is Watchlist different from Portfolio?",
    answer: "Holdings tracks shares you own. Watchlist follows companies without a share count. Both feed For You. Practice uses fictional balances.",
  },
  {
    question: "What is Study Mode on Portfolio?",
    answer:
      "Study Mode shows sample allocation templates (like Three-Fund or 60/40) with design briefs and target weights so you can compare ideas against your live book. It is educational, not a trade.",
  },
  {
    question: "Where does the market data come from?",
    answer:
      "Live quotes and charts come from public market feeds (including Yahoo Finance). Catalyst news uses public RSS and related sources. Some panels can be empty when a source is delayed or blocked.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can use IQBulls as a guest — watchlist and portfolio stay in your browser. Sign in with Google if you want the same lists synced across devices.",
  },
  {
    question: "Is IQBulls investment advice?",
    answer:
      "No. IQBulls is a research and organization tool, not a brokerage or adviser. Quotes, briefs, and portfolio fit are informational. You are responsible for your own decisions.",
  },
  {
    question: "What is Crowd?",
    answer:
      "Crowd is campus head-to-head, community standings, and your My Pick — equal-weight returns on a $100,000 book per player. It is competitive fun, not advice, and it never shows who owns what.",
  },
];
