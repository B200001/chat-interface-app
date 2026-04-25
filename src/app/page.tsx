"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔌 API DATA FUNCTIONS
// Replace these with real API calls when backend endpoints are ready.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/** Fetch all portfolios for the left sidebar list */
async function fetchPortfolios(): Promise<Portfolio[]> {
  return [
    { id: "1", name: "Rahul Sharma", type: "diversified", returnPct: 15.8 },
    { id: "2", name: "Priya Patel", type: "sector_concentrated", returnPct: 13.7 },
    { id: "3", name: "Arun Krishnamurthy", type: "conservative", returnPct: 17.9 },
  ];
}

/** Fetch summary stats for one portfolio (right sidebar top section) */
async function fetchPortfolioSummary(portfolioId: string): Promise<PortfolioSummary> {
  const map: Record<string, PortfolioSummary> = {
    "1": {
      name: "Rahul Sharma",
      description: "diversified · 8 stocks · 4 funds",
      value: "₹28.76 L",
      dayPnlAbs: "−₹12,785",
      dayPnlPct: "−0.44%",
      dayPnlSign: "negative",
      overallAbs: "+₹2.92 L",
      overallPct: "+11.32%",
      overallSign: "positive",
    },
    "2": {
      name: "Priya Patel",
      description: "sector_concentrated · 10 stocks · 2 funds",
      value: "₹19.43 L",
      dayPnlAbs: "+₹8,220",
      dayPnlPct: "+0.42%",
      dayPnlSign: "positive",
      overallAbs: "+₹1.84 L",
      overallPct: "+10.46%",
      overallSign: "positive",
    },
    "3": {
      name: "Arun Krishnamurthy",
      description: "conservative · 5 stocks · 6 funds",
      value: "₹34.18 L",
      dayPnlAbs: "−₹4,110",
      dayPnlPct: "−0.12%",
      dayPnlSign: "negative",
      overallAbs: "+₹3.58 L",
      overallPct: "+11.70%",
      overallSign: "positive",
    },
  };
  return map[portfolioId] || map["1"];
}

/** Fetch sector allocation for one portfolio */
async function fetchSectorAllocation(portfolioId: string): Promise<SectorSlice[]> {
  const data: Record<string, SectorSlice[]> = {
    "1": [
      { name: "Diversified Mf", pct: 61.9, color: "#3b82f6" },
      { name: "Information Technology", pct: 13.0, color: "#6366f1" },
      { name: "Energy", pct: 6.0, color: "#f59e0b" },
      { name: "Banking", pct: 5.4, color: "#10b981" },
      { name: "Infrastructure", pct: 3.6, color: "#8b5cf6" },
      { name: "Pharmaceuticals", pct: 3.5, color: "#ec4899" },
    ],
    "2": [
      { name: "Information Technology", pct: 38.4, color: "#6366f1" },
      { name: "Banking", pct: 26.2, color: "#10b981" },
      { name: "Energy", pct: 17.1, color: "#f59e0b" },
      { name: "FMCG", pct: 9.8, color: "#ec4899" },
      { name: "Cash", pct: 8.5, color: "#6b7280" },
    ],
    "3": [
      { name: "Diversified Mf", pct: 72.3, color: "#3b82f6" },
      { name: "Banking", pct: 8.1, color: "#10b981" },
      { name: "Pharmaceuticals", pct: 7.5, color: "#ec4899" },
      { name: "IT", pct: 6.4, color: "#6366f1" },
      { name: "Energy", pct: 5.7, color: "#f59e0b" },
    ],
  };
  return data[portfolioId] || data["1"];
}

/** Fetch top holdings for one portfolio */
async function fetchHoldings(portfolioId: string): Promise<Holding[]> {
  const data: Record<string, Holding[]> = {
    "1": [
      { symbol: "TCS", sector: "Information Technology · 7.2%", dayChange: 1.81, value: "2.06 L" },
      { symbol: "RELIANCE", sector: "Energy · 6.0%", dayChange: -1.36, value: "1.71 L" },
      { symbol: "INFY", sector: "Information Technology · 5.8%", dayChange: 1.97, value: "1.68 L" },
      { symbol: "HDFCBANK", sector: "Banking · 5.4%", dayChange: -3.51, value: "1.54 L" },
      { symbol: "LT", sector: "Infrastructure · 3.6%", dayChange: -0.9, value: "1.03 L" },
      { symbol: "SUNPHARMA", sector: "Pharmaceuticals · 3.5%", dayChange: 1.67, value: "99,664" },
    ],
    "2": [
      { symbol: "ICICIBANK", sector: "Banking · 10.4%", dayChange: 0.89, value: "2.42 L" },
      { symbol: "SBIN", sector: "Banking · 8.9%", dayChange: -0.41, value: "2.03 L" },
      { symbol: "TCS", sector: "Information Technology · 8.7%", dayChange: 1.81, value: "2.01 L" },
      { symbol: "INFY", sector: "Information Technology · 7.8%", dayChange: 1.97, value: "1.82 L" },
      { symbol: "RELIANCE", sector: "Energy · 7.2%", dayChange: -1.36, value: "1.76 L" },
      { symbol: "ITC", sector: "FMCG · 6.3%", dayChange: 0.55, value: "1.41 L" },
    ],
    "3": [
      { symbol: "HDFCBANK", sector: "Banking · 4.1%", dayChange: -3.51, value: "1.18 L" },
      { symbol: "SUNPHARMA", sector: "Pharmaceuticals · 3.7%", dayChange: 1.67, value: "1.06 L" },
      { symbol: "INFY", sector: "IT · 3.2%", dayChange: 1.97, value: "94,530" },
      { symbol: "NTPC", sector: "Energy · 3.1%", dayChange: -0.42, value: "90,110" },
      { symbol: "TCS", sector: "IT · 3.2%", dayChange: 1.81, value: "88,200" },
    ],
  };
  return data[portfolioId] || data["1"];
}

/** Fetch latest market signals / news */
async function fetchSignals(portfolioId: string): Promise<Signal[]> {
  const common: Signal[] = [
    {
      sentiment: "POSITIVE",
      source: "Economic Times",
      headline: "Infosys Wins $1.5 Billion Deal with Major European Bank",
    },
    {
      sentiment: "NEGATIVE",
      source: "Business Standard",
      headline: "HDFC Bank Reports Mixed Q4 Results, Deposit Growth Concerns Weigh on Stock",
    },
    {
      sentiment: "POSITIVE",
      source: "Reuters",
      headline: "Sun Pharma Receives USFDA Approval for Generic Cancer Drug",
    },
  ];

  if (portfolioId === "2") {
    return [
      {
        sentiment: "POSITIVE",
        source: "Mint",
        headline: "Banking Heavyweights Lift Nifty Financials Amid Stable Credit Growth",
      },
      ...common.slice(1),
    ];
  }

  if (portfolioId === "3") {
    return [
      {
        sentiment: "NEGATIVE",
        source: "Moneycontrol",
        headline: "Defensive Rally Pauses as Profit Booking Emerges in Large Caps",
      },
      ...common.slice(1),
    ];
  }

  return common;
}

/** Fetch chat history threads (left sidebar) */
async function fetchThreads(): Promise<Thread[]> {
  return [
    { id: "t1", title: "how is my portfolio doing?", time: "Today · 11:12" },
    { id: "t2", title: "any risks in banking allocation?", time: "Today · 10:04" },
    { id: "t3", title: "show top movers this week", time: "Yesterday · 18:26" },
  ];
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Types
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface Portfolio {
  id: string;
  name: string;
  type: string;
  returnPct: number;
}
interface PortfolioSummary {
  name: string;
  description: string;
  value: string;
  dayPnlAbs: string;
  dayPnlPct: string;
  dayPnlSign: "positive" | "negative";
  overallAbs: string;
  overallPct: string;
  overallSign: "positive" | "negative";
}
interface SectorSlice {
  name: string;
  pct: number;
  color: string;
}
interface Holding {
  symbol: string;
  sector: string;
  dayChange: number;
  value: string;
}
interface Signal {
  sentiment: "POSITIVE" | "NEGATIVE";
  source: string;
  headline: string;
}
interface Thread {
  id: string;
  title: string;
  time: string;
}
interface Message {
  role: "user" | "assistant";
  content: string;
  followUps?: string[];
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Helpers
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function genSessionId() {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function parseFollowUps(text: string): { content: string; followUps: string[] } {
  const marker = "__FOLLOW_UPS__:";
  const idx = text.indexOf(marker);
  if (idx === -1) return { content: text, followUps: [] };
  const before = text.slice(0, idx).trimEnd();
  const jsonPart = text.slice(idx + marker.length).trim();
  try {
    const parsed = JSON.parse(jsonPart);
    if (Array.isArray(parsed)) return { content: before, followUps: parsed as string[] };
  } catch { /* still streaming */ }
  return { content: text, followUps: [] };
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Skeleton / Loading primitives
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded animate-pulse ${className}`}
      style={{ background: "rgba(255,255,255,0.05)" }}
    />
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Markdown renderer
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-2.5 last:mb-0 leading-relaxed text-[13px]" style={{ color: "#b0b8c8" }}>{children}</p>,
        h1: ({ children }) => <h1 className="text-sm font-semibold text-white mb-2 mt-4 first:mt-0">{children}</h1>,
        h2: ({ children }) => <h2 className="text-[13px] font-semibold text-white mb-1.5 mt-3 first:mt-0">{children}</h2>,
        h3: ({ children }) => <h3 className="text-[10px] font-semibold uppercase tracking-widest mb-1.5 mt-3 first:mt-0" style={{ color: "#6b7280" }}>{children}</h3>,
        strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
        ul: ({ children }) => <ul className="mb-2.5 last:mb-0 space-y-1.5">{children}</ul>,
        ol: ({ children }) => <ol className="mb-2.5 last:mb-0 space-y-1.5 list-decimal list-inside">{children}</ol>,
        li: ({ children }) => (
          <li className="flex items-start gap-2 text-[13px]" style={{ color: "#b0b8c8" }}>
            <span className="mt-[7px] w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#374151" }} />
            <span className="flex-1">{children}</span>
          </li>
        ),
        hr: () => <hr className="my-3" style={{ borderColor: "rgba(255,255,255,0.07)" }} />,
        code: ({ children, className }) => {
          if (className?.includes("language-")) return (
            <pre className="rounded-lg px-4 py-3 overflow-x-auto text-xs font-mono mb-2.5" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <code>{children}</code>
            </pre>
          );
          return <code className="px-1.5 py-0.5 rounded text-xs font-mono" style={{ background: "rgba(255,255,255,0.08)", color: "#93c5fd" }}>{children}</code>;
        },
        blockquote: ({ children }) => (
          <blockquote className="pl-3 my-2 italic text-[12px]" style={{ borderLeft: "2px solid rgba(59,130,246,0.5)", color: "#6b7280" }}>{children}</blockquote>
        ),
        table: ({ children }) => (
          <div className="my-3 overflow-x-auto rounded-lg" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
            <table className="min-w-full text-xs border-collapse">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead style={{ background: "rgba(255,255,255,0.04)" }}>{children}</thead>,
        tbody: ({ children }) => <tbody style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>{children}</tbody>,
        tr: ({ children }) => <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{children}</tr>,
        th: ({ children }) => <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: "#4b5563" }}>{children}</th>,
        td: ({ children }) => <td className="px-3 py-2 whitespace-nowrap font-mono text-[12px]" style={{ color: "#9ca3af" }}>{children}</td>,
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Icons
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const IconSun = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0z" />
  </svg>
);
const IconShare = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185z" />
  </svg>
);
const IconExport = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);
const IconDots = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0zM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0zM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0z" />
  </svg>
);
const IconSettings = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
  </svg>
);
const IconChevronRight = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);
const IconClose = () => (
  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Main Page
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function Home() {
  // ── Chat state ───────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionId] = useState(genSessionId);
  const [userId] = useState("11");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Left sidebar state ────────────────────────────────────────────────────
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activePortId, setActivePortId] = useState<string>("");
  const [loadingLeft, setLoadingLeft] = useState(true);

  // ── Right sidebar state ───────────────────────────────────────────────────
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [sectors, setSectors] = useState<SectorSlice[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loadingRight, setLoadingRight] = useState(false);

  // ── Load left sidebar on mount ────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoadingLeft(true);
      try {
        const [ports, thds] = await Promise.all([fetchPortfolios(), fetchThreads()]);
        setPortfolios(ports);
        setThreads(thds);
        if (ports.length > 0) setActivePortId(ports[0].id);
      } finally {
        setLoadingLeft(false);
      }
    })();
  }, []);

  // ── Load right sidebar whenever active portfolio changes ──────────────────
  useEffect(() => {
    if (!activePortId) return;
    (async () => {
      setLoadingRight(true);
      setSummary(null);
      setSectors([]);
      setHoldings([]);
      setSignals([]);
      try {
        const [sum, secs, holds, sigs] = await Promise.all([
          fetchPortfolioSummary(activePortId),
          fetchSectorAllocation(activePortId),
          fetchHoldings(activePortId),
          fetchSignals(activePortId),
        ]);
        setSummary(sum);
        setSectors(secs);
        setHoldings(holds);
        setSignals(sigs);
      } finally {
        setLoadingRight(false);
      }
    })();
  }, [activePortId]);

  // ── Scroll to bottom on new messages ─────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);
  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // ── Send message ──────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setMessages(prev => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setIsStreaming(true);
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, session_id: sessionId, user_id: userId }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No body");
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const { content, followUps } = parseFollowUps(accumulated);
        setMessages(prev => {
          const u = [...prev];
          u[u.length - 1] = { role: "assistant", content, followUps };
          return u;
        });
      }
      const { content, followUps } = parseFollowUps(accumulated);
      setMessages(prev => {
        const u = [...prev];
        u[u.length - 1] = { role: "assistant", content, followUps };
        return u;
      });
    } catch {
      setMessages(prev => {
        const u = [...prev];
        u[u.length - 1] = { role: "assistant", content: "Something went wrong. Please try again." };
        return u;
      });
    } finally {
      setIsStreaming(false);
    }
  }, [isStreaming, sessionId, userId]);

  const handleSubmit = (e: FormEvent) => { e.preventDefault(); sendMessage(input); };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const activePort = portfolios.find(p => p.id === activePortId);

  /** Fetch all portfolios for the left sidebar list */
  async function fetchPortfolios(): Promise<Portfolio[]> {
    return [
      { id: "1", name: "Rahul Sharma", type: "diversified", returnPct: 15.8 },
      { id: "2", name: "Priya Patel", type: "sector_concentrated", returnPct: 13.7 },
      { id: "3", name: "Arun Krishnamurthy", type: "conservative", returnPct: 17.9 },
    ];
  }

  /** Fetch summary stats for one portfolio (right sidebar top section) */
  async function fetchPortfolioSummary(portfolioId: string): Promise<PortfolioSummary> {
    const map: Record<string, PortfolioSummary> = {
      "1": {
        name: "Rahul Sharma",
        description: "diversified · 8 stocks · 4 funds",
        value: "₹28.76 L",
        dayPnlAbs: "−₹12,785",
        dayPnlPct: "−0.44%",
        dayPnlSign: "negative",
        overallAbs: "+₹2.92 L",
        overallPct: "+11.32%",
        overallSign: "positive",
      },
      "2": {
        name: "Priya Patel",
        description: "sector_concentrated · 10 stocks · 2 funds",
        value: "₹19.43 L",
        dayPnlAbs: "+₹8,220",
        dayPnlPct: "+0.42%",
        dayPnlSign: "positive",
        overallAbs: "+₹1.84 L",
        overallPct: "+10.46%",
        overallSign: "positive",
      },
      "3": {
        name: "Arun Krishnamurthy",
        description: "conservative · 5 stocks · 6 funds",
        value: "₹34.18 L",
        dayPnlAbs: "−₹4,110",
        dayPnlPct: "−0.12%",
        dayPnlSign: "negative",
        overallAbs: "+₹3.58 L",
        overallPct: "+11.70%",
        overallSign: "positive",
      },
    };
    return map[portfolioId] || map["1"];
  }

  /** Fetch sector allocation for one portfolio */
  async function fetchSectorAllocation(portfolioId: string): Promise<SectorSlice[]> {
    const data: Record<string, SectorSlice[]> = {
      "1": [
        { name: "Diversified Mf", pct: 61.9, color: "#3b82f6" },
        { name: "Information Technology", pct: 13.0, color: "#6366f1" },
        { name: "Energy", pct: 6.0, color: "#f59e0b" },
        { name: "Banking", pct: 5.4, color: "#10b981" },
        { name: "Infrastructure", pct: 3.6, color: "#8b5cf6" },
        { name: "Pharmaceuticals", pct: 3.5, color: "#ec4899" },
      ],
      "2": [
        { name: "Information Technology", pct: 38.4, color: "#6366f1" },
        { name: "Banking", pct: 26.2, color: "#10b981" },
        { name: "Energy", pct: 17.1, color: "#f59e0b" },
        { name: "FMCG", pct: 9.8, color: "#ec4899" },
        { name: "Cash", pct: 8.5, color: "#6b7280" },
      ],
      "3": [
        { name: "Diversified Mf", pct: 72.3, color: "#3b82f6" },
        { name: "Banking", pct: 8.1, color: "#10b981" },
        { name: "Pharmaceuticals", pct: 7.5, color: "#ec4899" },
        { name: "IT", pct: 6.4, color: "#6366f1" },
        { name: "Energy", pct: 5.7, color: "#f59e0b" },
      ],
    };
    return data[portfolioId] || data["1"];
  }

  /** Fetch top holdings for one portfolio */
  async function fetchHoldings(portfolioId: string): Promise<Holding[]> {
    const data: Record<string, Holding[]> = {
      "1": [
        { symbol: "TCS", sector: "Information Technology · 7.2%", dayChange: 1.81, value: "2.06 L" },
        { symbol: "RELIANCE", sector: "Energy · 6.0%", dayChange: -1.36, value: "1.71 L" },
        { symbol: "INFY", sector: "Information Technology · 5.8%", dayChange: 1.97, value: "1.68 L" },
        { symbol: "HDFCBANK", sector: "Banking · 5.4%", dayChange: -3.51, value: "1.54 L" },
        { symbol: "LT", sector: "Infrastructure · 3.6%", dayChange: -0.9, value: "1.03 L" },
        { symbol: "SUNPHARMA", sector: "Pharmaceuticals · 3.5%", dayChange: 1.67, value: "99,664" },
      ],
      "2": [
        { symbol: "ICICIBANK", sector: "Banking · 10.4%", dayChange: 0.89, value: "2.42 L" },
        { symbol: "SBIN", sector: "Banking · 8.9%", dayChange: -0.41, value: "2.03 L" },
        { symbol: "TCS", sector: "Information Technology · 8.7%", dayChange: 1.81, value: "2.01 L" },
        { symbol: "INFY", sector: "Information Technology · 7.8%", dayChange: 1.97, value: "1.82 L" },
        { symbol: "RELIANCE", sector: "Energy · 7.2%", dayChange: -1.36, value: "1.76 L" },
        { symbol: "ITC", sector: "FMCG · 6.3%", dayChange: 0.55, value: "1.41 L" },
      ],
      "3": [
        { symbol: "HDFCBANK", sector: "Banking · 4.1%", dayChange: -3.51, value: "1.18 L" },
        { symbol: "SUNPHARMA", sector: "Pharmaceuticals · 3.7%", dayChange: 1.67, value: "1.06 L" },
        { symbol: "INFY", sector: "IT · 3.2%", dayChange: 1.97, value: "94,530" },
        { symbol: "NTPC", sector: "Energy · 3.1%", dayChange: -0.42, value: "90,110" },
        { symbol: "TCS", sector: "IT · 3.2%", dayChange: 1.81, value: "88,200" },
      ],
    };
    return data[portfolioId] || data["1"];
  }

  /** Fetch latest market signals / news */
  async function fetchSignals(portfolioId: string): Promise<Signal[]> {
    const common: Signal[] = [
      {
        sentiment: "POSITIVE",
        source: "Economic Times",
        headline: "Infosys Wins $1.5 Billion Deal with Major European Bank",
      },
      {
        sentiment: "NEGATIVE",
        source: "Business Standard",
        headline: "HDFC Bank Reports Mixed Q4 Results, Deposit Growth Concerns Weigh on Stock",
      },
      {
        sentiment: "POSITIVE",
        source: "Reuters",
        headline: "Sun Pharma Receives USFDA Approval for Generic Cancer Drug",
      },
    ];

    if (portfolioId === "2") {
      return [
        {
          sentiment: "POSITIVE",
          source: "Mint",
          headline: "Banking Heavyweights Lift Nifty Financials Amid Stable Credit Growth",
        },
        ...common.slice(1),
      ];
    }

    if (portfolioId === "3") {
      return [
        {
          sentiment: "NEGATIVE",
          source: "Moneycontrol",
          headline: "Defensive Rally Pauses as Profit Booking Emerges in Large Caps",
        },
        ...common.slice(1),
      ];
    }

    return common;
  }

  /** Fetch chat history threads (left sidebar) */
  async function fetchThreads(): Promise<Thread[]> {
    return [
      { id: "t1", title: "how is my portfolio doing?", time: "Today · 11:12" },
      { id: "t2", title: "any risks in banking allocation?", time: "Today · 10:04" },
      { id: "t3", title: "show top movers this week", time: "Yesterday · 18:26" },
    ];
  }
  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen overflow-hidden text-white"
      style={{ background: "#0d0f12", fontFamily: "'DM Sans', 'Geist', system-ui, sans-serif" }}>

      {/* ══════════════════════════════════════════════════════════
          LEFT SIDEBAR
      ══════════════════════════════════════════════════════════ */}
      <aside className="w-[168px] flex-shrink-0 flex flex-col"
        style={{ borderRight: "1px solid rgba(255,255,255,0.06)", background: "#0d0f12" }}>

        {/* Advisor identity */}
        <div className="px-3 pt-4 pb-3 flex items-center gap-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold flex-shrink-0"
            style={{ background: "#1e3a5f", color: "#60a5fa" }}>A</div>
          <div className="leading-tight min-w-0">
            <div className="text-[12px] font-semibold text-white">Aarthik</div>
            <div className="text-[10px]" style={{ color: "#374151" }}>autonomous advisor</div>
          </div>
        </div>

        {/* New briefing */}
        <div className="px-3 pb-4">
          <button className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.07)", color: "#4b5563" }}>
            <div className="flex items-center gap-1.5">
              <span className="text-base leading-none">+</span>
              <span>New briefing</span>
            </div>
            <kbd className="text-[10px]" style={{ color: "#2d3748" }}>⌘K</kbd>
          </button>
        </div>

        {/* PORTFOLIOS */}
        <div className="px-3 mb-1.5">
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase" style={{ color: "#374151" }}>Portfolios</div>
        </div>
        <div className="px-2 space-y-px mb-4">
          {loadingLeft
            ? [1, 2, 3].map(n => (
              <div key={n} className="px-2 py-2">
                <Skeleton className="h-3 w-3/4 mb-1.5" />
                <Skeleton className="h-2 w-1/2" />
              </div>
            ))
            : portfolios.map(p => {
              const isActive = p.id === activePortId;
              return (
                <button key={p.id} onClick={() => setActivePortId(p.id)}
                  className="w-full text-left px-2 py-2 rounded-md transition-all"
                  style={{
                    background: isActive ? "rgba(255,255,255,0.04)" : "transparent",
                    borderLeft: `2px solid ${isActive ? "#3b82f6" : "transparent"}`,
                  }}>
                  <div className="flex items-center justify-between gap-1">
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-medium truncate" style={{ color: isActive ? "#e5e7eb" : "#6b7280" }}>{p.name}</div>
                      <div className="text-[9px] truncate mt-0.5" style={{ color: "#374151" }}>{p.type}</div>
                    </div>
                    <div className="text-[10px] font-semibold flex-shrink-0"
                      style={{ color: p.returnPct >= 0 ? "#4ade80" : "#f87171" }}>
                      {p.returnPct >= 0 ? "+" : ""}{p.returnPct}%
                    </div>
                  </div>
                </button>
              );
            })
          }
        </div>

        {/* THREADS */}
        <div className="px-3 mb-1.5 flex items-center justify-between">
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase" style={{ color: "#374151" }}>Threads</div>
          {!loadingLeft && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full"
              style={{ background: "rgba(255,255,255,0.06)", color: "#4b5563" }}>
              {threads.length}
            </span>
          )}
        </div>
        <div className="px-2 flex-1 overflow-y-auto space-y-1">
          {loadingLeft
            ? [1, 2].map(n => (
              <div key={n} className="px-2 py-2 rounded-md" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                <Skeleton className="h-2.5 w-full mb-1.5" />
                <Skeleton className="h-2 w-1/2" />
              </div>
            ))
            : threads.map(t => (
              <div key={t.id} className="group flex items-start justify-between gap-1 px-2 py-2 rounded-md"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px]" style={{ color: "#d1d5db" }}>{t.title}</div>
                  <div className="text-[9px] mt-0.5" style={{ color: "#374151" }}>{t.time}</div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5"
                  style={{ color: "#4b5563" }}>
                  <IconClose />
                </button>
              </div>
            ))
          }
        </div>

        {/* Bottom user */}
        <div className="px-3 py-3 flex items-center justify-between flex-shrink-0"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
              style={{ background: "#1f2937", color: "#9ca3af" }}>R</div>
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] truncate" style={{ color: "#d1d5db" }}>Rohan Sharma</div>
              <div className="text-[9px]" style={{ color: "#374151" }}>Mock account · INR</div>
            </div>
          </div>
          <button className="flex-shrink-0" style={{ color: "#374151" }}>
            <IconSettings />
          </button>
        </div>
      </aside>

      {/* ══════════════════════════════════════════════════════════
          MAIN CHAT
      ══════════════════════════════════════════════════════════ */}
      <main className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="flex items-center justify-between px-5 py-2.5 flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2 text-[12px]">
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#f59e0b" }} />
            <span style={{ color: "#d1d5db" }}>how is my portfolio doing?</span>
            <span style={{ color: "#2d3748" }}>·</span>
            <span style={{ color: "#4b5563" }}>{activePort?.name ?? "—"}</span>
          </div>
          <div className="flex items-center gap-0.5">
            {([["Light", IconSun], ["Share", IconShare], ["Export", IconExport]] as const).map(([label, Icon]) => (
              <button key={label}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] transition-all"
                style={{ color: "#4b5563" }}>
                <Icon />{label}
              </button>
            ))}
            <button className="px-2 py-1.5 rounded-md transition-all" style={{ color: "#4b5563" }}>
              <IconDots />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <p className="text-[13px]" style={{ color: "#374151" }}>
                Ask about news, sectors, holdings, or risks…
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i}>
              {msg.role === "user" ? (
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 mt-0.5"
                    style={{ background: "#1f2937", color: "#9ca3af" }}>
                    {userId[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-[11px] mb-1" style={{ color: "#374151" }}>You</div>
                    <div className="text-[13px] leading-relaxed" style={{ color: "#d1d5db" }}>{msg.content}</div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 mt-0.5"
                    style={{ background: "#1e3a5f", color: "#60a5fa" }}>A</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-[11px]" style={{ color: "#6b7280" }}>Aarthik</span>
                      <span style={{ color: "#2d3748" }}>·</span>
                      <span className="text-[10px]" style={{ color: "#374151" }}>sonnet-4.6</span>
                      <span style={{ color: "#2d3748" }}>·</span>
                      <span className="text-[10px]" style={{ color: "#374151" }}>traced</span>
                    </div>

                    <MarkdownMessage content={msg.content} />

                    {isStreaming && i === messages.length - 1 && (
                      <span className="inline-block w-1.5 h-4 rounded-sm animate-pulse" style={{ background: "#3b82f6" }} />
                    )}

                    {/* Follow-up buttons */}
                    {msg.followUps && msg.followUps.length > 0 && !(isStreaming && i === messages.length - 1) && (
                      <div className="mt-4 space-y-2">
                        <div className="text-[9px] font-semibold tracking-[0.12em] uppercase mb-2" style={{ color: "#374151" }}>
                          Follow-up questions
                        </div>
                        {msg.followUps.map((q, qi) => (
                          <button key={qi} onClick={() => sendMessage(q)} disabled={isStreaming}
                            className="group flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-lg transition-all disabled:opacity-40"
                            style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)", color: "#6b7280" }}>
                            <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                              style={{ background: "rgba(255,255,255,0.06)", color: "#4b5563" }}>{qi + 1}</span>
                            <span className="flex-1 text-[12px]">{q}</span>
                            <IconChevronRight />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-8 py-4 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <form onSubmit={handleSubmit}>
            <div className="rounded-xl overflow-hidden transition-all"
              style={{ border: "1px solid rgba(255,255,255,0.09)", background: "#111318" }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about news, sectors, holdings, or risks..."
                rows={1}
                autoFocus
                className="w-full bg-transparent px-4 pt-3.5 pb-2 text-[13px] resize-none focus:outline-none"
                style={{ color: "#e5e7eb", maxHeight: "160px" }}
                onInput={e => {
                  const t = e.target as HTMLTextAreaElement;
                  t.style.height = "auto";
                  t.style.height = `${Math.min(t.scrollHeight, 160)}px`;
                }}
              />
              <div className="flex items-center justify-between px-3 pb-2.5">
                <div className="flex items-center gap-2">
                  <button type="button" className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px]"
                    style={{ border: "1px solid rgba(255,255,255,0.08)", color: "#4b5563" }}>
                    <span className="text-sm leading-none">+</span> New
                  </button>
                  <button type="button" className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px]"
                    style={{ border: "1px solid rgba(255,255,255,0.08)", color: "#4b5563" }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#4ade80" }} />
                    {userId}
                  </button>
                </div>
                <button type="submit" disabled={!input.trim() || isStreaming}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all disabled:opacity-30"
                  style={{ background: "#fff", color: "#000" }}>
                  {isStreaming ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : <>Send →</>}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      {/* ══════════════════════════════════════════════════════════
          RIGHT SIDEBAR
      ══════════════════════════════════════════════════════════ */}
      <aside className="w-[256px] flex-shrink-0 flex flex-col overflow-y-auto"
        style={{ borderLeft: "1px solid rgba(255,255,255,0.06)", background: "#0d0f12" }}>

        {/* Portfolio summary */}
        <div className="px-4 pt-4 pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase mb-3" style={{ color: "#374151" }}>Active Portfolio</div>
          {loadingRight || !summary ? (
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-2.5 w-1/2" />
              <div className="mt-3 space-y-2.5">
                {[1, 2, 3].map(n => (
                  <div key={n} className="flex justify-between">
                    <Skeleton className="h-2.5 w-10" />
                    <Skeleton className="h-2.5 w-20" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="text-[13px] font-semibold text-white">{summary.name}</div>
              <div className="text-[10px] mt-0.5" style={{ color: "#374151" }}>{summary.description}</div>
              <div className="mt-3 space-y-2">
                <div className="flex items-end justify-between">
                  <span className="text-[10px]" style={{ color: "#374151" }}>Value</span>
                  <span className="text-[15px] font-semibold tracking-tight text-white">{summary.value}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px]" style={{ color: "#374151" }}>Day P&amp;L</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-mono"
                      style={{ color: summary.dayPnlSign === "positive" ? "#4ade80" : "#f87171" }}>
                      {summary.dayPnlAbs}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full"
                      style={summary.dayPnlSign === "positive"
                        ? { background: "rgba(74,222,128,0.10)", color: "#4ade80" }
                        : { background: "rgba(239,68,68,0.12)", color: "#f87171" }}>
                      {summary.dayPnlPct}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px]" style={{ color: "#374151" }}>Overall</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-mono"
                      style={{ color: summary.overallSign === "positive" ? "#4ade80" : "#f87171" }}>
                      {summary.overallAbs}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full"
                      style={summary.overallSign === "positive"
                        ? { background: "rgba(74,222,128,0.10)", color: "#4ade80" }
                        : { background: "rgba(239,68,68,0.12)", color: "#f87171" }}>
                      {summary.overallPct}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sector allocation */}
        <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase mb-2.5" style={{ color: "#374151" }}>Sector Allocation</div>
          {loadingRight || sectors.length === 0 ? (
            <div className="space-y-2">
              <Skeleton className="h-1.5 w-full rounded-full mb-3" />
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="flex justify-between">
                  <Skeleton className="h-2.5 w-28" />
                  <Skeleton className="h-2.5 w-8" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex h-1.5 rounded-full overflow-hidden mb-3" style={{ gap: "1px" }}>
                {sectors.map(s => (
                  <div key={s.name} style={{ width: `${s.pct}%`, background: s.color }} />
                ))}
              </div>
              <div className="space-y-1.5">
                {sectors.map(s => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: s.color }} />
                      <span className="text-[10px] truncate" style={{ color: "#9ca3af", maxWidth: "130px" }}>{s.name}</span>
                    </div>
                    <span className="text-[10px] font-mono flex-shrink-0 ml-1" style={{ color: "#4b5563" }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Top holdings */}
        <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase mb-2.5" style={{ color: "#374151" }}>Top Holdings</div>
          {loadingRight || holdings.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="flex justify-between">
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-2 w-24" />
                  </div>
                  <div className="space-y-1 items-end flex flex-col">
                    <Skeleton className="h-3 w-10" />
                    <Skeleton className="h-2 w-12" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {holdings.map(h => (
                <div key={h.symbol} className="flex items-start justify-between gap-2">
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-semibold text-white">{h.symbol}</div>
                    <div className="text-[9px] truncate mt-0.5" style={{ color: "#374151" }}>{h.sector}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[11px] font-mono" style={{ color: h.dayChange >= 0 ? "#4ade80" : "#f87171" }}>
                      {h.dayChange >= 0 ? "+" : ""}{h.dayChange}%
                    </div>
                    <div className="text-[9px] font-mono mt-0.5" style={{ color: "#4b5563" }}>₹{h.value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest signals */}
        <div className="px-4 py-3">
          <div className="text-[9px] font-semibold tracking-[0.12em] uppercase mb-2.5" style={{ color: "#374151" }}>Latest Signals</div>
          {loadingRight || signals.length === 0 ? (
            <div className="space-y-4">
              {[1, 2, 3].map(n => (
                <div key={n} className="space-y-1.5">
                  <div className="flex gap-2">
                    <Skeleton className="h-4 w-14 rounded-sm" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-2.5 w-full" />
                  <Skeleton className="h-2.5 w-4/5" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3.5">
              {signals.map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm"
                      style={s.sentiment === "POSITIVE"
                        ? { background: "rgba(74,222,128,0.15)", color: "#4ade80" }
                        : { background: "rgba(239,68,68,0.15)", color: "#f87171" }}>
                      {s.sentiment}
                    </span>
                    <span className="text-[9px]" style={{ color: "#374151" }}>{s.source}</span>
                  </div>
                  <div className="text-[10px] leading-snug" style={{ color: "#6b7280" }}>{s.headline}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}