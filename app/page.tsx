"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

type Tab = "explain" | "docs";

const SAMPLE_CODE = `function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}`;

export default function Home() {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [activeTab, setActiveTab] = useState<Tab>("explain");
  const [explainResult, setExplainResult] = useState("");
  const [docsResult, setDocsResult] = useState("");
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [copied, setCopied] = useState(false);

  const runExplain = async () => {
    if (!code.trim()) return;
    setLoadingExplain(true);
    setActiveTab("explain");
    const res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setExplainResult(await res.text());
    setLoadingExplain(false);
  };

  const runDocs = async () => {
    if (!code.trim()) return;
    setLoadingDocs(true);
    setActiveTab("docs");
    const res = await fetch("/api/docs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setDocsResult(await res.text());
    setLoadingDocs(false);
  };

  const copyResult = () => {
    navigator.clipboard.writeText(activeTab === "explain" ? explainResult : docsResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadDocs = () => {
    const blob = new Blob([docsResult], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "documentation.md"; a.click();
    URL.revokeObjectURL(url);
  };

  const activeResult = activeTab === "explain" ? explainResult : docsResult;
  const isLoading = activeTab === "explain" ? loadingExplain : loadingDocs;

  return (
    <div style={{ minHeight: "100vh", background: "#faf7f2", color: "#1a1208", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Crimson+Pro:wght@400;600&family=Inter:wght@400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#faf7f2}
        ::-webkit-scrollbar-thumb{background:#ddd5c5;border-radius:2px}
        .navbar{display:flex;align-items:center;justify-content:space-between;padding:0 28px;height:52px;border-bottom:1px solid #ddd5c5;background:#faf7f2;position:sticky;top:0;z-index:10}
        .logo{font-family:'Playfair Display',Georgia,serif;font-size:20px;font-weight:700;letter-spacing:-0.5px;color:#1a1208}
        .logo span{color:#c84b2f}
        .nav-tabs{display:flex;gap:2px;background:#ede8df;border-radius:8px;padding:3px}
        .nav-tab{padding:5px 16px;font-size:12px;font-family:'Inter',sans-serif;font-weight:500;color:#8a7a65;background:transparent;border:none;cursor:pointer;border-radius:6px;transition:all 0.15s;letter-spacing:0.02em}
        .nav-tab.active{background:#faf7f2;color:#1a1208;box-shadow:0 1px 3px rgba(0,0,0,0.08)}
        .nav-tab:hover:not(.active){color:#1a1208}
        .btn{padding:7px 18px;font-size:12px;font-family:'Inter',sans-serif;font-weight:500;border-radius:6px;cursor:pointer;transition:all 0.15s;letter-spacing:0.02em}
        .btn-outline{background:transparent;border:1px solid #ddd5c5;color:#4a3f2f}
        .btn-outline:hover{border-color:#8a7a65;background:#f5f0e8}
        .btn-fill{background:#c84b2f;border:1px solid #c84b2f;color:#fff}
        .btn-fill:hover{background:#b03d24}
        .btn-fill:disabled{opacity:0.5;cursor:not-allowed}
        .editor-wrap{display:grid;grid-template-columns:1fr 1fr;flex:1;height:calc(100vh - 52px)}
        .editor-pane{border-right:1px solid #ddd5c5;display:flex;flex-direction:column;background:#f5f0e8}
        .pane-header{padding:12px 20px;border-bottom:1px solid #ddd5c5;display:flex;align-items:center;justify-content:space-between;background:#faf7f2}
        .pane-label{font-size:11px;font-family:'Inter',sans-serif;font-weight:600;letter-spacing:0.08em;color:#8a7a65;text-transform:uppercase}
        .lang-badge{padding:3px 10px;background:#ede8df;border:1px solid #ddd5c5;border-radius:4px;font-size:11px;font-family:'Inter',sans-serif;color:#4a3f2f;font-weight:500}
        .output-pane{display:flex;flex-direction:column;background:#faf7f2}
        .output-header{padding:14px 24px;border-bottom:1px solid #ddd5c5}
        .output-body{flex:1;overflow-y:auto;padding:24px 28px}
        .section-title{font-family:'Inter',sans-serif;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#c84b2f;margin-bottom:8px;display:flex;align-items:center;gap:8px}
        .section-title::after{content:'';flex:1;height:1px;background:#ddd5c5}
        .section{margin-bottom:22px}
        .md-content{font-family:'Crimson Pro',Georgia,serif;font-size:15px;line-height:1.75;color:#4a3f2f}
        .md-content h1,.md-content h2,.md-content h3{font-family:'Playfair Display',Georgia,serif;color:#1a1208;margin:16px 0 8px}
        .md-content h1{font-size:20px}
        .md-content h2{font-size:16px;color:#c84b2f}
        .md-content h3{font-size:14px;color:#4a3f2f}
        .md-content p{margin-bottom:10px;color:#4a3f2f;font-size:15px;line-height:1.75}
        .md-content ul,.md-content ol{padding-left:20px;margin-bottom:10px}
        .md-content li{margin-bottom:4px;color:#4a3f2f;font-size:15px;line-height:1.7}
        .md-content code{font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;background:#ede8df;border:1px solid #ddd5c5;padding:2px 6px;border-radius:3px;color:#c84b2f}
        .md-content pre{background:#1a1208;border-radius:6px;padding:16px;margin:12px 0;overflow-x:auto}
        .md-content pre code{background:none;border:none;color:#f5f0e8;font-size:12px;padding:0}
        .md-content strong{color:#1a1208;font-weight:600}
        .md-content hr{border:none;border-top:1px solid #ddd5c5;margin:16px 0}
        .empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px;color:#b5a890}
        .spinner{display:flex;gap:5px;align-items:center}
        .spinner-dot{width:5px;height:5px;border-radius:50%;background:#c84b2f;animation:bounce 1.2s infinite}
        @keyframes bounce{0%,80%,100%{transform:scale(0.6);opacity:0.4}40%{transform:scale(1);opacity:1}}
      `}</style>

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">Code<span>Snap</span></div>
        <div className="nav-tabs">
          <button className={`nav-tab ${activeTab === "explain" ? "active" : ""}`} onClick={() => setActiveTab("explain")}>
            Explain
          </button>
          <button className={`nav-tab ${activeTab === "docs" ? "active" : ""}`} onClick={() => setActiveTab("docs")}>
            Docs
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {activeResult && (
            <>
              {activeTab === "docs" && docsResult && (
                <button className="btn btn-outline" onClick={downloadDocs}>Download .md</button>
              )}
              <button className="btn btn-outline" onClick={copyResult}>
                {copied ? "Copied ✓" : "Copy output"}
              </button>
            </>
          )}
          <button className="btn btn-outline" onClick={runDocs} disabled={!code.trim() || loadingDocs}>
            {loadingDocs ? "Generating…" : "Gen docs"}
          </button>
          <button className="btn btn-fill" onClick={runExplain} disabled={!code.trim() || loadingExplain}>
            {loadingExplain ? "Analysing…" : "Run analysis →"}
          </button>
        </div>
      </nav>

      {/* Main */}
      <div className="editor-wrap">
        {/* Editor */}
        <div className="editor-pane">
          <div className="pane-header">
            <span className="pane-label">Your code</span>
            <span className="lang-badge">Auto-detected</span>
          </div>
          <div style={{ flex: 1 }}>
            <MonacoEditor
              height="100%"
              defaultLanguage="javascript"
              value={code}
              onChange={(val) => setCode(val ?? "")}
              theme="vs-dark"
              options={{
                fontSize: 13,
                fontFamily: "'JetBrains Mono', 'Courier New', monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: "on",
                renderLineHighlight: "line",
                padding: { top: 16, bottom: 16 },
                overviewRulerBorder: false,
                scrollbar: { vertical: "hidden" },
              }}
            />
          </div>
        </div>

        {/* Output */}
        <div className="output-pane">
          <div className="output-header">
            {activeResult ? (
              <>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 17, fontWeight: 700, color: "#1a1208" }}>
                  {activeTab === "explain" ? "Code analysis" : "Generated documentation"}
                </div>
                <div style={{ fontSize: 12, fontFamily: "'Inter', sans-serif", color: "#8a7a65", marginTop: 3 }}>
                  Powered by Gemini 1.5 Flash
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 17, fontWeight: 700, color: "#1a1208" }}>
                  {activeTab === "explain" ? "Code explanation" : "Documentation generator"}
                </div>
                <div style={{ fontSize: 12, fontFamily: "'Inter', sans-serif", color: "#8a7a65", marginTop: 3 }}>
                  Paste any code on the left and click Run analysis
                </div>
              </>
            )}
          </div>

          <div className="output-body">
            {isLoading && (
              <div className="empty-state">
                <div className="spinner">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="spinner-dot" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#8a7a65", marginTop: 8 }}>
                  {activeTab === "explain" ? "Analysing your code…" : "Generating documentation…"}
                </div>
              </div>
            )}

            {!isLoading && !activeResult && (
              <div className="empty-state">
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 48, color: "#ddd5c5", lineHeight: 1 }}>{"</>"}</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#b5a890", marginTop: 8 }}>
                  {activeTab === "explain" ? "Click Run analysis to explain your code" : "Click Gen docs to generate documentation"}
                </div>
              </div>
            )}

            {!isLoading && activeResult && (
              <div className="md-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {activeResult}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}