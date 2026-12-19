export type ContactFormSubmission = {
  firstName: string;
  lastName: string;
  email: string;
  recipient: string;
  message: string;
};

export type ContactEmailDeliveryResult = 'sent' | 'configuration-error' | 'delivery-error';
export type ContactFormResult = ContactEmailDeliveryResult | 'invalid';

const emailPattern = /^[^\s@<>,;:"]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text.length > maxLength) return null;
  return text;
}

export function isEmailAddress(value: string): boolean {
  return value.length <= 254 && emailPattern.test(value);
}

export function parseContactFormSubmission(value: unknown): ContactFormSubmission | null {
  if (!isRecord(value)) return null;

  const firstName = readText(value.firstName, 100);
  const lastName = readText(value.lastName, 100);
  const email = readText(value.email, 254);
  const message = readText(value.message, 8000);
  const recipientValue = value.recipient === undefined ? '' : value.recipient;
  const recipient = typeof recipientValue === 'string' ? recipientValue.trim() : null;

  if (
    !firstName ||
    !lastName ||
    !email ||
    !isEmailAddress(email) ||
    !message ||
    recipient === null ||
    recipient.length > 120
  ) {
    return null;
  }

  return {firstName, lastName, email, recipient, message};
}

export async function deliverContactFormMessage({
  submission,
  apiKey,
  fromEmail,
  toEmail,
  fetchImpl = fetch,
  endpoint = 'https://api.resend.com/emails',
}: {
  submission: ContactFormSubmission;
  apiKey: string | undefined;
  fromEmail: string | undefined;
  toEmail: unknown;
  fetchImpl?: typeof fetch;
  endpoint?: string;
}): Promise<ContactEmailDeliveryResult> {
  const key = apiKey?.trim();
  const from = fromEmail?.trim();
  const to = typeof toEmail === 'string' ? toEmail.trim() : undefined;

  if (!key || !from || !to || !isEmailAddress(from) || !isEmailAddress(to)) {
    return 'configuration-error';
  }

  const text = [
    `Name: ${submission.firstName} ${submission.lastName}`,
    `Email: ${submission.email}`,
    ...(submission.recipient ? [`Board member or topic: ${submission.recipient}`] : []),
    '',
    'Message:',
    submission.message,
  ].join('\n');

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: submission.email,
        subject: 'Website contact form message',
        text,
      }),
    });

    return response.ok ? 'sent' : 'delivery-error';
  } catch {
    return 'delivery-error';
  }
}

export async function submitContactFormMessage({
  input,
  getRecipient,
  apiKey,
  fromEmail,
  fetchImpl = fetch,
  endpoint,
}: {
  input: unknown;
  getRecipient: () => Promise<unknown>;
  apiKey: string | undefined;
  fromEmail: string | undefined;
  fetchImpl?: typeof fetch;
  endpoint?: string;
}): Promise<ContactFormResult> {
  const submission = parseContactFormSubmission(input);
  if (!submission) return 'invalid';
  if (!apiKey?.trim() || !fromEmail?.trim()) return 'configuration-error';

  let toEmail: unknown;
  try {
    toEmail = await getRecipient();
  } catch {
    return 'configuration-error';
  }

  return deliverContactFormMessage({submission, apiKey, fromEmail, toEmail, fetchImpl, endpoint});
}
