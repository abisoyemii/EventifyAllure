const RESEND_EMAILS_URL = 'https://api.resend.com/emails';
const SENDER = 'EventifyAllure <bookings@eventifyallure.co>';

export class ResendDeliveryError extends Error {
  constructor(status, code) {
    super('Resend email delivery failed.');
    this.name = 'ResendDeliveryError';
    this.status = status;
    this.code = code;
  }
}

function diagnosticCode(value) {
  if (typeof value !== 'string') {
    return undefined;
  }

  const code = value.slice(0, 80);
  return /^[a-zA-Z0-9_-]+$/.test(code) ? code : undefined;
}

export async function sendNotification(apiKey, message) {
  let response;

  try {
    response = await fetch(RESEND_EMAILS_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
        'user-agent': 'EventifyAllure/1.0'
      },
      body: JSON.stringify({
        from: SENDER,
        to: [message.to],
        reply_to: message.replyTo,
        subject: message.subject.replace(/[\r\n]/g, ' '),
        html: message.html
      }),
      signal: AbortSignal.timeout(15000)
    });
  } catch (error) {
    const causeCode = diagnosticCode(error?.cause?.code);
    const errorCode = error?.name === 'TimeoutError'
      ? 'TIMEOUT'
      : causeCode || 'NETWORK_ERROR';
    throw new ResendDeliveryError(undefined, errorCode);
  }

  if (!response.ok) {
    let responseBody;

    try {
      responseBody = await response.json();
    } catch {
      responseBody = null;
    }

    const errorCode = diagnosticCode(responseBody?.name)
      || diagnosticCode(responseBody?.code)
      || 'RESEND_API_ERROR';
    throw new ResendDeliveryError(response.status, errorCode);
  }
}

export function logResendFailure(label, error) {
  console.error(label, {
    status: error.status,
    code: error.code
  });
}
