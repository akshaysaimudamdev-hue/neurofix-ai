import { useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  WandSparkles,
  Lightbulb,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import "./AIIntelligence.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
function AIIntelligence({ code, error, onApplyFix }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showTests, setShowTests] = useState(false);

  const analyzeWithAI = async () => {
    if (!code?.trim()) {
      setRequestError("Enter some Python code before starting AI analysis.");
      return;
    }

    setLoading(true);
    setRequestError("");
    setAnalysis(null);

    try {
      const response = await fetch(`${API_URL}/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          error: error || "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "AI analysis could not be completed."
        );
      }

      setAnalysis(data);
    } catch (err) {
      setRequestError(
        err.message.includes("Failed to fetch")
          ? "Unable to connect to the NeuroFix AI backend."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!analysis?.fixed_code) return;

    try {
      await navigator.clipboard.writeText(analysis.fixed_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setRequestError("Unable to copy the suggested code.");
    }
  };

  const applyFix = () => {
    if (analysis?.fixed_code && onApplyFix) {
      onApplyFix(analysis.fixed_code);
    }
  };

  return (
    <section className="ai-panel">
      <div className="ai-panel-header">
        <div className="ai-heading">
          <div className="ai-icon">
            <BrainCircuit size={21} />
          </div>

          <div>
            <h3>AI Intelligence</h3>
            <p>Understand, diagnose and improve your Python code</p>
          </div>
        </div>

        <span className="ai-powered-badge">
          <Sparkles size={13} />
          Gemini AI
        </span>
      </div>

      <div className="ai-panel-content">
        {!analysis && (
          <div className="ai-empty-state">
            <div className="ai-empty-icon">
              <WandSparkles size={28} />
            </div>

            <h4>Let AI investigate your code</h4>

            <p>
              Get a deeper explanation of potential bugs, understand
              their root causes and receive suggested corrections.
            </p>

            <button
              className="ai-analyze-button"
              onClick={analyzeWithAI}
              disabled={loading || !code?.trim()}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="ai-spin" />
                  Analyzing your code...
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  Analyze with AI
                </>
              )}
            </button>
          </div>
        )}

        {loading && (
          <div className="ai-loading">
            <div className="ai-loading-indicator">
              <Loader2 size={22} className="ai-spin" />
            </div>
            <div>
              <strong>AI is examining your code</strong>
              <p>Identifying possible causes and improvements...</p>
            </div>
          </div>
        )}

        {requestError && (
          <div className="ai-error-message">
            <AlertCircle size={17} />
            <span>{requestError}</span>
          </div>
        )}

        {analysis && !loading && (
          <div className="ai-results">
            <div className="ai-result-title">
              <div>
                <span className="ai-section-label">ANALYSIS COMPLETE</span>
                <h4>
                  <CheckCircle2 size={18} />
                  AI diagnosis
                </h4>
              </div>

              <button
                className="ai-reanalyze-button"
                onClick={analyzeWithAI}
              >
                <Sparkles size={14} />
                Re-analyze
              </button>
            </div>

            <div className="ai-result-card">
              <span className="ai-card-label">ERROR TYPE</span>
              <h4>{analysis.error_type || "Not identified"}</h4>
            </div>

            <div className="ai-result-card">
              <span className="ai-card-label">
                ROOT CAUSE
              </span>
              <p>
                {analysis.root_cause ||
                  "No root cause information was provided."}
              </p>
            </div>

            <div className="ai-result-card">
              <span className="ai-card-label">
                EXPLANATION
              </span>
              <p>
                {analysis.explanation ||
                  "No additional explanation was provided."}
              </p>
            </div>

            {analysis.changes?.length > 0 && (
              <div className="ai-result-card">
                <span className="ai-card-label">
                  SUGGESTED CHANGES
                </span>

                <ul className="ai-list">
                  {analysis.changes.map((item, index) => (
                    <li key={index}>
                      <CheckCircle2 size={15} />
                      <span>
                        {typeof item === "string"
                          ? item
                          : item.description || JSON.stringify(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestions?.length > 0 && (
              <div className="ai-result-card">
                <span className="ai-card-label">
                  IMPROVEMENT SUGGESTIONS
                </span>

                <ul className="ai-list suggestions">
                  {analysis.suggestions.map((item, index) => (
                    <li key={index}>
                      <Lightbulb size={15} />
                      <span>
                        {typeof item === "string"
                          ? item
                          : item.description || JSON.stringify(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.fixed_code && (
              <div className="ai-code-card">
                <div className="ai-code-header">
                  <div>
                    <WandSparkles size={16} />
                    <strong>Suggested corrected code</strong>
                  </div>

                  <button onClick={copyCode}>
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
                  <code>{analysis.fixed_code}</code>
                </pre>

                <button
                  className="ai-apply-button"
                  onClick={applyFix}
                >
                  <WandSparkles size={16} />
                  Apply Fix to Editor
                </button>
              </div>
            )}

            {analysis.test_cases?.length > 0 && (
              <div className="ai-tests">
                <button
                  className="ai-tests-toggle"
                  onClick={() => setShowTests(!showTests)}
                >
                  <span>
                    <FlaskConical size={17} />
                    Suggested Test Cases
                    <span className="ai-test-count">
                      {analysis.test_cases.length}
                    </span>
                  </span>

                  {showTests ? (
                    <ChevronUp size={17} />
                  ) : (
                    <ChevronDown size={17} />
                  )}
                </button>

                {showTests && (
                  <div className="ai-test-list">
                    {analysis.test_cases.map((test, index) => (
                      <div className="ai-test-item" key={index}>
                        <strong>Test {index + 1}</strong>
                        <p>
                          {typeof test === "string"
                            ? test
                            : JSON.stringify(test, null, 2)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="ai-panel-footer">
        <span>
          <span className="ai-footer-dot" />
          AI-powered code assistance
        </span>

        <span>Review suggested changes before applying</span>
      </div>
    </section>
  );
}

export default AIIntelligence;
