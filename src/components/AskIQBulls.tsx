"use client";

import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ExternalLink, MessageCircle, Sparkles, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";

type AskSource = {
  label: string;
  href: string;
  external?: boolean;
};

type AskResponse = {
  answer: string;
  asOf: string;
  mode: "ai" | "market-context";
  sources: AskSource[];
};

const SUPPORTED_PATHS = new Set(["/", "/for-you", "/finance", "/pulse", "/portfolio", "/retirement", "/news"]);

function isSupportedPath(pathname: string) {
  return SUPPORTED_PATHS.has(pathname) || pathname.startsWith("/companies/");
}

function pageLabel(pathname: string) {
  if (pathname === "/" || pathname === "/finance") return "today's market brief";
  if (pathname === "/pulse") return "the live market";
  if (pathname === "/portfolio") return "portfolio risk";
  if (pathname === "/retirement") return "retirement planning";
  if (pathname === "/news") return "today's market news";
  const ticker = pathname.match(/^\/companies\/([^/]+)/)?.[1];
  return ticker ? decodeURIComponent(ticker).toUpperCase() : "the market";
}

function promptsFor(pathname: string): string[] {
  if (pathname === "/pulse") return ["What is driving markets?", "Which areas are leading?"];
  if (pathname === "/portfolio") return ["How do higher rates affect a portfolio?", "What concentration risks matter?"];
  if (pathname === "/retirement") return ["What changes a retirement forecast most?", "How should I think about inflation?"];
  if (pathname === "/news") return ["What matters most today?", "Which stories could move markets?"];
  const ticker = pathname.match(/^\/companies\/([^/]+)/)?.[1];
  if (ticker) {
    const symbol = decodeURIComponent(ticker).toUpperCase();
    return [`Why is ${symbol} moving?`, `What could move ${symbol} next?`];
  }
  return ["Why is tech moving?", "What should I watch next?"];
}

export function AskIQBulls() {
  const pathname = usePathname();
  const panelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const examples = useMemo(() => promptsFor(pathname), [pathname]);
  const visible = isSupportedPath(pathname);
  const [launcher,setLauncher] = useState<HTMLElement|null>(null);
  const [expanded,setExpanded] = useState(false);
  useEffect(()=>setLauncher(document.getElementById("ask-launcher")),[]);
  useEffect(()=>{ if (expanded) inputRef.current?.focus(); },[expanded]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!visible) return null;

  async function ask(nextQuestion: string) {
    const cleaned = nextQuestion.trim();
    if (!cleaned || loading) return;
    setQuestion(cleaned);
    setSubmittedQuestion(cleaned);
    setResponse(null);
    setError("");
    setOpen(true);
    setLoading(true);
    try {
      const result = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleaned, pathname }),
      });
      const payload = await result.json() as AskResponse & { error?: string };
      if (!result.ok) throw new Error(payload.error || "IQBulls could not answer that question.");
      setResponse(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "IQBulls could not answer that question.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <>
      {launcher && createPortal(<button type="button" className="ask-launch" aria-label="Ask IQBulls"
        aria-expanded={expanded} aria-controls="ask-questions" onClick={()=>setExpanded(!expanded)}>
        <Sparkles size={16} aria-hidden="true"/> Ask
      </button>,launcher)}
      <section id="ask-questions" hidden={!expanded} className="ask-iqbulls" aria-label="Ask IQBulls"
        onKeyDown={e=>{if(e.key==="Escape"){setExpanded(false);launcher?.querySelector("button")?.focus()}}}>
        <form className="ask-iqbulls-form" onSubmit={submit}>
          <span className="ask-iqbulls-mark" aria-hidden="true"><Sparkles size={16} /></span>
          <label className="ask-iqbulls-label" htmlFor={`${panelId}-input`}>Ask IQBulls</label>
          <input
            ref={inputRef}
            id={`${panelId}-input`}
            value={question}
            onChange={(event) => setQuestion(event.target.value.slice(0, 300))}
            placeholder={`Ask about ${pageLabel(pathname)}…`}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button className="ask-iqbulls-submit" type="submit" disabled={!question.trim() || loading}>
            <span>Ask</span><ArrowUp size={15} aria-hidden="true" />
          </button>
        </form>
        <div className="ask-iqbulls-prompts" aria-label="Example questions">
          {examples.map((example) => (
            <button key={example} type="button" onClick={() => void ask(example)}>{example}</button>
          ))}
        </div>
      </section>

      {open ? (
        <div className="ask-iqbulls-layer">
          <button className="ask-iqbulls-backdrop" type="button" aria-label="Close Ask IQBulls" onClick={() => setOpen(false)} />
          <aside className="ask-iqbulls-panel" role="dialog" aria-modal="true" aria-labelledby={`${panelId}-title`}>
            <header>
              <div>
                <span><MessageCircle size={15} aria-hidden="true" /> IQBulls intelligence</span>
                <h2 id={`${panelId}-title`}>Ask IQBulls</h2>
              </div>
              <button type="button" className="ask-iqbulls-close" onClick={() => setOpen(false)} aria-label="Close answer panel"><X size={19} /></button>
            </header>
            <div className="ask-iqbulls-panel-body" aria-live="polite">
              <p className="ask-iqbulls-question">{submittedQuestion}</p>
              {loading ? (
                <div className="ask-iqbulls-thinking"><span aria-hidden="true" /><p>Reading the market context…</p></div>
              ) : error ? (
                <div className="ask-iqbulls-error"><strong>I couldn't complete that answer.</strong><p>{error}</p><button type="button" onClick={() => void ask(submittedQuestion)}>Try again</button></div>
              ) : response ? (
                <div className="ask-iqbulls-answer">
                  <p>{response.answer}</p>
                  <div className="ask-iqbulls-evidence">
                    <span>Sources and context</span>
                    <time dateTime={response.asOf}>As of {new Date(response.asOf).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</time>
                    <ul>
                      {response.sources.map((source) => (
                        <li key={`${source.href}-${source.label}`}>
                          {source.external ? (
                            <a href={source.href} target="_blank" rel="noreferrer">{source.label}<ExternalLink size={12} aria-hidden="true" /></a>
                          ) : <Link href={source.href}>{source.label}</Link>}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="ask-iqbulls-disclaimer">Educational market context, not personalized investment advice.</p>
                </div>
              ) : null}
            </div>
            <form className="ask-iqbulls-followup" onSubmit={submit}>
              <input value={question} onChange={(event) => setQuestion(event.target.value.slice(0, 300))} aria-label="Ask a follow-up question" placeholder="Ask a follow-up…" />
              <button type="submit" disabled={!question.trim() || loading} aria-label="Send question"><ArrowUp size={16} /></button>
            </form>
          </aside>
        </div>
      ) : null}
    </>
  );
}
