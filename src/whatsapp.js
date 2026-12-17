// Builds the WhatsApp link for the project-inquiry form.
// Kept free of DOM code so it can be unit-tested in Node.

export const WHATSAPP_NUMBER = '923081110707';

const clean = (value) => String(value ?? '').trim();

export function buildInquiryMessage({ name, phone, email, company, needs = [], budget, details } = {}) {
  const lines = [
    'Hello VELOQ, I would like to submit a project inquiry:',
    '',
    `Name: ${clean(name)}`,
    `Phone: ${clean(phone)}`,
    `Email: ${clean(email)}`,
    `Company: ${clean(company) || 'N/A'}`,
    `Needs: ${needs.map(clean).filter(Boolean).join(', ') || 'N/A'}`,
    `Budget: ${clean(budget) || 'Not specified'}`,
    `Details: ${clean(details) || 'N/A'}`,
  ];
  return lines.join('\n');
}

export function buildWhatsAppUrl(fields, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(buildInquiryMessage(fields))}`;
}
