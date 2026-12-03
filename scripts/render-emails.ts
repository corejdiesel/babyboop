// Renders every email template with sample data to emails/*.html for review.
// Run: npm run emails
import { mkdirSync, writeFileSync } from 'node:fs';

import { SAMPLES } from '../src/lib/email/samples';

mkdirSync('emails', { recursive: true });
for (const [name, e] of Object.entries(SAMPLES)) {
  writeFileSync(`emails/${name}.html`, e.html);
  console.log(`emails/${name}.html  ·  ${e.subject}`);
}
