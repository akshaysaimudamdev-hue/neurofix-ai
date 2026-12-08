import React from "react";

export default function Disclaimer() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-800">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-3xl font-bold">Disclaimer</h1>

        <p className="mb-8 text-sm text-slate-500">
          Last updated: December 8, 2026
        </p>

        <section className="space-y-6">
          <div>
            <h2 className="mb-2 text-xl font-semibold">1. General Information</h2>
            <p>
              NeuroFix AI is a programming assistance platform designed to
              help users analyze Python code, identify potential errors,
              and understand possible solutions.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">2. Accuracy of Results</h2>
            <p>
              Code analysis results, error explanations, and suggested fixes
              are provided for informational purposes. We do not guarantee
              that every result will be accurate or complete.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">3. AI-Generated Content</h2>
            <p>
              Some explanations and suggestions may be generated using
              artificial intelligence. AI-generated content can contain
              mistakes, incomplete information, or unsuitable recommendations.
              Always review and test generated code before using it.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">4. User Responsibility</h2>
            <p>
              Users are responsible for reviewing their code and deciding
              whether to apply any suggested changes. NeuroFix AI should not
              be treated as a replacement for professional code review
              or security testing.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">5. Third-Party Services</h2>
            <p>
              NeuroFix AI may rely on third-party services for AI processing,
              hosting, analytics, or advertising. We are not responsible for
              independent changes or interruptions to those services.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">6. Advertising Disclosure</h2>
            <p>
              NeuroFix AI may display advertisements through third-party
              advertising providers, including Google AdSense, if enabled.
              Advertisements do not represent an endorsement of the products
              or services displayed.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">7. Contact</h2>
            <p>
              For questions regarding this disclaimer, please contact us
              through the contact information provided on our website.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}