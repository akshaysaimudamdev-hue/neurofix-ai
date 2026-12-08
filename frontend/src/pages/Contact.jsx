import React from "react";
import { Mail, MessageCircle } from "lucide-react";

export default function Contact() {
  const email = "akshaysaimudam06@gmail.com";

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <h1 className="mb-4 text-4xl font-bold text-slate-900">
            Contact Us
          </h1>

          <p className="text-lg text-slate-600">
            Have a question, feedback, or need help with NeuroFix AI?
            We'd love to hear from you.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <MessageCircle className="h-7 w-7 text-emerald-600" />
            <h2 className="text-2xl font-semibold text-slate-900">
              Get in Touch
            </h2>
          </div>

          <p className="mb-6 text-slate-600">
            For questions, bug reports, suggestions, or other enquiries,
            contact us using the email address below.
          </p>

          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-3 break-all rounded-lg bg-emerald-50 px-5 py-4 font-medium text-emerald-700 transition hover:bg-emerald-100"
          >
            <Mail className="h-5 w-5 shrink-0" />
            {email}
          </a>

          <p className="mt-8 text-sm text-slate-500">
            We appreciate your interest in NeuroFix AI and will do our best
            to respond to your enquiry.
          </p>
        </div>
      </div>
    </main>
  );
}