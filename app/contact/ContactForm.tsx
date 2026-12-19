'use client';

import { useState } from 'react';

const fieldClass = 'w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal-blue focus:border-transparent';

function ContactField({name, label, limit, type = 'text', optional = false}: {
  name: string; label: string; limit: number; type?: 'text' | 'email' | 'textarea'; optional?: boolean;
}) {
  const props = {id: name, name, maxLength: limit, required: !optional, className: fieldClass};
  return (
    <>
      <label className="block text-sm font-semibold text-brand-charcoal mb-1" htmlFor={name}>
        {label}{!optional && <> <span className="text-red-500">*</span></>}
      </label>
      {type === 'textarea'
        ? <textarea {...props} rows={6} className={`${fieldClass} resize-y`} />
        : <input {...props} type={type} aria-describedby={optional ? 'recipientHint' : undefined} />}
    </>
  );
}

export default function ContactForm({copy, recipientEmail}: {
  copy: Record<string, string>;
  recipientEmail?: string | null;
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const sending = state === 'sending';

  async function submitForm(form: HTMLFormElement) {
    setState('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      setState(response.ok ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-8">
      <h2 className="text-2xl font-bold text-brand-charcoal mb-6">{copy.formHeading}</h2>

      <form onSubmit={(event) => {
        event.preventDefault();
        if (!sending && state !== 'sent') void submitForm(event.currentTarget);
      }}>
        <fieldset disabled={sending || state === 'sent'} className="min-w-0 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div><ContactField name="firstName" label={copy.firstName} limit={100} /></div>
            <div><ContactField name="lastName" label={copy.lastName} limit={100} /></div>
          </div>
          <div><ContactField name="email" label={copy.email} limit={254} type="email" /></div>
          <div>
            <ContactField name="recipient" label={copy.recipient} limit={120} optional />
            <p id="recipientHint" className="mt-1 text-sm text-gray-600">
              {copy.recipientHint}{' '}
              {recipientEmail && (
                <a href={`mailto:${recipientEmail}`} className="text-brand-royal-blue underline">
                  {recipientEmail}
                </a>
              )}
            </p>
          </div>

          <div><ContactField name="message" label={copy.message} limit={8000} type="textarea" /></div>
        </fieldset>

        {/* Reserve the response area before the request, including translated or longer copy. */}
        <div className="mt-5 grid items-start">
          <div className={`col-start-1 row-start-1 flex flex-wrap items-center gap-3 ${state === 'sent' ? 'invisible' : ''}`}>
            <button type="submit" disabled={sending || state === 'sent'} aria-busy={sending}
              className="bg-brand-royal-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-brand-charcoal transition-colors disabled:cursor-wait disabled:opacity-70">
              {copy.sendMessage}
            </button>
            <p role="alert" className={`flex-1 basis-64 text-red-700 ${state === 'failed' ? '' : 'invisible'}`}>
              We couldn&apos;t send your message. Your entries are still here. Please try again later.
            </p>
          </div>
          <div role="status" className={`col-start-1 row-start-1 rounded-md bg-green-50 p-3 text-green-900 ${state === 'sent' ? '' : 'invisible'}`}>
            <h3 className="font-semibold">{copy.sentHeading}</h3>
            <p>{copy.sentMessage}</p>
          </div>
        </div>
      </form>
    </div>
  );
}
