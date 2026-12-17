import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInquiryMessage, buildWhatsAppUrl, WHATSAPP_NUMBER } from '../src/whatsapp.js';

test('message lists every field on its own line, trimmed', () => {
  const msg = buildInquiryMessage({
    name: '  Ali  ', phone: '0300 1234567', email: 'ali@example.com', company: 'Ali Co',
    needs: ['Website', 'AI Solution'], budget: '$500–$1,000', details: ' A shop site ',
  });
  assert.equal(msg, [
    'Hello VELOQ, I would like to submit a project inquiry:',
    '',
    'Name: Ali',
    'Phone: 0300 1234567',
    'Email: ali@example.com',
    'Company: Ali Co',
    'Needs: Website, AI Solution',
    'Budget: $500–$1,000',
    'Details: A shop site',
  ].join('\n'));
});

test('optional fields fall back to N/A / Not specified', () => {
  const msg = buildInquiryMessage({ name: 'Sara', phone: '1', email: 'a@b.co' });
  assert.match(msg, /Company: N\/A/);
  assert.match(msg, /Needs: N\/A/);
  assert.match(msg, /Budget: Not specified/);
  assert.match(msg, /Details: N\/A/);
});

test('no line starts with stray spaces (the old template literal added four)', () => {
  const msg = buildInquiryMessage({ name: 'x', phone: 'y', email: 'z' });
  for (const line of msg.split('\n')) assert.equal(line, line.trimStart());
});

test('URL points at the VELOQ number and encodes the message', () => {
  const url = buildWhatsAppUrl({ name: 'A & B', phone: '+92', email: 'e@x.y', details: 'line1\nline2' });
  assert.ok(url.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`));
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.match(text, /Name: A & B/);
  assert.match(text, /Details: line1\nline2/);
  assert.ok(!url.includes(' '), 'spaces must be encoded');
});
