"""Builds the HatiMint Careers pages under /careers/. Run tools/build.py; it runs this file too."""
import os,json
from build import ROOT,SITE,MAIL,PHONE,TEL,IC,SV,e,quote,btn,N,T
B='/careers/'
def wa(m): return f'https://wa.me/{PHONE}?text={quote("Hello HatiMint Careers, "+m)}'
ML=f'mailto:{MAIL}?subject={quote("HatiMint Careers enquiry")}'
LOGO='<picture><source media="(max-width:560px)" srcset="/careers/img/wordmark.svg" width="478" height="90"><img class="lgo" src="/careers/img/logo.svg" width="488" height="130" alt="HatiMint Career and Professional Services"></picture>'
LOGOW='<img class="lgw" src="/careers/img/logo-white.svg" width="488" height="130" alt="HatiMint Career and Professional Services">'
def img(i,alt,lazy=True): return f'<img src="/careers/img/{i}.webp?v=1" width="1500" height="1125" alt="{e(alt)}"{" loading=lazy" if lazy else " fetchpriority=high"}>'
CV=[
 dict(id='cv-revamp',n='CV revamps',img='cv',h='A CV that gets read.',p='We rewrite your CV around what you have achieved and the role you want next.',short='Rewritten, ATS-ready, in three formats',alt='A plain CV, a designed CV and a phone version of the same CV',need='a CV revamp',
  items=[('Full rewrite','Clear, achievement-focused wording in place of long lists of duties.'),('ATS-ready layout','Many employers sort applications with software first. We lay your CV out so that software can read it.'),('The right keywords','Matched to the role you are applying for, in plain language.'),('Professional summary','A short opening that says who you are and what you bring.'),('Three versions','One for online applications, one to print or email, and one that reads well on a phone.')]),
 dict(id='cover-letters',n='Cover letters',img='letter',h='A letter that sounds like you.',p='Written for one role and one employer, so it never reads like a template.',short='Written for the role you want',alt='A cover letter on a desk beside a pen, glasses and a sealed envelope',need='a cover letter',
  items=[('Cover letters','One page that links your experience to what the employer asked for.'),('Letters of application','For schools, institutions and formal applications that ask for more detail.'),('Personal statements','For courses, scholarships and professional programmes.'),('Email introductions','A short message to send with your CV attached.')]),
 dict(id='linkedin-profiles',n='LinkedIn profiles',img='profile',h='A profile recruiters can find.',p='We turn a half-finished page into one that explains your work and shows up in searches.',short='Headline, summary and experience',alt='A laptop showing a finished professional profile',need='a LinkedIn profile makeover',
  items=[('Headline','A clear line that says what you do and for whom.'),('About section','Your story in a few short paragraphs, in your own voice.'),('Experience','Matched to your CV, so the two tell the same story.'),('Skills and settings','The skills recruiters search for, and the settings that help them see you.')]),
 dict(id='interview-preparation',n='Interview preparation',img='interview',h='Walk in prepared. Walk out confident.',p='One-to-one interview coaching for teaching posts, leadership roles and professional jobs in any field.',short='Practice, feedback and strong examples',alt='Two chairs facing each other across a small table with a CV and water glasses',need='interview preparation',
  items=[('Mock interviews','A practice interview for your role, with detailed feedback afterwards.'),('Tough questions','Strong answers to difficult and competency questions.'),('Telling your story','Your strengths, your impact and any career gaps, explained well.'),('Demo lessons and presentations','Preparation for the part where they ask you to show your work.'),('Online and panel interviews','How to come across well on a screen or in front of several people.'),('Smart questions to ask','So the conversation goes both ways.')]),
 dict(id='career-coaching',n='Career coaching',img='coaching',h='Work out your next move.',p='One-to-one guidance when you want a change, a promotion or a fresh start.',short='One-to-one guidance and a clear plan',alt='An open notebook with a career plan written on two pages',need='career guidance and coaching',
  items=[('Career direction','Look at what you do well, what you enjoy and where it could lead.'),('Changing field','Find the experience that carries over, and learn to explain it.'),('Promotion and growth','Plan the steps towards the next role where you already work.'),('A job search plan','Where to look, what to send and when to follow up.')]),
 dict(id='personal-branding',n='Personal branding',img='brand',h='Be known for what you do best.',p='One clear message about you, repeated everywhere an employer or client might look.',short='One clear message, everywhere',alt='A business card, a phone and a notebook carrying the same name and message',need='personal branding and career positioning',
  items=[('Career positioning','Decide what you want to be known for, and say it in a sentence.'),('Professional summaries','Short and long versions, ready for websites, events and applications.'),('Matching documents','Your CV, letter and profile with one look and one message.')]),
]
NAV=[('services','Services'),('how-it-works','How it works'),('contact','Contact')]
def sw(on):
    a=lambda h,t,o:f'<a href="{h}"{" aria-current=true" if o else ""}>{t}</a>'
    return f'<div class="sw"><div>{a("/","HatiMint Studio",on=="s")}{a(B,"HatiMint Careers",on=="c")}</div></div>'
def end(h='Your next role starts with a message.',p='Send your current CV on WhatsApp, or call. You get a clear price before any work starts.',m='I would like help with my career documents.'):
    return f'<section class="end"><div class="w"><div><h2>{h}</h2><p>{p}</p></div><div class="bt">{btn("Message us on WhatsApp",wa(m))}{btn("Call "+TEL,"tel:+"+PHONE,"ln")}</div></div></section>'
URLS=[]
def page(path,title,desc,body,cur=''):
    url=SITE+B+(path+'/' if path else ''); URLS.append(url)
    nav=''.join(f'<a href="{B}{a}/"{" aria-current=page" if cur==a else ""}>{b}</a>' for a,b in NAV); sv=''.join(f'<a href="{B}{s["id"]}/">{s["n"]}</a>' for s in CV)
    h=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="HatiMint Careers"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/careers/img/share.png?v=1"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/careers/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="{N}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&amp;family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600&amp;display=swap">
<link rel="stylesheet" href="/style.css?v=7"><link rel="stylesheet" href="/careers/careers.css?v=2">
<script src="/careers/careers.js?v=1" defer></script>
</head>
<body class="cr">
<a class="skip" href="#main">Skip to content</a>
{sw("c")}
<header><div class="hd"><a href="{B}" aria-label="HatiMint Careers home">{LOGO}</a><nav class="dn" aria-label="Main">{nav}</nav>{btn("Send your CV",wa("I would like to send you my CV."),"sm")}<details class="mn"><summary>Menu</summary><nav aria-label="Menu"><a href="{B}">Careers home</a>{nav}<hr>{sv}</nav></details></div></header>
<main id="main">
{body}
</main>
<footer><div class="w"><div><a href="{B}" aria-label="HatiMint Careers home">{LOGOW}</a><p class="pl">Your career, freshly minted.</p></div><div class="fc"><b>Services</b>{sv}</div><div class="fc"><b>HatiMint</b><a href="{B}how-it-works/">How it works</a><a href="{B}contact/">Contact</a><a href="/">HatiMint Studio</a></div><div class="fc"><b>Talk to us</b><span class="num"><a href="{wa("I would like help with my career documents.")}" aria-label="WhatsApp {TEL}">{IC["wl"]}</a><a href="tel:+{PHONE}" aria-label="Call {TEL}">{IC["pl"]}<span>{TEL}</span></a></span><a href="{ML}">{MAIL}</a></div><p class="sm2">© 2026 HatiMint Career and Professional Services. The CVs and profiles pictured are samples with invented names.</p></div></footer>
</body>
</html>
'''
    f=os.path.join(ROOT,'careers',path,'index.html'); os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'w').write(h)
def tile(s): return f'<a class="tile" href="{B}{s["id"]}/"><span class="im">{img(s["img"],s["alt"])}</span><span class="cp"><b>{s["n"]}</b><span>{s["short"]}</span></span></a>'
ST=[('Share','Send your current CV and tell us the role or career move you are aiming for.'),('Craft','Your coach rewrites it and positions you for that role.'),('Apply with confidence','You receive versions for online applications, print and phone, ready to send.')]
steps=lambda t:'<ol>'+''.join(f'<li><{t}>{a}</{t}><p>{b}</p></li>' for a,b in ST)+'</ol>'
P=json.load(open(os.path.join(ROOT,'tools/careers-hero.json')))
tx=lambda k,s,w,f,t,wt:f'<text id="t-{k}" data-s="{s}" data-w="{w}" transform="translate({P[k][0]} {P[k][1]}) rotate(4)" fill="{f}" font-weight="{wt}" style="font-size:{s}px">{t}</text>'
page('','HatiMint Careers | CVs, cover letters and career coaching','CV revamps, cover letters, LinkedIn profiles, interview preparation and career coaching for professionals in every field.',f'''<section class="hero"><div class="ph"><div class="in"><img src="/careers/img/hero.webp?v=1" width="1800" height="960" alt="A printed CV on a navy desk with a pen, glasses and a cup of coffee" fetchpriority="high"><svg class="ov" viewBox="0 0 1800 960" aria-hidden="true">{tx("name",50,500,N,"Your Name",700)}{tx("role",24,500,T,"The job you want",700)}</svg></div></div>
<div class="tx"><h1>Your career, <i>freshly minted.</i></h1><p>Type your name and the job you want. See how it looks on a CV.</p><form id="try"><label for="n1">Your name</label><input id="n1" type="text" maxlength="30" autocomplete="name" placeholder="e.g. Amani Otieno"><label for="n2">The job you want</label><input id="n2" type="text" maxlength="36" autocomplete="off" placeholder="e.g. Project Manager"></form><a class="btn" id="send" href="{wa("I would like help with my CV.")}">Start on WhatsApp</a></div></section>
<section class="b ms"><div class="w two"><div><h2>Is your CV getting you <i>interviews?</i></h2><p class="yes">If you say yes to any of these, HatiMint can help.</p></div><ul class="qs"><li>Applying, but not hearing back?</li><li>Not sure your CV gets past screening software?</li><li>Changing careers or moving abroad?</li><li>Ready to step up into a leadership role?</li></ul></div></section>
<section class="b"><div class="w"><div class="hh"><h2>Everything you need to apply.</h2><p>For teachers, educators and professionals in every field, wherever your career takes you.</p></div><div class="six">{"".join(map(tile,CV))}</div></div></section>
<section class="b nv"><div class="w"><h2>Three steps to a stronger application</h2><div class="st3">{steps("h3")}</div></div></section>
<section class="b ms"><div class="w two"><div><h2>Written by a coach, one person at a time.</h2></div><dl class="why"><div><dt>Get shortlisted</dt><dd>Keyword-rich documents, laid out so that screening software can read them.</dd></div><div><dt>Stand out</dt><dd>Achievement-focused writing that shows what you have actually done.</dd></div><div><dt>Expert-crafted</dt><dd>Crafted one-to-one by an expert careers and professional coach.</dd></div></dl></div></section>{end()}''')
page('services','Services | HatiMint Careers','CV revamps, cover letters, LinkedIn profiles, interview preparation, career coaching and personal branding.',f'<section class="b pt"><div class="w hh"><h1>How we can help</h1><p>Take one service, or put them together for a full application.</p></div></section><section class="rows">'+''.join(f'<article><a class="im" href="{B}{s["id"]}/" tabindex="-1" aria-hidden="true">{img(s["img"],"",i>0)}</a><div><h2><a href="{B}{s["id"]}/">{s["n"]}</a></h2><ul>{"".join(f"<li>{a}</li>" for a,_ in s["items"])}</ul><a class="go" href="{B}{s["id"]}/">More about {s["n"] if s["n"][0:2] in ("CV","Li") else s["n"].lower()}</a></div></article>' for i,s in enumerate(CV))+'</section>'+end(),'services')
for i,s in enumerate(CV):
    nm=s['n'] if s['n'][:2] in('CV','Li') else s['n'].lower()
    page(s['id'],f'{s["n"]} | HatiMint Careers',s['p'],f'''<section class="top"><div class="tt"><a class="bk" href="{B}services/">All career services</a><h1>{s["h"]}</h1><p>{s["p"]}</p>{btn("Ask about "+nm,wa(f"I would like {s['need']}."))}</div>{img(s["img"],s["alt"],False)}</section>
<section class="b"><div class="w"><h2>What you get</h2><dl class="items">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in s["items"])}</dl></div></section>
<section class="b ms"><div class="w"><h2>Goes well with</h2><div class="pair">{tile(CV[(i+1)%6])}{tile(CV[(i+2)%6])}</div></div></section>{end('Ready when you are.',m=f"I would like {s['need']}.")}''','services')
page('how-it-works','How it works | HatiMint Careers','Share your CV, let your coach craft it, and apply with confidence.',f'<section class="b pt"><div class="w hh"><h1>How it works</h1><p>Three steps, all of them possible over WhatsApp, email or a phone call.</p></div></section><section class="b st"><div class="w">{steps("h2")}</div></section><section class="b ms"><div class="w two"><div><h2>Useful to have ready</h2></div><ul class="tk"><li>Your current CV, even if it is old or unfinished</li><li>The job advert, or the kind of role you want</li><li>Dates and job titles for the last ten years</li><li>Results you are proud of: numbers, projects, awards</li><li>Your closing date, if there is one</li></ul></div></section>{end("Start with step one.")}','how-it-works')
page('contact','Contact | HatiMint Careers',f'WhatsApp or call HatiMint Careers on {TEL}, or send an email.',f'''<section class="b pt ctc"><div class="w two"><div><h1>Tell us where you want to go.</h1><p>Fill in the short form and WhatsApp opens with your message written. You can attach your CV there before you press send.</p><div class="dt"><div class="row"><span>WhatsApp or call</span><div class="num"><a href="{wa("I would like help with my career documents.")}" aria-label="WhatsApp {TEL}">{IC["wa"]}</a><a href="tel:+{PHONE}" aria-label="Call {TEL}">{IC["ph"]}<b>{TEL}</b></a></div></div><a href="{ML}"><span>Email</span>{MAIL}</a></div></div>
<form id="ask" class="fm"><label for="c1">Your name</label><input id="c1" autocomplete="name"><label for="c2">The job or move you are aiming for</label><input id="c2" autocomplete="off"><fieldset><legend>What do you need?</legend>{"".join(f'<label class="ck"><input type="checkbox" value="{s["need"].removeprefix("a ")}"><span>{s["n"]}</span></label>' for s in CV)}</fieldset><label for="c3">Closing date or anything else</label><textarea id="c3" rows="3"></textarea><button class="btn" type="submit">Open in WhatsApp</button></form></div></section>''','contact')
p=os.path.join(ROOT,'sitemap.xml'); x=open(p).read().replace('</urlset>',''.join(f'<url><loc>{u}</loc></url>' for u in URLS)+'</urlset>'); open(p,'w').write(x)
