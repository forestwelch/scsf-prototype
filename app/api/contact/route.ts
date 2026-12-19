import { submitContactFormMessage } from '@/lib/contact-email';
import { websiteFetch } from '@/sanity/lib/website-fetch';

export async function POST(request: Request) {
  let input: unknown;

  try {
    input = await request.json();
  } catch {
    return Response.json({error: 'Invalid request.'}, {status: 400});
  }

  const result = await submitContactFormMessage({
    input,
    getRecipient: () => websiteFetch<unknown>(
      '*[_type == "siteSettings"][0].webmasterEmail', undefined, 'published',
    ),
    apiKey: process.env.RESEND_API_KEY,
    fromEmail: process.env.RESEND_FROM_EMAIL,
  });

  switch (result) {
    case 'invalid':
      return Response.json({error: 'Check the form fields and try again.'}, {status: 400});
    case 'configuration-error':
      return Response.json({error: 'Contact delivery is not configured.'}, {status: 503});
    case 'delivery-error':
      return Response.json({error: 'The message could not be sent.'}, {status: 502});
    case 'sent':
      return Response.json({ok: true});
  }
}
