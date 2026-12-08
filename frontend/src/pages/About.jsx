import React from "react";

export default function About() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-800">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-4 text-3xl font-bold">About NeuroFix AI</h1>

        <p className="mb-6 leading-8">
          NeuroFix AI is an AI-powered code analysis and debugging platform
          designed to help developers identify programming errors,
          understand code issues, and improve code quality.
        </p>

        <h2 className="mb-3 text-xl font-semibold">Our Mission</h2>
        <p className="mb-6 leading-8">
          Our mission is to make debugging easier by combining traditional
          programming analysis techniques with artificial intelligence.
        </p>

        <h2 className="mb-3 text-xl font-semibold">Our Features</h2>
        <ul className="mb-6 list-disc space-y-2 pl-6">
          <li>Python syntax error detection.</li>
          <li>Runtime error analysis.</li>
          <li>Code quality checking.</li>
          <li>AI-powered error explanations.</li>
          <li>Suggested code improvements.</li>
        </ul>

        <h2 className="mb-3 text-xl font-semibold">Our Technology</h2>
        <p className="leading-8">
          NeuroFix AI uses Python, FastAPI, machine learning, React,
          Monaco Editor, and Google's Gemini AI services for selected
          intelligent analysis features.
        </p>
      </div>
    </main>
  );
}