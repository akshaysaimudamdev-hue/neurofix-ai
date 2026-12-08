import React from "react";

export default function Terms() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-800">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-3xl font-bold">Terms and Conditions</h1>

        <p className="mb-8 text-sm text-slate-500">
          Last updated: December 8, 2026
        </p>

        <section className="space-y-6">
          <div>
            <h2 className="mb-2 text-xl font-semibold">1. Acceptance of Terms</h2>
            <p>
              By accessing or using NeuroFix AI, you agree to these Terms and
              Conditions. If you do not agree, please discontinue using the
              website.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">2. Website Services</h2>
            <p>
              NeuroFix AI provides programming assistance features, including
              Python code analysis, syntax checking, code quality analysis,
              error explanations, and AI-generated suggestions.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">3. User Responsibilities</h2>
            <p>
              You agree not to use the platform for unlawful activities,
              malicious code execution, unauthorized access, or activities
              that could harm the website or other users.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">4. AI-Generated Results</h2>
            <p>
              AI-generated explanations and code suggestions may contain
              errors. You are responsible for reviewing, testing, and
              validating any suggested code before using it.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">5. Intellectual Property</h2>
            <p>
              The NeuroFix AI website design, branding, and original platform
              materials are protected by applicable intellectual property laws.
              Users remain responsible for ensuring they have the right to
              submit code for analysis.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">6. Third-Party Services</h2>
            <p>
              Certain features may depend on third-party services, including
              AI providers and hosting platforms. Their availability and
              terms may change independently of NeuroFix AI.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">7. Limitation of Liability</h2>
            <p>
              NeuroFix AI is provided on an as-available basis. We do not
              guarantee that every analysis or suggested correction will be
              accurate, complete, or suitable for a particular purpose.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">8. Changes to These Terms</h2>
            <p>
              We may update these Terms and Conditions when necessary.
              Updated terms will be published on this page.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">9. Contact</h2>
            <p>
              For questions about these terms, please contact us through
              the contact information provided on our website.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}