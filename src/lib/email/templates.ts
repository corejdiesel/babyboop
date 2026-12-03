/**
 * Transactional and monthly emails as real, table-based HTML that survives
 * Gmail, Apple Mail and Outlook. Pure functions: data in, { subject, preheader,
 * html, text } out. No imports, so the server (a Worker or Supabase function)
 * can use the same file, and `npm run emails` renders samples to emails/.
 *
 * Privacy rule: emails never carry real photos or sounds. Photos appear only as
 * tiny blurred previews made on the parent's phone (≈20px, upscaled), with
 * "Photos are encrypted on Baby Boop" over them. One tap opens the reader.
 */

// TODO(real): EMAIL — send through the email provider (Resend/Postmark) from the scheduled send job; see runbook §Email.
export type Email = { subject: string; preheader: string; html: string; text: string };

const C = { ink: '#2A2125', muted: '#75696E', faint: '#B2A9AC', rose: '#E0479E', tint: '#FBE3F2', soft: '#EFEBE5', blue: '#C9E3F8', pink: '#F6B8DD', yellow: '#EDEB9A', line: '#E7E1DA' };
// "Soft glow": one grotesk everywhere. Hanken Grotesk where the client has it, system sans otherwise.
const SERIF = "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The ribbon header, drawn as inline SVG for Apple Mail and as a soft gradient bar everywhere else. */
const ribbon = `<div style="height:10px;line-height:10px;font-size:0;background:${C.pink};background-image:linear-gradient(90deg,${C.blue},${C.pink} 55%,${C.yellow});border-radius:10px 10px 0 0">&nbsp;</div>`;

function button(label: string, href: string, kind: 'ink' | 'rose' = 'ink') {
  const bg = kind === 'ink' ? C.ink : C.rose;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto"><tr><td bgcolor="${bg}" style="border-radius:999px">
<a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px">${esc(label)}</a></td></tr></table>`;
}

function shell({ preheader, body, footer }: { preheader: string; body: string; footer?: string }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>Baby Boop</title></head>
<body style="margin:0;padding:0;background:#ffffff;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;border:1px solid ${C.line};border-radius:12px">
<tr><td>${ribbon}</td></tr>
<tr><td style="padding:28px 28px 8px;font-family:${SANS};color:${C.ink}">
<div style="font-family:${SERIF};font-size:18px;font-weight:600;color:${C.ink}">baby boop</div>
</td></tr>
${body}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px"><tr><td style="padding:18px 28px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.faint};text-align:center">
${footer ?? 'You’re getting this because you’re in a Baby Boop family circle.'}<br>Baby Boop · Made in the UK with love · <a href="{{unsubscribe_url}}" style="color:${C.faint}">Email settings</a>
</td></tr></table>
</td></tr></table></body></html>`;
}

const p = (html: string, style = '') => `<tr><td style="padding:6px 28px;font-family:${SANS};font-size:16px;line-height:25px;color:${C.ink};${style}">${html}</td></tr>`;
const h = (title: string, italic = '') =>
  `<tr><td style="padding:6px 28px 10px;font-family:${SERIF};font-size:30px;line-height:36px;font-weight:600;color:${C.ink}">${esc(title)}${italic ? ` <i>${esc(italic)}</i>` : ''}</td></tr>`;
const kicker = (s: string) => `<tr><td style="padding:14px 28px 0;font-family:${SANS};font-size:11px;letter-spacing:1.2px;text-transform:uppercase;font-weight:800;color:${C.rose}">${esc(s)}</td></tr>`;
const gap = (n = 12) => `<tr><td style="height:${n}px;line-height:${n}px;font-size:0">&nbsp;</td></tr>`;

// ---------------- monthly issue ----------------

export type IssueEntry = { prompt?: string; text?: string; choice?: string; blurredPhotos: string[]; sounds?: number; videos?: number };
export type IssueData = {
  child: string;
  month: string;
  year: number;
  ageLine: string;
  from: string;
  entries: IssueEntry[];
  openUrl: string;
  sponsoredBy?: string;
};

/** A 2-up grid of blurred previews with the encrypted overlay. Background images degrade to the tint colour. */
function blurredGrid(urls: string[], openUrl: string) {
  const cells = urls.slice(0, 4).map(
    (u) => `<td width="50%" style="padding:3px"><a href="${esc(openUrl)}" style="text-decoration:none">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td height="150" valign="middle" align="center" bgcolor="${C.tint}" background="${esc(u)}" style="height:150px;border-radius:10px;background-color:${C.tint};background-image:url('${esc(u)}');background-size:cover;background-position:center">
<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.9);font-family:${SANS};font-size:12px;font-weight:700;color:${C.ink}">🔒 Tap to view</span>
</td></tr></table></a></td>`,
  );
  const rows: string[] = [];
  for (let i = 0; i < cells.length; i += 2) rows.push(`<tr>${cells[i]}${cells[i + 1] ?? '<td width="50%"></td>'}</tr>`);
  return `<tr><td style="padding:6px 25px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.join('')}</table></td></tr>`;
}

export function monthlyIssue(d: IssueData): Email {
  const subject = `${d.child}’s ${d.month} 💌`;
  const preheader = d.entries.find((e) => e.text)?.text?.slice(0, 90) ?? `This month’s little update from ${d.from}.`;
  const entries = d.entries
    .map((e) => {
      const parts = [
        e.prompt ? `<tr><td style="padding:14px 28px 2px;font-family:${SERIF};font-style:italic;font-size:19px;line-height:25px;color:${C.rose}">${esc(e.prompt)}</td></tr>` : '',
        e.choice ? p(`<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${C.soft};font-weight:700;font-size:14px">${esc(e.choice)}</span>`) : '',
        e.text ? p(esc(e.text)) : '',
        e.blurredPhotos.length ? blurredGrid(e.blurredPhotos, d.openUrl) : '',
        e.sounds || e.videos
          ? p(
              `<a href="${esc(d.openUrl)}" style="display:block;padding:12px 14px;border-radius:12px;background:#E6F2FC;color:${C.ink};text-decoration:none;font-weight:700;font-size:14px">${e.sounds ? `🎵 ${e.sounds === 1 ? 'A sound' : `${e.sounds} sounds`} to listen to` : ''}${e.sounds && e.videos ? ' · ' : ''}${e.videos ? `🎬 ${e.videos === 1 ? 'A video' : `${e.videos} videos`}` : ''}<br><span style="font-weight:500;color:${C.muted}">Encrypted, tap to open</span></a>`,
            )
          : '',
      ];
      return parts.join('');
    })
    .join(gap(10));

  const body = `
${kicker(`The ${d.month} issue`)}
${h(`${d.child}’s`, d.month)}
${p(`<span style="color:${C.muted};font-size:14px">${esc(d.ageLine)} · from ${esc(d.from)}</span>`)}
${gap(8)}
${entries}
${gap(18)}
<tr><td style="padding:0 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.tint}" style="border-radius:16px;padding:22px;text-align:center;font-family:${SANS}">
<div style="font-weight:700;font-size:16px;color:${C.ink}">🔒 Photos are encrypted on Baby Boop</div>
<div style="font-size:14px;line-height:20px;color:${C.muted};margin:6px 0 10px">Tap to view. You’ll confirm your phone once, then it just opens.</div>
${button(`See ${d.child}’s photos`, d.openUrl, 'rose')}
</td></tr></table></td></tr>
${d.sponsoredBy ? p(`<span style="font-size:13px;color:${C.muted}">This year of photos is kept open by ${esc(d.sponsoredBy)} 💛</span>`, 'text-align:center') : ''}
${gap(8)}
<tr><td style="padding:8px 28px 28px;text-align:center;font-family:${SERIF};font-style:italic;font-size:16px;color:${C.muted}">With love from ${esc(d.from)}</td></tr>`;

  const text = [
    `${d.child}’s ${d.month} ${d.year}`,
    `${d.ageLine} · from ${d.from}`,
    '',
    ...d.entries.map((e) => [e.prompt, e.choice, e.text, e.blurredPhotos.length ? `[${e.blurredPhotos.length} photos, encrypted: open on Baby Boop]` : ''].filter(Boolean).join('\n')),
    '',
    `See ${d.child}’s photos: ${d.openUrl}`,
  ].join('\n\n');

  return { subject, preheader, html: shell({ preheader, body }), text };
}

/** A fresh subject for people who didn't open the issue, sent 3 days later. */
export function resendSubject(child: string, month: string, highlight?: string) {
  return highlight ? `In case you missed it: ${highlight} 🥹` : `${child}’s ${month} is waiting for you`;
}

// ---------------- invites ----------------

export type InviteData = { parent: string; child: string; reader: string; url: string; via: 'sms' | 'email' | 'link'; code?: string };

export function invite(d: InviteData): Email {
  const subject = `${d.parent} added you to ${d.child}’s circle`;
  const preheader = `A private monthly update about ${d.child}. Photos stay encrypted.`;
  const body = `
${kicker('You’re invited')}
${h(`${d.child}’s little life,`, 'every month.')}
${p(`Hi ${esc(d.reader)}, ${esc(d.parent)} has added you to ${esc(d.child)}’s circle on Baby Boop. Once a month you’ll get one lovely update, with photos, little notes, and sometimes a giggle or two.`)}
${p(`To keep ${esc(d.child)}’s photos private, you’ll confirm your phone number once. After that they just open.`)}
${d.code ? p(`<div style="text-align:center;margin:10px 0"><span style="font-size:13px;color:${C.muted}">Your invite code</span><br><span style="font-family:${SANS};font-size:28px;letter-spacing:4px;font-weight:800">${esc(d.code)}</span></div>`) : ''}
${gap(6)}
<tr><td>${button('Join the circle', d.url)}</td></tr>
${p(`<span style="font-size:13px;color:${C.muted}">Didn’t expect this? You can ignore it, and you won’t hear from us again.</span>`, 'text-align:center;padding-bottom:28px')}`;
  return { subject, preheader, html: shell({ preheader, body }), text: `${subject}\n\nJoin: ${d.url}${d.code ? `\nCode: ${d.code}` : ''}` };
}

// ---------------- trial ending pair (7 days before) ----------------

export type TrialData = { parent: string; child: string; endsOn: string; photosKept: number; sponsorUrl: string; manageUrl: string };

export function trialEndingParent(d: TrialData): Email {
  const subject = `Your Pro trial ends ${d.endsOn}`;
  const preheader = `Nothing is deleted. Here’s what changes, and how the family can help.`;
  const body = `
${kicker('7 days to go')}
${h('Every photo stays', 'safe.')}
${p(`Hi ${esc(d.parent)}, your 6 months of Pro end on ${esc(d.endsOn)}. You’ve saved ${d.photosKept} photos of ${esc(d.child)} so far. None of them will be deleted.`)}
${p(`On Lite, the last 3 months stay fully open and each older month keeps one photo open. The rest stay locked until Pro is back on.`)}
${p(`We’ve also let your circle know, in case someone would like to sponsor it. You don’t need to do anything.`)}
<tr><td>${button('Keep Pro', d.manageUrl)}</td></tr>
${p(`<span style="font-size:13px;color:${C.muted}">Prefer Lite? Do nothing and it switches over on its own.</span>`, 'text-align:center;padding-bottom:28px')}`;
  return { subject, preheader, html: shell({ preheader, body }), text: `${subject}\n\n${d.manageUrl}` };
}

export function trialEndingCircle(d: TrialData & { reader: string }): Email {
  const subject = `Help keep ${d.child}’s photos open?`;
  const preheader = `${d.parent}’s free Pro ends ${d.endsOn}. Anyone in the circle can keep it going.`;
  const body = `
${kicker(`Sponsor ${d.child}’s newsletter`)}
${h(`Keep every month of ${d.child}`, 'open.')}
${p(`Hi ${esc(d.reader)}, ${esc(d.parent)}’s free Pro ends on ${esc(d.endsOn)}. After that, older months of ${esc(d.child)} show just one photo each.`)}
${p(`Anyone in the circle can sponsor Pro, or chip in together. ${esc(d.parent)} will see it was you.`)}
<tr><td>${button(`Sponsor ${d.child}’s newsletter`, d.sponsorUrl, 'rose')}</td></tr>
${p(`<span style="font-size:13px;color:${C.muted}">No pressure at all. Every photo is kept safe either way.</span>`, 'text-align:center;padding-bottom:28px')}`;
  return { subject, preheader, html: shell({ preheader, body }), text: `${subject}\n\n${d.sponsorUrl}` };
}

export function sponsorThanks(d: { parent: string; child: string; sponsor: string; until: string }): Email {
  const subject = `${d.sponsor} is keeping ${d.child}’s photos open 💛`;
  const preheader = `Pro is on until ${d.until}.`;
  const body = `
${kicker('Good news')}
${h(`${d.sponsor} sponsored`, `${d.child}’s newsletter.`)}
${p(`Hi ${esc(d.parent)}, every photo and video of ${esc(d.child)} is open again for the whole circle, until ${esc(d.until)}. Maybe send ${esc(d.sponsor)} a little thank-you?`)}
<tr><td style="padding-bottom:28px">${button('Say thank you', '{{thank_url}}')}</td></tr>`;
  return { subject, preheader, html: shell({ preheader, body }), text: subject };
}

// ---------------- year book ----------------

export function yearBookReminder(d: { parent: string; child: string; months: number; photos: number; bookUrl: string; price: string }): Email {
  const subject = `${d.child}’s first year, as a book?`;
  const preheader = `${d.months} issues and ${d.photos} photos, ready to print.`;
  const body = `
${kicker(`Month ${d.months}`)}
${h('A whole year,', 'on your shelf.')}
${p(`Hi ${esc(d.parent)}, you’re ${d.months} issues in. That’s ${d.photos} photos of ${esc(d.child)} and every little note you wrote.`)}
${p(`We’ve laid it out as a hardback year book. Have a look, swap any photo, and order it when you’re happy. Grandparents often like to pay for this one.`)}
<tr><td>${button('Preview the book', d.bookUrl)}</td></tr>
${p(`<span style="font-size:13px;color:${C.muted}">${esc(d.price)}, posted free in the UK.</span>`, 'text-align:center;padding-bottom:28px')}`;
  return { subject, preheader, html: shell({ preheader, body }), text: `${subject}\n\n${d.bookUrl}` };
}

// ---------------- gift card ----------------

export function giftCard(d: { from: string; to: string; gift: string; code: string; message?: string; redeemUrl: string }): Email {
  const subject = `${d.from} sent you a gift for the family 🎁`;
  const preheader = `${d.gift} on Baby Boop.`;
  const body = `
${kicker('A gift for you')}
${h(d.gift, '')}
${d.message ? p(`<i style="font-family:${SERIF};font-size:19px;color:${C.rose}">“${esc(d.message)}”</i><br><span style="color:${C.muted};font-size:14px">${esc(d.from)}</span>`) : ''}
${p(`<div style="text-align:center;margin:12px 0"><span style="font-size:13px;color:${C.muted}">Your gift code</span><br><span style="font-size:26px;letter-spacing:3px;font-weight:800">${esc(d.code)}</span></div>`)}
<tr><td style="padding-bottom:28px">${button('Open your gift', d.redeemUrl, 'rose')}</td></tr>`;
  return { subject, preheader, html: shell({ preheader, body }), text: `${subject}\n\nCode: ${d.code}\n${d.redeemUrl}` };
}

// ---------------- nudges ----------------

/** Prefilled WhatsApp text for the parent to forward to someone who hasn't opened the issue. */
export function whatsappNudge(d: { reader: string; child: string; month: string; url: string }) {
  const text = `Hi ${d.reader}! ${d.child}’s ${d.month} update is waiting for you 💌 ${d.url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
