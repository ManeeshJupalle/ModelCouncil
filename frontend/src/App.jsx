import React, { useState, useRef, useEffect, useCallback } from "react";
import { callAskSingle, callAskCouncil } from "./api";
import QuestionForm from "./components/QuestionForm";
import ModeToggle from "./components/ModeToggle";
import ModelDropdown from "./components/ModelDropdown";
import FinalAnswerCard from "./components/FinalAnswerCard";
import CouncilSummary from "./components/CouncilSummary";
import CouncilMembers from "./components/CouncilMembers";
import StageIndicator from "./components/StageIndicator";
import ModelCard from "./components/ModelCard";
import FloatingShapes from "./components/FloatingShapes";

const PHASE_DELAYS = { critiquing: 7000, synthesizing: 15000 };

export default function App() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("council");
  const [selectedModel, setSelectedModel] = useState("gpt");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState("idle");

  const phaseTimers = useRef([]);

  const clearPhaseTimers = useCallback(() => {
    phaseTimers.current.forEach(clearTimeout);
    phaseTimers.current = [];
  }, []);

  useEffect(() => clearPhaseTimers, [clearPhaseTimers]);

  const startPhaseSequence = useCallback(() => {
    setPhase("thinking");
    const t1 = setTimeout(() => setPhase("critiquing"), PHASE_DELAYS.critiquing);
    const t2 = setTimeout(() => setPhase("synthesizing"), PHASE_DELAYS.synthesizing);
    phaseTimers.current = [t1, t2];
  }, []);

  const handleSubmit = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    if (mode === "council") {
      startPhaseSequence();
    } else {
      setPhase("thinking");
    }

    try {
      if (mode === "single") {
        const data = await callAskSingle(question, selectedModel);
        setResult({ type: "single", data });
      } else {
        const data = await callAskCouncil(question);
        setResult({ type: "council", data });
      }
      clearPhaseTimers();
      setPhase("done");
      setTimeout(() => setPhase("idle"), 2500);
    } catch (err) {
      setError(err.message || "Something went wrong");
      clearPhaseTimers();
      setPhase("idle");
    } finally {
      setLoading(false);
    }
  };

  const latency =
    result?.data?.meta?.latency_ms != null
      ? `${(result.data.meta.latency_ms / 1000).toFixed(1)}s`
      : null;

  return (
    <>
      {/* Cosmic animated background */}
      <div className="cosmic-bg">
        <div className="cosmic-bg__stars" />
        <div className="cosmic-bg__nebula cosmic-bg__nebula--1" />
        <div className="cosmic-bg__nebula cosmic-bg__nebula--2" />
        <div className="cosmic-bg__nebula cosmic-bg__nebula--3" />
      </div>

      {/* 3D Floating geometric shapes */}
      <FloatingShapes />

      <div className="app">
        <header className="header">
          <h1>Model Council</h1>
          <p className="subtitle">
            Three AI models deliberate, critique, and synthesize the best answer
          </p>
        </header>

        <ModeToggle mode={mode} onChange={setMode} />

        {mode === "single" && (
          <ModelDropdown value={selectedModel} onChange={setSelectedModel} />
        )}

        {/* Council Members — 3D logos with orbit rings */}
        {mode === "council" && <CouncilMembers phase={phase} />}

        {/* Stage indicator during loading */}
        {mode === "council" && loading && phase !== "idle" && (
          <StageIndicator phase={phase} />
        )}

        <QuestionForm
          value={question}
          onChange={setQuestion}
          onSubmit={handleSubmit}
          loading={loading}
          mode={mode}
        />

        {/* Single mode spinner */}
        {loading && mode === "single" && (
          <div className="loading">
            <div className="spinner" />
            <span>Generating answer...</span>
          </div>
        )}

        {error && (
          <div className="error-card fade-in">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="results">
            {latency && <p className="latency fade-in">Completed in {latency}</p>}

            {result.data.meta?.errors?.length > 0 && (
              <div className="error-card fade-in">
                <strong>Provider warnings:</strong>
                <ul>
                  {result.data.meta.errors.map((e, i) => (
                    <li key={i}>
                      <strong>{e.provider}:</strong> {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.type === "single" && (
              <div className="fade-in-d1">
                <FinalAnswerCard
                  title={`Answer from ${result.data.model.toUpperCase()}`}
                  answer={result.data.answer}
                  variant="single"
                />
              </div>
            )}

            {result.type === "council" && (
              <>
                <div className="results-header fade-in">
                  <h2>Synthesis & Individual Responses</h2>
                </div>

                <div className="fade-in-d1">
                  <FinalAnswerCard
                    title="Chair's Best Answer"
                    answer={result.data.final_answer}
                    variant="council"
                  />
                </div>

                <div className="fade-in-d2">
                  <CouncilSummary summary={result.data.council_summary} />
                </div>

                <h3 className="model-cards-heading fade-in-d3">Individual Model Outputs</h3>

                <div className="model-cards-grid fade-in-d4">
                  {Object.entries(result.data.models).map(([key, output]) => (
                    <ModelCard
                      key={key}
                      modelKey={key}
                      initial={output.initial}
                      refined={output.refined}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
