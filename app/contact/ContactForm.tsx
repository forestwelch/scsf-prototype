'use client';

import { useState } from 'react';

export default function ContactForm({copy, recipientEmail}: {
  copy: Record<string, string>;
  recipientEmail?: string | null;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);

  async function submitForm(form: HTMLFormElement) {
    setSending(true);
    setSendFailed(false);

    const formData = new FormData(form);
    const fields = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(fields),
      });

      if (!response.ok) {
        setSendFailed(true);
        return;
      }

      setSubmitted(true);
    } catch {
      setSendFailed(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-8">
      <h2 className="text-2xl font-bold text-brand-charcoal mb-6">{copy.formHeading}</h2>

      {submitted ? (
        <div role="status" aria-live="polite" className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <div className="text-green-600 text-5xl mb-4">✓</div>
          <h3 className="text-xl font-semibold text-green-800 mb-2">{copy.sentHeading}</h3>
          <p className="text-green-700">
            {copy.sentMessage}
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitForm(e.currentTarget);
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor="firstName">
                {copy.firstName} <span className="text-red-500">*</span>
              </label>
              <input id="firstName" name="firstName" type="text" maxLength={100} required
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor="lastName">
                {copy.lastName} <span className="text-red-500">*</span>
              </label>
              <input id="lastName" name="lastName" type="text" maxLength={100} required
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor="email">
              {copy.email} <span className="text-red-500">*</span>
            </label>
            <input id="email" name="email" type="email" maxLength={254} required
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor="recipient">
              {copy.recipient}
            </label>
            <input id="recipient" name="recipient" type="text" maxLength={120} aria-describedby="recipientHint"
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent" />
            <p id="recipientHint" className="mt-1 text-sm text-gray-600">
              {copy.recipientHint}{' '}
              {recipientEmail && (
                <a href={`mailto:${recipientEmail}`} className="text-brand-royal-blue underline">
                  {recipientEmail}
                </a>
              )}
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor="message">
              {copy.message} <span className="text-red-500">*</span>
            </label>
            <textarea id="message" name="message" maxLength={8000} required rows={6}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent resize-y" />
          </div>

          {sendFailed && (
            <p role="alert" className="text-red-700">
              We couldn&apos;t send your message. Your entries are still here. Please try again later.
            </p>
          )}

          <button type="submit" disabled={sending} aria-busy={sending}
            className="bg-brand-royal-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-brand-sky-blue transition-colors disabled:cursor-wait disabled:opacity-70">
            {copy.sendMessage}
          </button>
        </form>
      )}
    </div>
  );
}
