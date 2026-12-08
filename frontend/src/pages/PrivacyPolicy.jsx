import React from "react";

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-800">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-3xl font-bold">Privacy Policy</h1>

        <p className="mb-8 text-sm text-slate-500">
          Last updated: December 8, 2026
        </p>

        <section className="space-y-6">
          <div>
            <h2 className="mb-2 text-xl font-semibold">1. Introduction</h2>
            <p>
              Welcome to NeuroFix AI. We respect your privacy and are committed
              to protecting information processed through our website.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">2. Information We Process</h2>
            <p>
              NeuroFix AI allows users to submit Python code for syntax
              checking, code analysis, and debugging assistance. Submitted
              code may be processed by our application servers and third-party
              AI services to provide requested functionality.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">3. AI Services</h2>
            <p>
              Certain AI-powered features may use Google's Gemini API.
              Information submitted for these features may be processed by
              Google according to its applicable terms and privacy policies.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">4. Cookies and Advertising</h2>
            <p>
              NeuroFix AI may use cookies and similar technologies to improve
              website functionality, measure usage, and support advertising.
              If Google AdSense is enabled, Google and its partners may use
              cookies to serve and measure advertisements.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">5. Third-Party Services</h2>
            <p>
              Our website may use third-party services for AI processing,
              hosting, analytics, and advertising. These providers may process
              information according to their own privacy policies.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">6. Data Security</h2>
            <p>
              We take reasonable measures to protect information processed
              through our website. However, no internet-based service can
              guarantee absolute security.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">7. Children's Privacy</h2>
            <p>
              NeuroFix AI is not intentionally designed to collect personal
              information from children.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">8. Policy Updates</h2>
            <p>
              We may update this Privacy Policy when our services or applicable
              requirements change. Updates will be published on this page.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">9. Contact</h2>
            <p>
              For privacy-related questions, please contact us through the
              contact information provided on the NeuroFix AI website.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}