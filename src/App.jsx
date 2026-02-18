import { useState } from "react";

const SECURITY_HEADERS = [
  { name: "Strict-Transport-Security", key: "strict-transport-security", description: "Forces browsers to use HTTPS connections. Without it, users can be downgraded to HTTP and intercepted.", recommendation: "max-age=31536000; includeSubDomains; preload", critical: true },
  { name: "Content-Security-Policy", key: "content-security-policy", description: "Controls which resources the browser is allowed to load, preventing XSS and data injection attacks.", recommendation: "default-src 'self'; script-src 'self'; object-src 'none'", critical: true },
  { name: "X-Frame-Options", key: "x-frame-options", description: "Prevents the page from being embedded in iframes, blocking clickjacking attacks.", recommendation: "DENY or SAMEORIGIN", critical: true },
  { name: "X-Content-Type-Options", key: "x-content-type-options", description: "Stops browsers from MIME-sniffing a response away from the declared content-type.", recommendation: "nosniff", critical: false },
  { name: "Referrer-Policy", key: "referrer-policy", description: "Controls how much referrer information is sent along with requests, protecting user privacy.", recommendation: "strict-origin-when-cross-origin", critical: false },
  { name: "Permissions-Policy", key: "permissions-policy", description: "Controls which browser features and APIs can be used (camera, microphone, geolocation, etc.).", recommendation: "camera=(), microphone=(), geolocation=()", critical: false },
  { name: "X-XSS-Protection", key: "x-xss-protection", description: "Enables the XSS filter in older browsers. Largely superseded by CSP but still useful for legacy support.", recommendation: "1; mode=block", critical: false },
  { name: "Cache-Control", key: "cache-control", description: "Prevents sensitive pages from being cached in browsers or proxy servers.", recommendation: "no-store, no-cache, must-revalidate", critical: false },
  { name: "Cross-Origin-Opener-Policy", key: "cross-origin-opener-policy", description: "Isolates the browsing context, mitigating Spectre-style side-channel attacks.", recommendation: "same-origin", critical: false },
  { name: "Cross-Origin-Resource-Policy", key: "cross-origin-resource-policy", description: "Prevents other origins from loading your resources, blocking XSSI and side-channel leaks.", recommendation: "same-origin", critical: false },
];

// Curated reference data for popular sites
const KNOWN_HEADERS = {
  "cloudflare.com": {
    "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self'",
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": "same-origin",
    "permissions-policy": "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
    "cache-control": null,
    "x-xss-protection": "1; mode=block",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-resource-policy": null,
  },
  "mozilla.org": {
    "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; img-src 'self' data:",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "accelerometer=(), camera=(), geolocation=(self), gyroscope=(), microphone=(), payment=()",
    "cache-control": "max-age=600",
    "x-xss-protection": "1; mode=block",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-resource-policy": "same-origin",
  },
  "github.com": {
    "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
    "content-security-policy": "default-src 'none'; base-uri 'self'; child-src github.com/assets-cdn/worker/; connect-src 'self'",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "origin-when-cross-origin, strict-origin-when-cross-origin",
    "permissions-policy": "interest-cohort=()",
    "cache-control": null,
    "x-xss-protection": "0",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-resource-policy": null,
  },
  "stripe.com": {
    "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
    "content-security-policy": "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(self)",
    "cache-control": null,
    "x-xss-protection": "1; mode=block",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-resource-policy": "same-site",
  },
  "twitter.com": {
    "strict-transport-security": "max-age=631138519",
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'",
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": "0",
    "cross-origin-opener-policy": "same-origin-allow-popups",
    "cross-origin-resource-policy": null,
  },
  "x.com": {
    "strict-transport-security": "max-age=631138519",
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'",
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": "0",
    "cross-origin-opener-policy": "same-origin-allow-popups",
    "cross-origin-resource-policy": null,
  },
  "linkedin.com": {
    "strict-transport-security": "max-age=2592000",
    "content-security-policy": "default-src 'none'; script-src 'self' 'unsafe-inline'",
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": null,
    "cross-origin-opener-policy": null,
    "cross-origin-resource-policy": null,
  },
  "amazon.com": {
    "strict-transport-security": "max-age=47474747; includeSubDomains; preload",
    "content-security-policy": null,
    "x-frame-options": "SAMEORIGIN",
    "x-content-type-options": "nosniff",
    "referrer-policy": null,
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": "1;",
    "cross-origin-opener-policy": null,
    "cross-origin-resource-policy": null,
  },
  "netflix.com": {
    "strict-transport-security": "max-age=15552000",
    "content-security-policy": "default-src 'self'",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": null,
    "cross-origin-opener-policy": null,
    "cross-origin-resource-policy": null,
  },
  "example.com": {
    "strict-transport-security": null,
    "content-security-policy": null,
    "x-frame-options": null,
    "x-content-type-options": null,
    "referrer-policy": null,
    "permissions-policy": null,
    "cache-control": null,
    "x-xss-protection": null,
    "cross-origin-opener-policy": null,
    "cross-origin-resource-policy": null,
  },
};

function getDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; }
}

function SecurityGrade({ score }) {
  const grade = score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : score >= 50 ? "D" : "F";
  const color = grade.startsWith("A") ? "#00ff9d" : grade === "B" ? "#a3ff70" : grade === "C" ? "#ffd700" : grade === "D" ? "#ff8c00" : "#ff3a3a";
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: "4.5rem", fontFamily: "'Share Tech Mono', monospace", color, lineHeight: 1, textShadow: `0 0 30px ${color}99`, animation: "pulse 2s ease-in-out infinite" }}>
        {grade}
      </div>
      <div style={{ color: "#1a3a2a", fontSize: "0.62rem", marginTop: "6px", letterSpacing: "0.18em" }}>SCORE {score}/100</div>
    </div>
  );
}

function HeaderRow({ header, value, index }) {
  const present = !!value;
  const [expanded, setExpanded] = useState(false);
  const statusColor = present ? "#00ff9d" : header.critical ? "#ff3a3a" : "#ff8c00";
  const statusText = present ? "PRESENT" : header.critical ? "MISSING — CRITICAL" : "MISSING";

  return (
    <div onClick={() => setExpanded(!expanded)}
      style={{ borderBottom: "1px solid #08141e", padding: "13px 20px", cursor: "pointer", transition: "background 0.15s", animation: `fadeSlideIn 0.4s ease both`, animationDelay: `${index * 0.05}s`, opacity: 0 }}
      onMouseEnter={e => e.currentTarget.style.background = "#060e18"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: statusColor, boxShadow: `0 0 8px ${statusColor}`, flexShrink: 0 }} />
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", color: "#b8ccd8", letterSpacing: "0.04em" }}>{header.name}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span style={{ fontSize: "0.6rem", color: statusColor, letterSpacing: "0.14em" }}>{statusText}</span>
          <span style={{ color: "#1a2a38", display: "inline-block", transition: "transform 0.2s", transform: expanded ? "rotate(180deg)" : "none" }}>▾</span>
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop: "12px", paddingLeft: "20px", borderLeft: "2px solid #08182a" }}>
          <p style={{ color: "#405060", fontSize: "0.77rem", margin: "0 0 10px", lineHeight: 1.7 }}>{header.description}</p>
          {present && (
            <div style={{ background: "#030810", borderRadius: "4px", padding: "8px 12px", marginBottom: "8px", border: "1px solid #082510" }}>
              <div style={{ color: "#1a3a20", fontSize: "0.62rem", letterSpacing: "0.12em", marginBottom: "4px" }}>CURRENT VALUE</div>
              <code style={{ color: "#00ff9d", fontSize: "0.74rem", wordBreak: "break-all", lineHeight: 1.6 }}>{value}</code>
            </div>
          )}
          <div style={{ background: "#030810", borderRadius: "4px", padding: "8px 12px", border: "1px solid #081828" }}>
            <div style={{ color: "#1a2a40", fontSize: "0.62rem", letterSpacing: "0.12em", marginBottom: "4px" }}>RECOMMENDED</div>
            <code style={{ color: "#5a8aee", fontSize: "0.74rem", lineHeight: 1.6 }}>{header.recommendation}</code>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [score, setScore] = useState(0);
  const [scanTarget, setScanTarget] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [dataSource, setDataSource] = useState("");

  const calculateScore = (headerResults) => {
    let s = 0;
    headerResults.forEach(r => { if (r.value) s += r.header.critical ? 15 : 7; });
    return Math.min(100, s);
  };

  const scan = async () => {
    let target = url.trim();
    if (!target) return;
    if (!/^https?:\/\//i.test(target)) target = "https://" + target;

    setScanning(true);
    setError("");
    setResults(null);
    setAiAnalysis("");
    setScanTarget(target);

    const domain = getDomain(target);
    let rawHeaders = null;
    let source = "";

    // Strategy 1: Check our curated database first
    if (domain) {
      const knownKey = Object.keys(KNOWN_HEADERS).find(k => domain === k || domain.endsWith("." + k));
      if (knownKey) {
        rawHeaders = KNOWN_HEADERS[knownKey];
        source = "database";
      }
    }

    // Strategy 2: Try direct fetch (works for sites with permissive CORS)
    if (!rawHeaders) {
      try {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 5000);
        const res = await fetch(target, { mode: "cors", signal: controller.signal });
        const headerObj = {};
        res.headers.forEach((val, key) => { headerObj[key.toLowerCase()] = val; });
        if (Object.keys(headerObj).length > 2) {
          rawHeaders = headerObj;
          source = "live";
        }
      } catch (_) {}
    }

    // Strategy 3: Use Claude AI with web search
    if (!rawHeaders) {
      try {
        const aiRes = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            tools: [{ type: "web_search_20250305", name: "web_search" }],
            messages: [{
              role: "user",
              content: `Search for the HTTP security headers of ${target}. Look at securityheaders.com, observatory.mozilla.org, or any security reports for this domain.

Return ONLY a raw JSON object (no markdown, no code blocks, no explanation):
{"strict-transport-security":null,"content-security-policy":null,"x-frame-options":null,"x-content-type-options":null,"referrer-policy":null,"permissions-policy":null,"x-xss-protection":null,"cache-control":null,"cross-origin-opener-policy":null,"cross-origin-resource-policy":null}

Fill in actual values where the header exists, use JSON null (not the string) where absent.`
            }],
          }),
        });
        const aiData = await aiRes.json();
        const text = aiData.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
        const match = text.match(/\{[\s\S]*?\}/);
        if (match) {
          rawHeaders = JSON.parse(match[0]);
          source = "ai";
        }
      } catch (_) {}
    }

    if (!rawHeaders) {
      setError(`Could not retrieve headers for "${target}". Try one of the example sites — click any chip below.`);
      setScanning(false);
      return;
    }

    const headerResults = SECURITY_HEADERS.map(header => ({
      header,
      value: (rawHeaders[header.key] != null && rawHeaders[header.key] !== "null" && rawHeaders[header.key] !== "")
        ? String(rawHeaders[header.key]) : null,
    }));

    setResults(headerResults);
    setScore(calculateScore(headerResults));
    setDataSource(source);
    setScanning(false);
  };

  const runAiAnalysis = async () => {
    if (!results) return;
    setAiLoading(true);
    const missing = results.filter(r => !r.value).map(r => r.header.name);
    const present = results.filter(r => r.value).map(r => `${r.header.name}: ${r.value}`);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 900,
          messages: [{
            role: "user",
            content: `Cybersecurity HTTP header audit for ${scanTarget}.

PRESENT:
${present.length ? present.join("\n") : "None"}

MISSING:
${missing.join(", ") || "None"}

Write a concise expert security assessment with these sections:
RISK SUMMARY — top risks from missing headers
MISCONFIGURATIONS — issues with present header values  
REMEDIATION — numbered priority action list

Be specific, technical, under 220 words total.`
          }],
        }),
      });
      const data = await res.json();
      setAiAnalysis(data.content?.map(c => c.text || "").join("") || "Analysis unavailable.");
    } catch {
      setAiAnalysis("Analysis unavailable.");
    }
    setAiLoading(false);
  };

  const handleKey = (e) => { if (e.key === "Enter") scan(); };
  const presentCount = results?.filter(r => r.value).length ?? 0;
  const missingCount = results?.filter(r => !r.value).length ?? 0;
  const criticalCount = results?.filter(r => !r.value && r.header.critical).length ?? 0;

  const EXAMPLES = ["cloudflare.com", "github.com", "mozilla.org", "stripe.com", "amazon.com", "netflix.com"];
  const SOURCE_INFO = {
    database: { label: "REFERENCE DB", color: "#ffd700" },
    live: { label: "LIVE FETCH", color: "#00ff9d" },
    ai: { label: "AI WEB SEARCH", color: "#7b9fff" },
  };

  return (
    <div style={{ minHeight: "100vh", background: "#020912", fontFamily: "'Share Tech Mono', monospace", color: "#b8ccd8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Courier+Prime:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.7} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes fadeSlideIn { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
        @keyframes scanLine { 0%{top:-3px}100%{top:100vh} }
        @keyframes blink { 0%,49%{opacity:1}50%,100%{opacity:0} }
        @keyframes gridPan { 0%{background-position:0 0}100%{background-position:40px 40px} }
        input:focus { outline:none!important; border-color:#00ff9d50!important; box-shadow:0 0 0 1px #00ff9d10!important; }
        input::placeholder { color:#0d2030; }
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-track{background:#020912} ::-webkit-scrollbar-thumb{background:#0a1e30;border-radius:2px}
        .chip{transition:all 0.15s;cursor:pointer}
        .chip:hover{border-color:#00ff9d50!important;color:#00ff9d!important;background:#00ff9d08!important}
        .scan-btn{transition:all 0.2s}
        .scan-btn:not(:disabled):hover{background:#00ff9d0d!important;border-color:#00ff9d!important;color:#00ff9d!important}
        .ai-btn{transition:all 0.2s}
        .ai-btn:not(:disabled):hover{border-color:#7b9fff!important;color:#7b9fff!important}
      `}</style>

      {/* Grid background */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, backgroundImage: "linear-gradient(#071424 1px,transparent 1px),linear-gradient(90deg,#071424 1px,transparent 1px)", backgroundSize: "40px 40px", animation: "gridPan 12s linear infinite", opacity: 0.45 }} />

      {/* Scan animation */}
      {scanning && <div style={{ position: "fixed", left: 0, right: 0, height: "2px", background: "linear-gradient(90deg,transparent,#00ff9d,transparent)", zIndex: 999, animation: "scanLine 1s linear infinite", boxShadow: "0 0 12px #00ff9d", top: 0 }} />}

      <div style={{ position: "relative", zIndex: 1, maxWidth: "860px", margin: "0 auto", padding: "52px 20px 64px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "16px", marginBottom: "16px" }}>
            <div style={{ height: "1px", flex: 1, maxWidth: 80, background: "linear-gradient(90deg,transparent,#00ff9d40)" }} />
            <span style={{ color: "#00ff9d25", fontSize: "0.62rem", letterSpacing: "0.38em" }}>PASSIVE · READ-ONLY · NON-INTRUSIVE</span>
            <div style={{ height: "1px", flex: 1, maxWidth: 80, background: "linear-gradient(90deg,#00ff9d40,transparent)" }} />
          </div>
          <h1 style={{ fontSize: "2.4rem", color: "#d0e4f0", letterSpacing: "0.1em", lineHeight: 1 }}>
            HTTP HEADER <span style={{ color: "#00ff9d" }}>SCANNER</span>
          </h1>
          <p style={{ color: "#0d2535", fontSize: "0.68rem", marginTop: "12px", letterSpacing: "0.22em" }}>SECURITY VULNERABILITY ASSESSMENT</p>
        </div>

        {/* Input */}
        <div style={{ background: "#030c1a", border: "1px solid #0a1e30", borderRadius: "10px", padding: "24px", marginBottom: "18px" }}>
          <div style={{ fontSize: "0.62rem", color: "#0d2a1a", letterSpacing: "0.2em", marginBottom: "10px" }}>
            <span style={{ color: "#00ff9d", animation: "blink 1s step-end infinite" }}>█</span>&nbsp;TARGET URL
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={handleKey}
              placeholder="https://example.com"
              style={{ flex: 1, background: "#020912", border: "1px solid #0a1e30", borderRadius: "6px", padding: "12px 16px", color: "#00ee90", fontSize: "0.88rem", fontFamily: "'Share Tech Mono',monospace", letterSpacing: "0.04em" }} />
            <button onClick={scan} disabled={scanning} className="scan-btn"
              style={{ background: scanning ? "#020912" : "#01160a", border: `1px solid ${scanning ? "#0a1e30" : "#00ff9d35"}`, color: scanning ? "#0d3020" : "#00cc78", padding: "12px 24px", borderRadius: "6px", cursor: scanning ? "not-allowed" : "pointer", fontSize: "0.78rem", letterSpacing: "0.16em", fontFamily: "'Share Tech Mono',monospace", minWidth: "110px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              {scanning
                ? <><div style={{ width: "11px", height: "11px", border: "2px solid #082010", borderTopColor: "#00ff9d", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />SCANNING</>
                : "▶ SCAN"}
            </button>
          </div>

          <div style={{ display: "flex", gap: "7px", marginTop: "14px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ color: "#0a1e2a", fontSize: "0.62rem", letterSpacing: "0.14em" }}>TRY:</span>
            {EXAMPLES.map(site => (
              <button key={site} className="chip"
                onClick={() => setUrl("https://" + site)}
                style={{ background: "#020912", border: "1px solid #0a1e30", color: "#1a3a50", padding: "3px 11px", borderRadius: "20px", fontSize: "0.66rem", fontFamily: "'Share Tech Mono',monospace", letterSpacing: "0.03em" }}>
                {site}
              </button>
            ))}
          </div>

          <div style={{ marginTop: "13px", padding: "8px 13px", background: "#020912", borderRadius: "6px", borderLeft: "2px solid #082540" }}>
            <span style={{ color: "#0a253a", fontSize: "0.66rem", letterSpacing: "0.06em", lineHeight: 1.6 }}>
              ⚡ Reads only public HTTP response headers — no intrusion, no authentication, no data stored.
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#0e0408", border: "1px solid #2a0d18", borderRadius: "8px", padding: "13px 17px", marginBottom: "16px", color: "#cc4444", fontSize: "0.76rem", lineHeight: 1.7 }}>
            ⚠&nbsp;{error}
          </div>
        )}

        {/* Results */}
        {results && (
          <div style={{ animation: "fadeSlideIn 0.4s ease" }}>
            {/* Source + URL */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "11px" }}>
              <span style={{ color: "#0a1e2a", fontSize: "0.65rem" }}>
                TARGET:&nbsp;<span style={{ color: "#102a3a" }}>{scanTarget}</span>
              </span>
              {dataSource && SOURCE_INFO[dataSource] && (
                <span style={{ fontSize: "0.6rem", letterSpacing: "0.12em", color: SOURCE_INFO[dataSource].color + "99" }}>
                  ●&nbsp;{SOURCE_INFO[dataSource].label}
                </span>
              )}
            </div>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "14px" }}>
              {[
                { label: "GRADE", el: <SecurityGrade score={score} /> },
                { label: "PRESENT", el: <span style={{ fontSize: "2.8rem", color: "#00ff9d" }}>{presentCount}</span> },
                { label: "MISSING", el: <span style={{ fontSize: "2.8rem", color: missingCount > 5 ? "#ff3a3a" : "#ff8c00" }}>{missingCount}</span> },
                { label: "CRITICAL", el: <span style={{ fontSize: "2.8rem", color: criticalCount > 0 ? "#ff3a3a" : "#00ff9d" }}>{criticalCount}</span> },
              ].map((s, i) => (
                <div key={i} style={{ background: "#030c1a", border: "1px solid #0a1e30", borderRadius: "8px", padding: "18px 10px", textAlign: "center", animation: `fadeSlideIn 0.35s ease ${i * 0.07}s both` }}>
                  {s.el}
                  <div style={{ color: "#0d2030", fontSize: "0.58rem", letterSpacing: "0.18em", marginTop: "8px" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Header list */}
            <div style={{ background: "#030c1a", border: "1px solid #0a1e30", borderRadius: "10px", overflow: "hidden", marginBottom: "14px" }}>
              <div style={{ padding: "11px 20px", borderBottom: "1px solid #08141e", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#0d2535", fontSize: "0.62rem", letterSpacing: "0.18em" }}>SECURITY HEADER AUDIT</span>
                <span style={{ color: "#07111a", fontSize: "0.6rem" }}>CLICK ROW TO EXPAND</span>
              </div>
              {[...results].sort((a, b) => {
                if (!a.value && !b.value) return (b.header.critical ? 1 : 0) - (a.header.critical ? 1 : 0);
                if (!a.value) return -1; if (!b.value) return 1; return 0;
              }).map((r, i) => <HeaderRow key={r.header.key} header={r.header} value={r.value} index={i} />)}
            </div>

            {/* AI Analysis */}
            <div style={{ background: "#030c1a", border: "1px solid #0a1e30", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ padding: "13px 20px", borderBottom: "1px solid #08141e", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                  <span style={{ fontSize: "0.85rem" }}>⚙</span>
                  <span style={{ color: "#1a3550", fontSize: "0.65rem", letterSpacing: "0.15em" }}>AI EXPERT ANALYSIS</span>
                </div>
                <button onClick={runAiAnalysis} disabled={aiLoading} className="ai-btn"
                  style={{ background: "transparent", border: "1px solid #0f2840", color: aiLoading ? "#0f2840" : "#2a5070", padding: "5px 13px", borderRadius: "4px", cursor: aiLoading ? "not-allowed" : "pointer", fontSize: "0.65rem", letterSpacing: "0.12em", fontFamily: "'Share Tech Mono',monospace" }}>
                  {aiLoading ? "ANALYZING..." : "RUN DEEP ANALYSIS"}
                </button>
              </div>
              <div style={{ padding: "18px 20px" }}>
                {aiLoading ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#0d2535" }}>
                    <div style={{ width: "13px", height: "13px", border: "2px solid #08141e", borderTopColor: "#2a5070", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    <span style={{ fontSize: "0.72rem", letterSpacing: "0.1em" }}>Running security assessment...</span>
                  </div>
                ) : aiAnalysis ? (
                  <pre style={{ color: "#405870", fontSize: "0.76rem", lineHeight: 1.9, whiteSpace: "pre-wrap", fontFamily: "'Courier Prime',monospace" }}>{aiAnalysis}</pre>
                ) : (
                  <p style={{ color: "#0a1e2e", fontSize: "0.72rem", fontStyle: "italic", lineHeight: 1.8 }}>
                    Click "RUN DEEP ANALYSIS" for an AI-powered expert breakdown of vulnerabilities, header misconfigurations, and a prioritized remediation plan for {scanTarget}.
                  </p>
                )}
              </div>
            </div>

            {/* Legend */}
            <div style={{ marginTop: "12px", padding: "11px 17px", background: "#020912", border: "1px solid #070f1a", borderRadius: "8px", display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center" }}>
              {[["#00ff9d", "Present"], ["#ff3a3a", "Critical missing"], ["#ff8c00", "Optional missing"]].map(([color, label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, boxShadow: `0 0 5px ${color}` }} />
                  <span style={{ color: "#0d2030", fontSize: "0.64rem" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
