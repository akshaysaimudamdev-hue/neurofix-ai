import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import AIIntelligence from "./components/AIIntelligence";

import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import Disclaimer from "./pages/Disclaimer";

import "./App.css";

import {
  Bug,
  Code2,
  Play,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Loader2,
  RotateCcw,
  FileCode,
  ChevronRight,
  MapPin,
  GitCompareArrows,
  Copy,
  Check,
  WandSparkles,
  Undo2,
  Lightbulb,
  LayoutDashboard,
  Sparkles,
  Settings,
  Activity,
  PanelLeftClose,
  Menu,
  X,
  Clock3,
  ShieldCheck,
  Braces,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const DEFAULT_CODE = `def calculate_sum(a, b):
    result = a + b
    return result

print(calculate_sum(10, 20))`;

function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [expectedOutput, setExpectedOutput] = useState("30");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const editorRef = useRef(null);
  const monacoRef = useRef(null);

  const [liveErrors, setLiveErrors] = useState([]);
  const [liveChecking, setLiveChecking] = useState(false);

  const [qualityIssues, setQualityIssues] = useState([]);
  const [qualityLoading, setQualityLoading] = useState(false);

  const [copied, setCopied] = useState(false);
  const [originalCode, setOriginalCode] = useState(null);
  const [fixApplied, setFixApplied] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [legalPage, setLegalPage] = useState(null);
  // --------------------------------
  // LIVE SYNTAX CHECK
  // --------------------------------

  const checkLiveSyntax = async (currentCode, signal) => {
    if (!currentCode.trim()) {
      setLiveErrors([]);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/check-syntax`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: currentCode,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error("Live syntax checking failed.");
      }

      const data = await response.json();

      setLiveErrors(data.errors || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Live syntax check:", err);
      }
    }
  };

  // --------------------------------
  // RUFF CODE QUALITY ANALYSIS
  // --------------------------------

  const analyzeCodeQuality = async (currentCode) => {
    setQualityLoading(true);
    setQualityIssues([]);

    try {
      const response = await fetch(`${API_URL}/analyze-quality`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: currentCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Code quality analysis failed."
        );
      }

      setQualityIssues(data.issues || []);
    } catch (err) {
      console.error("Ruff analysis:", err);

      setError((previous) =>
        previous
          ? `${previous} | Ruff: ${err.message}`
          : `Ruff analysis failed: ${err.message}`
      );
    } finally {
      setQualityLoading(false);
    }
  };

  // --------------------------------
  // MONACO EDITOR
  // --------------------------------

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Live syntax checking with debounce
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLiveChecking(true);

      await checkLiveSyntax(code, controller.signal);

      if (!controller.signal.aborted) {
        setLiveChecking(false);
      }
    }, 700);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [code]);

  // Show live syntax errors inside Monaco
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (!editor || !monaco) return;

    const model = editor.getModel();

    if (!model) return;

    const markers = liveErrors.map((item) => {
      const line = item.line || 1;
      const column = item.column || 1;

      return {
        startLineNumber: line,
        startColumn: column,
        endLineNumber: line,
        endColumn: column + 1,
        message: item.message,
        severity: monaco.MarkerSeverity.Error,
      };
    });

    monaco.editor.setModelMarkers(
      model,
      "neurofix-live",
      markers
    );
  }, [liveErrors]);

  // Highlight execution error line
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (!editor || !monaco) return;

    const model = editor.getModel();

    if (!model) return;

    monaco.editor.setModelMarkers(
      model,
      "neurofix",
      []
    );

    if (!result?.line) return;

    const line = result.line;

    if (line < 1 || line > model.getLineCount()) return;

    monaco.editor.setModelMarkers(
      model,
      "neurofix",
      [
        {
          startLineNumber: line,
          startColumn: 1,
          endLineNumber: line,
          endColumn: model.getLineMaxColumn(line),
          message:
            result.error_message ||
            result.details ||
            "Error detected",
          severity: monaco.MarkerSeverity.Error,
        },
      ]
    );

    editor.revealLineInCenter(line);

    editor.setPosition({
      lineNumber: line,
      column: 1,
    });
  }, [result]);

  // --------------------------------
  // MAIN CODE ANALYSIS
  // --------------------------------

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter Python code first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setQualityIssues([]);
    setOriginalCode(null);
    setFixApplied(false);

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          expected_output: expectedOutput.trim()
            ? expectedOutput
            : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Analysis failed."
        );
      }

      setResult(data);

      // Run Ruff analysis after execution analysis
      analyzeCodeQuality(code);
    } catch (err) {
      setError(
        err.message.includes("Failed to fetch")
          ? "Unable to connect to NeuroFix AI backend. Check whether the server is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // RESET EDITOR
  // --------------------------------

  const resetEditor = () => {
    setCode("");
    setExpectedOutput("");
    setResult(null);
    setError("");
    setQualityIssues([]);
    setLiveErrors([]);
    setOriginalCode(null);
    setFixApplied(false);
    setCopied(false);
  };

  // --------------------------------
  // COPY SUGGESTED CODE
  // --------------------------------

  const copySuggestedCode = async (suggestedCode) => {
    if (!suggestedCode) return;

    try {
      await navigator.clipboard.writeText(suggestedCode);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Unable to copy code. Please copy it manually."
      );
    }
  };

  // --------------------------------
  // APPLY SUGGESTED FIX
  // --------------------------------

  const applySuggestedCode = () => {
    const suggestedCode =
      result?.solution?.suggested_code;

    if (!suggestedCode) return;

    setOriginalCode(code);
    setCode(suggestedCode);
    setFixApplied(true);
    setResult(null);
    setError("");
  };

  // --------------------------------
  // UNDO SUGGESTED FIX
  // --------------------------------

  const undoSuggestedCode = () => {
    if (originalCode === null) return;

    setCode(originalCode);
    setOriginalCode(null);
    setFixApplied(false);
    setResult(null);
    setError("");
  };

  // --------------------------------
  // RESULT INFORMATION
  // --------------------------------

  const status = result?.result || "";

  const isSuccess =
    status === "OUTPUT VERIFIED" ||
    status === "NO EXECUTION ERROR";

  const isLogicError =
    status === "POSSIBLE LOGIC ERROR";

  const isTimeout = status.includes("TIMEOUT");

  const hasError = Boolean(status) && !isSuccess;

  const errorType = isSuccess
    ? "No Error"
    : result?.error_type ||
      (isTimeout
        ? "Execution Timeout"
        : isLogicError
        ? "Output Mismatch"
        : status);

  const errorMessage =
    result?.error_message ||
    result?.details ||
    "No additional error information available.";

  const lineNumber = result?.line ?? null;

  const actualOutput =
    result?.actual_output ?? "";

  const expectedResult =
    result?.expected_output;

  const showComparison =
    result?.logic_check === "correct" ||
    result?.logic_check === "logic_error";

  const solution = result?.solution;

  const getStatusMessage = () => {
    if (isSuccess && status === "OUTPUT VERIFIED") {
      return "Your program executed successfully. The actual output matches the expected output.";
    }

    if (isSuccess) {
      return "Your program executed successfully. No syntax or runtime errors were detected.";
    }

    if (isLogicError) {
      return "Your program executed, but its actual output does not match the expected output.";
    }

    if (isTimeout) {
      return "Your program exceeded the allowed execution time.";
    }

    return errorMessage;
  };

  // --------------------------------
  // NAVIGATION
  // --------------------------------

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const goToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    closeSidebar();
  };
  // LEGAL PAGES
if (legalPage) {
  const pages = {
    About,
    Contact,
    PrivacyPolicy,
    Terms,
    Disclaimer,
  };

  const SelectedPage = pages[legalPage];

  return (
    <div>
      <button
        onClick={() => setLegalPage(null)}
        style={{
          margin: "20px",
          padding: "10px 18px",
          borderRadius: "8px",
          border: "1px solid #d1d5db",
          cursor: "pointer",
          background: "white",
        }}
      >
        ← Back to NeuroFix AI
      </button>

      <SelectedPage />
    </div>
  );
}
  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="app-shell">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`app-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Bug size={21} />
          </div>

          <div className="brand-text">
            <h1>
              NeuroFix <span>AI</span>
            </h1>

            <p>Developer workspace</p>
          </div>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <button
            className="nav-item active"
            onClick={() => goToSection("overview")}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>

          <button
            className="nav-item"
            onClick={() => goToSection("editor-section")}
          >
            <Code2 size={18} />
            <span>Code Editor</span>
          </button>

          <button
            className="nav-item"
            onClick={() => goToSection("ai-section")}
          >
            <Sparkles size={18} />
            <span>AI Intelligence</span>
          </button>

          <button
            className="nav-item"
            onClick={() => goToSection("results-section")}
          >
            <Activity size={18} />
            <span>Analysis Results</span>
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">DEVELOPMENT</p>

          <div className="nav-item disabled">
            <Terminal size={18} />
            <span>Test Lab</span>
            <span className="coming-soon">Soon</span>
          </div>

          <div className="nav-item disabled">
            <Clock3 size={18} />
            <span>History</span>
            <span className="coming-soon">Soon</span>
          </div>

          <div className="nav-item disabled">
            <Settings size={18} />
            <span>Settings</span>
            <span className="coming-soon">Soon</span>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-status-card">
            <div className="status-card-icon">
              <ShieldCheck size={18} />
            </div>

            <div>
              <strong></strong>
              <p></p>
            </div>
          </div>

          <div className="sidebar-footer">
            NeuroFix AI · Version 2.0
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}

      <main className="app-main">

        {/* TOPBAR */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>Overview</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="backend-indicator">
              <span className="status-dot" />
            </div>

            <div className="topbar-avatar">
              N
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="page-content">

          {/* PAGE HEADING */}

          <section
            className="page-heading"
            id="overview"
          >
            <div>
              <div className="eyebrow">
                <Sparkles size={15} />
                AI POWERED DEVELOPMENT
              </div>

              <h2>
                Python Code Analyzer
              </h2>

              <p>
                Write, analyze and debug your Python programs
                with intelligent code diagnostics.
              </p>
            </div>

            <div className="heading-badge">
              <span className="heading-badge-dot" />
              Development environment
            </div>
          </section>

          {/* SUMMARY CARDS */}

          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon purple">
                <Code2 size={19} />
              </div>

              <div>
                <p>Language</p>
                <h3>Python</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p>Syntax status</p>
                <h3>
                  {liveChecking
                    ? "Checking..."
                    : liveErrors.length > 0
                    ? "Issues found"
                    : "Monitoring"}
                </h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <Activity size={19} />
              </div>

              <div>
                <p>Code quality</p>
                <h3>
                  {qualityLoading
                    ? "Analyzing..."
                    : `${qualityIssues.length} Issues`}
                </h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <Sparkles size={19} />
              </div>

              <div>
                <p>AI Assistant</p>
                <h3>Available</h3>
              </div>
            </div>

          </section>

          {/* MAIN WORKSPACE */}

          <div className="workspace-grid">

            {/* EDITOR COLUMN */}

            <section
              className="workspace-panel editor-panel"
              id="editor-section"
            >

              {/* EDITOR HEADER */}

              <div className="panel-header">
                <div className="panel-title">
                  <div className="panel-title-icon">
                    <FileCode size={18} />
                  </div>

                  <div>
                    <h3>Code Editor</h3>
                    <p>main.py</p>
                  </div>
                </div>

                <div className="editor-actions">

                  {fixApplied && (
                    <button
                      className="button button-secondary"
                      onClick={undoSuggestedCode}
                    >
                      <Undo2 size={15} />
                      Undo Fix
                    </button>
                  )}

                  <button
                    className="button button-secondary"
                    onClick={resetEditor}
                  >
                    <RotateCcw size={15} />
                    Clear
                  </button>

                </div>
              </div>

              {/* EDITOR TOOLBAR */}

              <div className="editor-toolbar">
                <div className="file-tab">
                  <Braces size={15} />
                  main.py
                  <span className="file-unsaved-dot" />
                </div>

                <div className="editor-toolbar-right">
                  <span>Python 3</span>
                  <span className="toolbar-divider" />
                  <span>UTF-8</span>
                </div>
              </div>

              {/* MONACO EDITOR */}

              <div className="monaco-container">
                <Editor
                  height="clamp(340px, 55vh, 520px)"
                  language="python"
                  theme="vs"
                  onMount={handleEditorMount}
                  value={code}
                  onChange={(value) => {
                    setCode(value || "");
                    setResult(null);
                    setError("");
                    setQualityIssues([]);
                    setOriginalCode(null);
                    setFixApplied(false);
                  }}
                  options={{
                    minimap: {
                      enabled: false,
                    },
                    fontSize: 15,
                    fontFamily:
                      "Consolas, 'Courier New', monospace",
                    lineNumbers: "on",
                    glyphMargin: true,
                    renderValidationDecorations: "on",
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 4,
                    wordWrap: "on",
                    padding: {
                      top: 22,
                      bottom: 22,
                    },
                    folding: true,
                    renderLineHighlight: "line",
                    scrollbar: {
                      verticalScrollbarSize: 8,
                      horizontalScrollbarSize: 8,
                    },
                  }}
                />
              </div>

              {/* EDITOR FOOTER */}

              <div className="editor-statusbar">
                <div>
                  <span className="statusbar-language">
                    Python
                  </span>

                  <span>
                    {code.split("\n").length} lines
                  </span>
                </div>

                <div>
                  {liveChecking ? (
                    <>
                      <Loader2
                        size={13}
                        className="spin"
                      />
                      Checking syntax
                    </>
                  ) : liveErrors.length > 0 ? (
                    <>
                      <AlertCircle size={13} />
                      {liveErrors.length} syntax issue(s)
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={13} />
                      Live checking enabled
                    </>
                  )}
                </div>
              </div>

              {/* AI INTELLIGENCE */}

              <div
                className="ai-section-wrapper"
                id="ai-section"
              >
                <div className="section-divider-heading">
                  <div>
                    <Sparkles size={17} />
                    <h3>AI Intelligence</h3>
                  </div>

                  <span>AI ASSISTED DEBUGGING</span>
                </div>

                <AIIntelligence
                  code={code}
                  error={error}
                  onApplyFix={(fixedCode) => {
                    setCode(fixedCode);
                    setResult(null);
                    setError("");
                  }}
                />
              </div>

              {/* PROBLEMS PANEL */}

              <div className="problems-panel">

                <div className="problems-header">
                  <div>
                    <AlertCircle size={17} />
                    <h4>Problems</h4>

                    <span className="problem-count">
                      {liveErrors.length + qualityIssues.length}
                    </span>
                  </div>

                  <span className="problems-subtitle">
                    Live syntax + Ruff diagnostics
                  </span>
                </div>

                <div className="problems-list">

                  {liveErrors.length === 0 &&
                  qualityIssues.length === 0 ? (
                    <div className="problems-empty">
                      {liveChecking || qualityLoading ? (
                        <>
                          <Loader2
                            size={16}
                            className="spin"
                          />
                          Checking your code...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={17} />
                          No problems detected.
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      {liveErrors.map((item, index) => (
                        <button
                          key={`syntax-${index}`}
                          className="problem-item syntax-problem"
                          onClick={() => {
                            const editor = editorRef.current;

                            if (!editor || !item.line) return;

                            editor.revealLineInCenter(item.line);

                            editor.setPosition({
                              lineNumber: item.line,
                              column: item.column || 1,
                            });

                            editor.focus();
                          }}
                        >
                          <AlertCircle size={17} />

                          <div>
                            <p>{item.message}</p>

                            <span>
                              Syntax Error · Line {item.line}
                              {item.column
                                ? `, Column ${item.column}`
                                : ""}
                            </span>
                          </div>

                          <ChevronRight size={16} />
                        </button>
                      ))}

                      {qualityIssues.map((item, index) => (
                        <button
                          key={`ruff-${index}`}
                          className="problem-item quality-problem"
                          onClick={() => {
                            const editor = editorRef.current;

                            if (!editor || !item.line) return;

                            editor.revealLineInCenter(item.line);

                            editor.setPosition({
                              lineNumber: item.line,
                              column: item.column || 1,
                            });

                            editor.focus();
                          }}
                        >
                          <AlertCircle size={17} />

                          <div>
                            <p>{item.message}</p>

                            <span>
                              Ruff · {item.code || "Diagnostic"}
                              {" · "}Line {item.line ?? "—"}
                              {item.column
                                ? `, Column ${item.column}`
                                : ""}
                            </span>
                          </div>

                          <ChevronRight size={16} />
                        </button>
                      ))}
                    </>
                  )}

                </div>
              </div>

              {/* EXPECTED OUTPUT */}

              <div className="expected-output-section">

                <div className="expected-output-heading">
                  <div>
                    <Terminal size={18} />
                    <h3>Expected Output</h3>
                  </div>

                  <span>OPTIONAL</span>
                </div>

                <p>
                  Enter the expected result to compare it with
                  your program's actual output.
                </p>

                <input
                  value={expectedOutput}
                  onChange={(e) =>
                    setExpectedOutput(e.target.value)
                  }
                  placeholder="Enter expected output..."
                  className="expected-output-input"
                />

                <button
                  onClick={analyzeCode}
                  disabled={loading}
                  className="button button-primary analyze-button"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={18}
                        className="spin"
                      />
                      Analyzing your code...
                    </>
                  ) : (
                    <>
                      <Play size={17} />
                      Analyze Code
                    </>
                  )}
                </button>

                {error && (
                  <div className="error-alert">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

              </div>

            </section>

            {/* RESULTS COLUMN */}

            <section
              className="workspace-panel results-panel"
              id="results-section"
            >

              <div className="panel-header results-heading">
                <div className="panel-title">
                  <div className="panel-title-icon results-icon">
                    <Activity size={18} />
                  </div>

                  <div>
                    <h3>Analysis Results</h3>
                    <p>Execution and diagnostic report</p>
                  </div>
                </div>

                {result && (
                  <span
                    className={`result-badge ${
                      isSuccess ? "success" : "failure"
                    }`}
                  >
                    {isSuccess ? "Completed" : "Issues found"}
                  </span>
                )}
              </div>

              {/* EMPTY STATE */}

              {!result && !loading && (
                <div className="results-empty">

                  <div className="results-empty-icon">
                    <Activity size={30} />
                  </div>

                  <h3>Ready to analyze</h3>

                  <p>
                    Run your Python program to see execution
                    results, error information and suggested fixes.
                  </p>

                  <div className="empty-state-tip">
                    <Lightbulb size={16} />
                    <span>
                      Tip: Add expected output to verify program logic.
                    </span>
                  </div>

                </div>
              )}

              {/* LOADING */}

              {loading && (
                <div className="results-loading">
                  <div className="loading-animation">
                    <Loader2
                      size={32}
                      className="spin"
                    />
                  </div>

                  <h3>Analyzing your code</h3>

                  <p>
                    Checking execution, errors and output...
                  </p>
                </div>
              )}

              {/* RESULTS */}

              {result && !loading && (
                <div className="results-content">

                  {/* STATUS CARD */}

                  <div
                    className={`analysis-status-card ${
                      isSuccess ? "success" : "failure"
                    }`}
                  >
                    <div className="analysis-status-heading">

                      {isSuccess ? (
                        <CheckCircle2 size={24} />
                      ) : (
                        <AlertCircle size={24} />
                      )}

                      <div>
                        <span>ANALYSIS STATUS</span>

                        <h3>
                          {isSuccess
                            ? "Execution Successful"
                            : isLogicError
                            ? "Output Mismatch"
                            : "Error Detected"}
                        </h3>
                      </div>
                    </div>

                    <p>{getStatusMessage()}</p>
                  </div>

                  {/* ERROR INFORMATION */}

                  <div className="result-card">

                    <div className="result-card-heading">
                      <Bug size={17} />
                      <h4>Error Information</h4>
                    </div>

                    <span className="result-field-label">
                      ERROR TYPE
                    </span>

                    <span
                      className={`error-type-tag ${
                        isSuccess ? "success" : "failure"
                      }`}
                    >
                      {errorType}
                    </span>

                    {hasError && lineNumber !== null && (
                      <div className="error-location">
                        <MapPin size={15} />

                        <span>Error Location:</span>

                        <strong>
                          Line {lineNumber}
                        </strong>
                      </div>
                    )}

                    {hasError && !isLogicError && (
                      <div className="error-details">
                        <span className="result-field-label">
                          ERROR DETAILS
                        </span>

                        <p>{errorMessage}</p>
                      </div>
                    )}

                  </div>

                  {/* PROGRAM OUTPUT */}

                  <div className="result-card output-card">

                    <div className="result-card-heading">
                      <Terminal size={17} />
                      <h4>Program Output</h4>
                    </div>

                    <pre className="output-content">
                      {actualOutput || (
                        <span>
                          {isSuccess
                            ? "Program executed without producing output."
                            : "No output available."}
                        </span>
                      )}
                    </pre>

                  </div>

                  {/* OUTPUT COMPARISON */}

                  {showComparison && (
                    <div className="result-card">

                      <div className="result-card-heading">
                        <GitCompareArrows size={17} />
                        <h4>Output Comparison</h4>
                      </div>

                      <div className="comparison-block">
                        <span className="result-field-label">
                          EXPECTED OUTPUT
                        </span>

                        <pre>
                          {expectedResult ?? ""}
                        </pre>
                      </div>

                      <div className="comparison-block">
                        <span className="result-field-label">
                          ACTUAL OUTPUT
                        </span>

                        <pre>
                          {actualOutput || "(Empty output)"}
                        </pre>
                      </div>

                      <div
                        className={`comparison-status ${
                          result.logic_check === "correct"
                            ? "success"
                            : "failure"
                        }`}
                      >
                        {result.logic_check === "correct" ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          <AlertCircle size={17} />
                        )}

                        <span>
                          {result.logic_check === "correct"
                            ? "Outputs match"
                            : "Outputs do not match"}
                        </span>
                      </div>

                    </div>
                  )}

                  {/* SUGGESTED FIX */}

                  {hasError && solution && (
                    <div className="suggested-fix-card">

                      <div className="suggested-fix-heading">
                        <div className="suggested-fix-icon">
                          <WandSparkles size={19} />
                        </div>

                        <div>
                          <h4>Suggested Fix</h4>
                          <p>
                            Error-specific correction guidance
                          </p>
                        </div>
                      </div>

                      <div className="suggested-fix-content">

                        {solution.available ? (
                          <>
                            <h5>{solution.title}</h5>

                            <p className="fix-explanation">
                              {solution.explanation}
                            </p>

                            <div className="recommended-action">
                              <div>
                                <Lightbulb size={16} />
                                <strong>Recommended Action</strong>
                              </div>

                              <p>{solution.suggestion}</p>
                            </div>

                            {solution.suggested_code && (
                              <div className="suggested-code-block">

                                <div className="suggested-code-heading">
                                  <span>
                                    <FileCode size={15} />
                                    Suggested Code
                                  </span>

                                  <button
                                    onClick={() =>
                                      copySuggestedCode(
                                        solution.suggested_code
                                      )
                                    }
                                    className="copy-button"
                                  >
                                    {copied ? (
                                      <>
                                        <Check size={14} />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={14} />
                                        Copy
                                      </>
                                    )}
                                  </button>
                                </div>

                                <pre>
                                  {solution.suggested_code}
                                </pre>

                              </div>
                            )}

                            <div className="fix-note">
                              <strong>Note:</strong> This is a
                              suggested template, not a guaranteed
                              correction of your original program.
                              Review it before using it.
                            </div>

                            {solution.suggested_code && (
                              <button
                                onClick={applySuggestedCode}
                                className="button button-primary apply-fix-button"
                              >
                                <WandSparkles size={16} />
                                Apply Suggested Code
                              </button>
                            )}

                          </>
                        ) : (
                          <>
                            <h5>
                              {solution.title ||
                                "No automatic suggestion available"}
                            </h5>

                            <p className="fix-explanation">
                              {solution.explanation}
                            </p>

                            <p className="fix-explanation">
                              {solution.suggestion}
                            </p>
                          </>
                        )}

                      </div>
                    </div>
                  )}

                  {/* NEW ANALYSIS */}

                  <button
                    onClick={() => {
                      setResult(null);
                      setError("");
                      setOriginalCode(null);
                      setFixApplied(false);
                    }}
                    className="button button-secondary new-analysis-button"
                  >
                    <RotateCcw size={15} />
                    Analyze Another Program
                    <ChevronRight size={15} />
                  </button>

                </div>
              )}

            </section>

          </div>

          {/* FOOTER */}

          <footer className="app-footer">
  <div>
    <Bug size={16} />
    <span>NeuroFix AI</span>
    <span>© 2026</span>
  </div>

  <p>
    Python AST · Ruff · FastAPI · Machine Learning
  </p>

  <nav className="legal-footer-links" aria-label="Legal and information pages">
    <button onClick={() => setLegalPage("About")}>About Us</button>
    <button onClick={() => setLegalPage("Contact")}>Contact Us</button>
    <button onClick={() => setLegalPage("PrivacyPolicy")}>Privacy Policy</button>
    <button onClick={() => setLegalPage("Terms")}>Terms &amp; Conditions</button>
    <button onClick={() => setLegalPage("Disclaimer")}>Disclaimer</button>
  </nav>
</footer>

        </div>
      </main>
    </div>
  );
}

export default App;
