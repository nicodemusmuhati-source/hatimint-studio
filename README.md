# HatiMint Studio

Website for hatimintstudio.com. Pushing to `main` publishes it.

- Words and pages: edit `tools/build.py`, then run `python3 tools/build.py`. Don't edit the `index.html` files directly; the script rewrites them.
- Look and layout: `style.css`
- Name preview and contact form: `site.js`

## HatiMint Careers
The pages under `/careers/` are written in `tools/careers.py` and built by the same command, `python3 tools/build.py`.

## The Send your CV form
`worker/` receives the form and emails it through Cloudflare Email Routing. It needs one secret, `INBOX`: a verified destination address. Until it is set, the form opens WhatsApp instead.

## Order receipts
Each request gets an order number and a one-page PDF (`worker/ack.js`), which the form offers to download and `thank()` emails to the client from website@hatimintstudio.com, with replies to sema@. The signature and the "Received" stamp come from `BOOKS`, so the page is unsigned until HatiMint has loaded them in the Invoice tab.

## Free ATS check
`careers/ats-checker/engine.js` holds the checks and scores, `ats.js` the page. Files are read in the browser and never uploaded. Each check sends only its score and match to `worker/count.js`, without a name. HatiMint sees the totals at `/careers/report/use/`. `lib/` holds pdf.js (Apache 2.0) and mammoth (BSD).

## Client requests
The form emails the request and keeps a private copy in the `JOBS` Durable Object (`worker/jobs.js`) for 30 days. The email button opens `/careers/cv-maker/?job=<id>`, which needs the usual sign-in, and fills in the details and files.

## CV maker
`/careers/cv-maker/` (same sign-in) writes and designs client CVs. `designs.js` is the design store (the first three designs are the defaults every client receives), `write.js` the requests to the writing help, `maker.js` the editor, `worker/ai.js` the writing help: Workers AI free allowance, or Claude when the `ANTHROPIC_API_KEY` secret is set. Every design can be shown as two columns, one column or plain ATS, split into pages or as one long page (`d.format`, `d.flow`). Text between single angle marks (‹ ›) is an estimate: every PDF and Word file highlights it and is labelled a review copy until it is confirmed in the Edit tab. Sections can be moved on the preview or in the "Move sections" list: `d.order` holds the order and `d.place` the column, and `layout()` in `designs.js` gives both to every design, the Word file and the ATS score. Missing facts are never asked for: `complete()` fills them after writing and before a download, with `HMASK.figures`, or with the built-in table `USUAL` when the writing help is unavailable. Cover letters and summaries use `firm()`, which leaves unconfirmed estimates out. The Edit tab takes change requests in plain words (`HMASK.change`), the Cover letter tab writes a letter, and the Check tab makes the premium report by opening `/careers/report/` in a hidden frame and calling `HMREPORT`. CVs are saved in the `CLIENTS` Durable Object (`worker/clients.js`) with up to 20 earlier versions each, and the browser keeps a working copy. `lib/` holds docx (MIT) and fonts (OFL).

## Client reports
`/careers/report/` makes premium reports as PDFs. `worker/report.js` signs in with a code emailed to the `INBOX` address. Client files stay on the device, and the job description is checked line by line in `report.js`, and `download.js` makes the PDF there with pdfmake (MIT).

## Questions for clients
"Send to client" in the CV maker makes a form (`worker/asks.js`, the `ASKS` Durable Object, 30 days) and emails its link. The client answers at `/careers/answers/#<number>`, and the CV maker looks for answers every 30 seconds and puts them in with `settle()`. A client can be emailed only when the `RESEND_API_KEY` secret is set (Resend, with hatimintstudio.com verified there) or the account is on Workers Paid with Email Sending. Until then the CV maker offers the link for WhatsApp or email.

Cover letters have their own questions ("Ask the client first" under Cover letter). `HMASK.probe` fits the three signature questions to the profession and takes the others from the job description, each with a draft answer from the CV that has gaps in [brackets] and never a guess. The form goes out through the same `asks.js`, marked `--letter`, so it can be open beside the CV form. Answers are kept in `d.lq` and lead the letter request (`told1` in write.js).

## Invoices and receipts
The Invoice tab of the CV maker (`books.js`) makes numbered invoices and receipts for the open client. `worker/books.js` keeps them in the `BOOKS` Durable Object under the CV's id. Numbers are never reused and mistakes are cancelled, not deleted. The signature and stamps are uploaded once by HatiMint and live only in `BOOKS`. Never put them in this public repository.

## Send to client
The Send tab of the CV maker emails the client in one message. HatiMint ticks what goes: the CV (every design), the cover letter, and any of the client's invoices and receipts. PDFs are sent; a Word copy of the final CV or cover letter goes only when ticked, for a client who asked for one. The email introduction goes only with the cover letter, as a Word file the client can copy from. The subject and a formal message are written from the ticks and can be edited. A CV that is not yet approved, or not paid in full, goes as a review copy: every PDF says FOR REVIEW ONLY, and the message says so. The files are made in the browser by `pack()` in `maker.js`, the same code as "Download all", and `worker/deliver.js` sends them through `mail()` in `asks.js` (Resend, up to about 36 MB). Each sending is noted under the client in `d.delivered`.

## Writing helpers and backups
- Order: Claude API key (`ANTHROPIC_API_KEY`, if set), Cloudflare Workers AI, the backups in `worker/ai.js`, then the one-paste route with the user's own Claude account.
- Backups switch on when their secret is set in Cloudflare: `SAMBANOVA_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `AI_GATEWAY_API_KEY`, `CEREBRAS_API_KEY`, `SCALEWAY_API_KEY`, `BASETEN_API_KEY`, `ZAI_API_KEY`. OVHcloud needs no key: the Worker tries it, then `spare.js` tries it from the browser, where the limit of two requests a minute is the user's own. Never put a key in this repository.
- The client's name, email and phone are hidden before a request goes to a backup.
- "Test the backup helpers" under Start sends one tiny request to each.
- Cover letters: rules are `LETTER` in `write.js`, and `faults()` in `maker.js` sends a weak letter back once.
- Sources of the writing rules: the owner's own standards, Harvard FAS Mignone Center for Career Success (cover letter page, undergraduate and graduate guides), Harvard Extension School, HBS Alumni and IAT Kenya. The rules are in our own words. Never copy text or sample letters from these guides into the repository.
- The job description is the compass for both writers: rules in `RULES` and `LETTER`, checks in `lint()` and `faults()`.

## Register of cover letters
Letters are formal and human: they lead with what the person stands for, show how it guides their practice, and use results only as support. No stories, no slogans and no recital of duties. The rules are `LETTER` and the short passages `BITS` in `write.js`, and `faults()` in `maker.js` checks each one. No two letters may look alike: `kindred()` in `maker.js` gives each client one of six `SHAPES`, never one already used with the same employer, and `faults()` compares every letter with those of the other clients (`letters()` in `worker/clients.js`). The other letters never leave the CV maker. With a job description or an employer, the CV (`aim()`) and the letter are written for it. With neither, both are written for general use (`general()`).

## Employer information for cover letters
The Cover letter tab takes the job description, the employer's profile (PDF, Word or text) and its website. `site.js` asks `worker/site.js` for the page and up to five pages about who the employer is, and picks out the words in the browser. The worker opens public addresses only, keeps nothing and identifies itself honestly. A website that refuses automatic readers is left alone, and the user is asked to paste the text. The texts are kept with the CV in `letter.profile` and `letter.web`, and `brief()` in `write.js` tells the writer how to use them.

## HatiMint Studio invoices
`/careers/report/studio/` (same sign-in) uses the same code: `books.js` reads `data-brand="studio"` from the page and takes its name, logo and footer from `Z`. The records are separate (`BOOKS`, object `studio`) and the numbers start with `HMS`. The signature is the same, the stamps are HatiMint Studio's own, and both live only in `BOOKS`.

## Letter-only clients, the email introduction and the belief
- Under "Start", "Cover letter only" sets `d.only='letter'`: the old CV is read for its facts and never rewritten, and the CV steps are hidden. "They want a CV too" (`tocv()`) turns the same record into a full CV client, keeps the letter (`d.was='letter'`) and leaves the letter off the new invoice.
- `d.docs` holds the text of any other documents from the client and goes into every writing request.
- Every letter and CV gets an email introduction (`hello()`), with a plain version when no writing help answers. It is in "Download all".
- Every CV summary must state a philosophical belief. `HMATS.creed()` finds the sentence, and no CV or Word file can be downloaded without it.
- Every letter, with or without a CV, follows one process: questions prepared by themselves (`prep()`), the client's answers, the letter, the checks, the email introduction. No letter is written by itself before an answer is in; a first draft without answers is possible and is marked as one.
- Professional portfolios are sold on both sites: `/professional-portfolios/` (Studio, for people who sell their work) and `/careers/professional-portfolios/` (Careers, for people applying for jobs). Each page points to the other.

The HatiMint Studio contact form posts to `/api/studio` (`worker/enquiry.js`). It emails the request to INBOX, gives the client an order receipt (`worker/ack.js`) and falls back to WhatsApp.

Review copies: every CV and letter PDF carries a FOR REVIEW ONLY watermark on every page until the client has approved the CV ("Client approved") and every invoice for that CV is paid in full. Word files are withheld until then.
