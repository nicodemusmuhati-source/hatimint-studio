// Spots cold sales pitches sent through the order forms ("we found errors on your website", SEO offers).
// A pitch still reaches the inbox, marked in the subject, but gets no order receipt and no copy in the CV maker.
// A real client may ask for SEO or digital marketing for their own business, so one signal alone is never enough.
const SIGNS = [
  [/\byour (web ?)?site\b[^.!?\n]{0,80}\b(errors?|issues?|seo|rank\w*|traffic|google|visib\w*|back ?end|problems?|broken)\b|\b(errors?|issues?|seo|broken links?)\b[^.!?\n]{0,60}\byour (web ?)?site\b/i, 2],
  [/\bwe (ran|found|noticed|checked|reviewed|audited|analy[sz]ed)\b|\b(found|noticed) (several|some|many|a few) (errors|issues|problems)\b/i, 1],
  [/\b(4xx|404 errors?|broken links|meta descriptions?|alt text|page titles?|backlinks?|domain authority|core web vitals|page speed)\b/i, 1],
  [/\b(reply|respond) (to us )?with\b|\b(\d{1,2}|twenty|fifteen|thirty)[- ]minute (call|conversation|chat)\b|\bsend (you )?(the |a )?(proposal|quote|price list|audit|report)\b|\bproposal (&|and) references\b|\byour phone number and a time\b/i, 1],
  [/\bdear (business )?owner\b|\bhatimint ?studio\.com\b|\bhatimint\.com\b/i, 1],
  [/\b(first page of google|top of google|rank (higher|on google)|more (traffic|leads)|lead generation|guest post|white ?label|outsourc\w+)\b/i, 1],
  [/\b(digital marketing|seo|web design|marketing) (agency|company|expert|consultant|specialist)\b/i, 1],
];
export const pitch = (...parts) => { const t = parts.filter(Boolean).join('\n'); return SIGNS.reduce((n, [r, w]) => n + (r.test(t) ? w : 0), 0) >= 3 };
