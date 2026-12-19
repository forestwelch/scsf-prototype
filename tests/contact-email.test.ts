import {afterEach, describe, expect, it} from 'bun:test';
import {submitContactFormMessage} from '@/lib/contact-email';

const validInput = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.org',
  recipient: 'Membership questions',
  message: 'Please tell me about membership.',
};

let fakeResend: ReturnType<typeof Bun.serve> | undefined;

afterEach(() => {
  fakeResend?.stop(true);
  fakeResend = undefined;
});

describe('submitContactFormMessage', () => {
  it('sends to the configured recipient with the verified sender and reply-to', async () => {
    let payload: unknown;
    let authorization: string | null = null;
    fakeResend = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      async fetch(request) {
        authorization = request.headers.get('authorization');
        payload = await request.json();
        return Response.json({id: 'email-test-id'});
      },
    });

    const result = await submitContactFormMessage({
      input: {...validInput, to: 'visitor-selected@example.org'},
      getRecipient: async () => 'webmaster@scsf.org',
      apiKey: 're_test_key',
      fromEmail: 'contact@verified.example.org',
      endpoint: new URL('/emails', fakeResend.url).toString(),
    });

    expect(result).toBe('sent');
    expect(authorization).toBe('Bearer re_test_key');
    expect(payload).toEqual({
      from: 'contact@verified.example.org',
      to: ['webmaster@scsf.org'],
      reply_to: 'ada@example.org',
      subject: 'Website contact form message',
      text: 'Name: Ada Lovelace\nEmail: ada@example.org\nBoard member or topic: Membership questions\n\nMessage:\nPlease tell me about membership.',
    });
  });

  it('does not report success when Resend rejects the request', async () => {
    fakeResend = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      fetch() {
        return Response.json({message: 'Unauthorized'}, {status: 401});
      },
    });

    const result = await submitContactFormMessage({
      input: validInput,
      getRecipient: async () => 'webmaster@scsf.org',
      apiKey: 're_invalid_key',
      fromEmail: 'contact@verified.example.org',
      endpoint: new URL('/emails', fakeResend.url).toString(),
    });

    expect(result).toBe('delivery-error');
  });

  it('fails closed when delivery configuration is missing', async () => {
    let recipientRead = false;
    const result = await submitContactFormMessage({
      input: validInput,
      getRecipient: async () => {
        recipientRead = true;
        return 'webmaster@scsf.org';
      },
      apiKey: undefined,
      fromEmail: 'contact@verified.example.org',
    });

    expect(result).toBe('configuration-error');
    expect(recipientRead).toBe(false);
  });

  it('rejects invalid form data before reading configuration or sending', async () => {
    let recipientRead = false;
    const result = await submitContactFormMessage({
      input: {...validInput, email: 'not-an-email'},
      getRecipient: async () => {
        recipientRead = true;
        return 'webmaster@scsf.org';
      },
      apiKey: 're_test_key',
      fromEmail: 'contact@verified.example.org',
    });

    expect(result).toBe('invalid');
    expect(recipientRead).toBe(false);
  });

  it('fails closed when the shared recipient is missing or malformed', async () => {
    for (const toEmail of [undefined, null, 42, 'not-an-email', 'a@example.org,b@example.org']) {
      const result = await submitContactFormMessage({
        input: validInput,
        getRecipient: async () => toEmail,
        apiKey: 're_test_key',
        fromEmail: 'contact@verified.example.org',
      });

      expect(result).toBe('configuration-error');
    }
  });
});
