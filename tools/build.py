"""Builds every page of hatimintstudio.com. Edit the words below, then run: python3 tools/build.py"""
import os,html,json
from urllib.parse import quote
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); e=html.escape
N,T,F,S,G='#14213D','#1F6F78','#2E9E8F','#8FD3C1','#E5A32E'
PHONE='254702337830'; MAIL='n.muhati@muhatilearning.com'; SITE='https://hatimintstudio.com'
def wa(msg): return f'https://wa.me/{PHONE}?text={quote("Hello HatiMint Studio, "+msg)}'
def leaf(w,fill,cut,st=''): return f'<svg aria-hidden="true" width="{w}" height="{w}" viewBox="0 0 24 24" style="flex:none;{st}"><g transform="rotate(35 12 12)"><path d="M12 1.5C16.6 4.9 18.6 10.1 12 22.5C5.4 10.1 7.4 4.9 12 1.5z" fill="{fill}"/><path d="M12 1.5c.7-1 1.6-1.4 2.7-1.4" stroke="{fill}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g><path transform="translate(11.5 7) scale(.85)" d="M0 0V7L1.7 5.4L2.9 8L4.1 7.4L2.9 4.9H5.2z" fill="{cut}"/></svg>'
def logo(s,ink,mint,lf,cut): return f'<span class="lg" style="font-size:{s}px;color:{ink}"><span class="l1"><b>Hati</b><span style="color:{mint}">Mint</span>{leaf(round(s*.56,1),lf,cut,f"margin:-{s*.19:.1f}px 0 0 1px")}</span><span class="l2">STUDIO<svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 6C25 1 55 0 100 3C65 4 35 6 2 10z" fill="{G}"/></svg></span></span>'

SV=[
 dict(id='websites',n='Websites',img='web',h='A website that brings customers to you.',p='Your own address online, where people see what you sell, find where you are and message you straight away.',short='Business sites, online shops, hosting',alt='A laptop and phone showing a business website',need='a website',
  items=[('Business websites','Several pages about what you do, where you are and how to reach you.'),('Online shops','Your products with photos and prices, sorted so people find things quickly.'),('WhatsApp ordering','A button on every product that opens a chat with the order already written.'),('Domain names','A web address in your business name. We buy it and set it up for you.'),('Professional email','Addresses such as info@yourbusiness.com that arrive in the inbox you already use.'),('Hosting and updates','We keep the site online and change prices, photos and wording when you ask.')]),
 dict(id='branding',n='Brand identity',img='brand',h='Look like one business, everywhere.',p='A logo people remember, carried through every page, card and stamp you hand out.',short='Logos, letterheads, stamps and seals',alt='Letterhead, envelope, notebook, business cards and a rubber stamp in one matching design',need='a logo and branding',
  items=[('Logos','Drawn for your business, with versions for print, screens and clothing.'),('Colours and lettering','A set that stays the same on your sign, your site and your shirts.'),('Slogans','A short line that tells people what you stand for.'),('Letterheads','Ready to type into, with your contacts laid out clearly.'),('Company stamps and seals','Designed to match your logo and stay readable in ink.'),('Receipt and invoice books','Printed books that carry your name on every sale.')]),
 dict(id='print',n='Print',img='print',h='Be seen from across the road.',p='Banners, signs and cards that are easy to read and hard to walk past.',short='Banners, cards, posters, shop signs',alt='Two roll-up banners and a framed poster in a bright room',need='printed materials',
  items=[('Business cards','Something good to leave behind after every conversation.'),('Banners and roll-up banners','For shop fronts, stands, meetings and roadshows.'),('Posters, flyers and brochures','One clear message, with room for the details people ask about.'),('Stickers and labels','For packaging, bottles, boxes and products.'),('Calendars','Your name on a customer’s wall all year.'),('Shop signs and vehicle branding','Your name on the building and on the road.')]),
 dict(id='branded-wear',n='Branded wear',img='wear',h='Your team, wearing your name.',p='Shirts, caps and coats for workshops, shops, schools, churches and teams.',short='T-shirts, caps, coats and kits',alt='A navy T-shirt and a white T-shirt on hangers, with a teal cap',need='branded clothing',
  items=[('T-shirts and polos','For staff, promotions and group events.'),('Hoodies','Warm, and worn long after the event is over.'),('Caps','Your logo at eye level.'),('Workshop coats and aprons','Hard-wearing cover for workshops, kitchens and salons.'),('Reflector jackets','For riders, drivers and site teams who need to be seen.'),('School and team kits','Matching sets with names or numbers if you want them.')]),
 dict(id='gifts',n='Branded gifts',img='gifts',h='Gifts people keep using.',p='Useful things with your name on them, for customers, staff and guests.',short='Mugs, bottles, notebooks, bags',alt='A mug, carrier bag, water bottle, notebooks and pen carrying a logo',need='branded gifts',
  items=[('Mugs','On a desk every morning.'),('Pens and notebooks','For meetings, trainings and new customers.'),('Water bottles','Good for schools, gyms and teams.'),('Tote bags','Carried around town with your name on the side.'),('Key holders','Small, affordable and handled every day.')]),
 dict(id='digital-marketing',n='Digital marketing',img='digital',h='Be found when people search.',p='We set up your pages, design your posts and help nearby customers find you.',short='Social pages, Google, adverts',alt='Two phones showing a social media post and a map listing',need='digital marketing',
  items=[('Social media pages','Facebook, Instagram and TikTok set up with your logo and contacts.'),('Social media posters','Offers and announcements sized for each app and for WhatsApp Status.'),('Google Business Profile','So your location, hours and phone number show up on Google and Maps.'),('Google Ads','Adverts for people searching for what you sell, within a budget you set.'),('Photo watermarking','Your name on your product photos, so they lead back to you when shared.')]),
 dict(id='events',n='Events',img='events',h='Make the day look the part.',p='Matching banners, programmes and T-shirts for the days people remember.',short='Weddings, graduations, fundraisers',alt='A congratulations banner with bunting above programmes, a cap and a mug',need='event printing',
  items=[('Weddings','Programmes, welcome banners and T-shirts for the bridal party.'),('Graduations','Banners and T-shirts with the graduate’s name and class.'),('Church events','Programmes, banners and choir or youth T-shirts.'),('Fundraisers','Posters, banners and cards that explain the cause clearly.')]),
]
NAV=[('services','Services'),('our-work','Our work'),('how-it-works','How it works'),('contact','Contact')]
def img(i,alt,cls='',lazy=True): return f'<img src="/img/{i}.webp?v=2" width="1500" height="1125" alt="{e(alt)}"{" loading=lazy" if lazy else " fetchpriority=high"}{f" class={cls}" if cls else ""}>'
def btn(t,h,c=''): return f'<a class="btn {c}" href="{h}">{t}</a>'
def cta(h='Tell us the name. We will do the rest.',p='Send a message on WhatsApp with what you need. You get a clear price before any work starts.',msg='I would like to ask about your services.'):
    return f'<section class="end"><div class="w"><div><h2>{h}</h2><p>{p}</p></div><div class="bt">{btn("Message us on WhatsApp",wa(msg))}{btn("Other ways to reach us","/contact/","ln")}</div></div></section>'
def page(path,title,desc,body,cur='',share='share.png'):
    url=f'{SITE}/{path+"/" if path else ""}'
    nav=''.join(f'<a href="/{a}/"{" aria-current=page" if cur==a else ""}>{b}</a>' for a,b in NAV)
    robots='<meta name="robots" content="noindex">' if path=='404' else f'<link rel="canonical" href="{url}">'
    h=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}
<meta property="og:type" content="website"><meta property="og:site_name" content="HatiMint Studio"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/img/{share}?v=2"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icon-180.png"><meta name="theme-color" content="{N}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&amp;family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,600&amp;display=swap">
<link rel="stylesheet" href="/style.css?v=5">
<script src="/site.js?v=5" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="hd"><a href="/" aria-label="HatiMint Studio home">{logo(36,N,T,F,'#fff')}</a><nav class="dn" aria-label="Main">{nav}</nav>{btn("Start on WhatsApp",wa("I would like to ask about your services."),"sm")}<details class="mn"><summary>Menu</summary><nav aria-label="Menu"><a href="/">Home</a>{nav}<hr>{"".join(f'<a href="/{s["id"]}/">{s["n"]}</a>' for s in SV)}</nav></details></div></header>
<main id="main">
{body}
</main>
<footer><div class="w"><div><a href="/" aria-label="HatiMint Studio home">{logo(40,'#fff',S,S,N)}</a><p class="pl">Make your mark.</p></div><div class="fc"><b>Services</b>{"".join(f'<a href="/{s["id"]}/">{s["n"]}</a>' for s in SV)}</div><div class="fc"><b>Studio</b>{nav}</div><div class="fc"><b>Talk to us</b><a href="{wa("I would like to ask about your services.")}">WhatsApp +254 702 337 830</a><a href="mailto:{MAIL}">{MAIL}</a></div><p class="sm2">© 2026 HatiMint Studio. Product pictures are studio previews showing our own logo.</p></div></footer>
</body>
</html>
'''
    f=os.path.join(ROOT,'404.html' if path=='404' else os.path.join(path,'index.html')); os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'w').write(h)

P=json.load(open(os.path.join(ROOT,'tools/hero.json')))
def nm(k,w,h,dy=0,ink=N,dx=0,a='middle',lines=1,op=.92):
    x,y,_,_=P[k]; return f'<text data-w="{w}" data-h="{h}" data-l="{lines}" data-y="{y+dy}" x="{x+dx}" y="{y+dy}" text-anchor="{a}" fill="{ink}" opacity="{op}">Your Business</text>'
sx,sy,_,_=P['sign']; tx,ty,_,_=P['tee']
ov=(nm('sign',372,104)+nm('tee',226,150,0,T,lines=3,op=.95)+nm('bag',136,130,10,N,lines=3)+nm('mug',60,46,0,T,-7,lines=2)+nm('bot',46,90,12,'#fff',lines=3)+nm('lap',232,50,-62,'#fff',-152,'start',op=1)+nm('card',74,34,0,N,lines=2))
home=f'''<section class="hero"><div class="ph"><div class="in"><img src="/img/hero.webp" width="1800" height="960" alt="A shop sign, laptop, T-shirt, carrier bag, mug, bottle and business card, each showing your business name" fetchpriority="high"><svg class="ov" viewBox="0 0 1800 960" aria-hidden="true">{ov}</svg></div></div>
<div class="tx"><h1>Make your mark.</h1><p>Type your business name and see it on everything.</p><form id="try"><label for="nm">Your business name</label><input id="nm" name="nm" type="text" maxlength="28" autocomplete="organization" placeholder="e.g. Mama Njeri Bakery"></form><a class="btn" id="send" href="{wa("I would like to ask about your services.")}">Start on WhatsApp</a></div></section>
<section class="b"><div class="w"><div class="hh"><h2>Everything that carries your name.</h2><p>HatiMint Studio designs websites, brands and print for businesses, schools, churches and families. Choose what you need first.</p></div>
<div class="tiles">{"".join(f'<a class="tile t{i}" href="/{s["id"]}/"><span class="im">{img(s["img"],s["alt"])}</span><span class="cp"><b>{s["n"]}</b><span>{s["short"]}</span></span></a>' for i,s in enumerate(SV))}</div></div></section>
<section class="b nv"><div class="w two"><div><h2>Your website, looked after.</h2><p>You run the business. We handle the web address, the hosting and the changes, so the site stays online and up to date.</p>{btn("See what is included","/websites/")}</div><ul class="big"><li>Multiple pages</li><li>Domain purchase</li><li>Hosting</li><li>Website management</li></ul></div></section>
<section class="b ms"><div class="w two"><div><h2>Real work, live today.</h2></div><div><p class="ld">For one workshop in Nandi County we made the website, the banners, the staff coats, the business cards and the receipt books.</p>{btn("See our work","/our-work/","dk")}</div></div></section>
{cta()}'''
page('','HatiMint Studio | Websites, branding, print and branded wear','HatiMint Studio builds business websites and the branding to match: logos, business cards, banners, signs, branded wear and gifts.',home)

for i,s in enumerate(SV):
    nx=[SV[(i+1)%7],SV[(i+2)%7]]
    extra=''
    if s['id']=='websites': extra=f'<section class="b nv"><div class="w two"><div><h2>One package, nothing to chase.</h2><p>Tell us about your business and we will send a clear price before any work starts.</p>{btn("Ask for a price",wa("I would like a price for a business website."))}</div><ul class="big"><li>Multiple pages</li><li>Domain purchase</li><li>Hosting</li><li>Website management</li></ul></div></section>'
    body=f'''<section class="top"><div class="tt"><a class="bk" href="/services/">All services</a><h1>{s["h"]}</h1><p>{s["p"]}</p>{btn("Ask about "+s["n"].lower(),wa(f"I need {s['need']}."))}</div>{img(s["img"],s["alt"],lazy=False)}</section>
<section class="b"><div class="w"><h2>What you can order</h2><dl class="items">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in s["items"])}</dl></div></section>{extra}
<section class="b ms"><div class="w"><h2>Goes well with</h2><div class="pair">{"".join(f'<a class="tile" href="/{x["id"]}/"><span class="im">{img(x["img"],x["alt"])}</span><span class="cp"><b>{x["n"]}</b><span>{x["short"]}</span></span></a>' for x in nx)}</div></div></section>
{cta('Ready when you are.',msg=f"I need {s['need']}.")}'''
    page(s['id'],f'{s["n"]} | HatiMint Studio',s['p'],body,'services')

page('services','Services | HatiMint Studio','Websites, brand identity, print, branded wear, gifts, digital marketing and event printing from HatiMint Studio.',
 f'<section class="b pt"><div class="w hh"><h1>What we do</h1><p>Seven services, one studio, so your website, your sign and your shirts all match.</p></div></section><section class="rows">'+''.join(f'<article><a class="im" href="/{s["id"]}/" tabindex="-1" aria-hidden="true">{img(s["img"],"",lazy=i>0)}</a><div><h2><a href="/{s["id"]}/">{s["n"]}</a></h2><ul>{"".join(f"<li>{a}</li>" for a,_ in s["items"])}</ul><a class="go" href="/{s["id"]}/">More about {s["n"].lower()}</a></div></article>' for i,s in enumerate(SV))+'</section>'+cta(),'services')

page('our-work','Our work | HatiMint Studio','Websites and branding made by HatiMint Studio, including the Leo Furniture website, banners, coats, business cards and receipt books.',
 f'''<section class="b pt"><div class="w hh"><h1>Our work</h1><p>Businesses we have helped to look like one name, on screen and off it.</p></div></section>
<section class="b case"><div class="w"><div class="two"><div><p class="ct">Logo, website, print and branded wear</p><h2>Leo Furniture</h2><img class="ll" src="/img/leo-logo.webp" width="760" height="199" alt="Leo Furniture logo: the letters L and F built from dark and light timber, with the line Real Craft, Real Quality, Real Kenyan"><p>Leo Furniture makes wooden furniture by hand in Serem, Nandi County. We built its website, then carried the name onto the shop, the team and the paperwork.</p><h3>Online</h3><ul class="tk"><li>Showroom website with prices in shillings and dollars</li><li>Every piece links to WhatsApp, so customers can ask straight away</li><li>Reads in English or Kiswahili</li><li>Own web address and business email</li><li>Social media cover and profile picture</li></ul><h3>In the shop</h3><ul class="tk"><li>Large shop banner</li><li>Telescopic banner</li><li>Branded coats, designed and printed</li><li>Business cards</li><li>Branded receipt and invoice books</li></ul>{btn("Visit leofurniture.co.ke","https://leofurniture.co.ke","dk")}</div><div class="scr"><img class="d" src="/img/leo-desktop.jpg" width="1345" height="785" loading="lazy" alt="The Leo Furniture website on a computer"><img class="m" src="/img/leo-phone.jpg" width="485" height="915" loading="lazy" alt="The Leo Furniture website on a phone"></div></div>
<div class="gal"><figure><img src="/img/leo-banner.webp" width="2000" height="500" loading="lazy" alt="Wide Leo Furniture banner with timber lettering, four furniture photos, phone number and web address"><figcaption>Large shop banner</figcaption></figure><figure class="c"><img src="/img/leo-cover.webp" width="1640" height="624" loading="lazy" alt="Leo Furniture cover picture showing a bed, sofa set and dining set"><figcaption>Social media cover</figcaption></figure><figure class="q"><img src="/img/leo-profile.webp" width="800" height="800" loading="lazy" alt="Round Leo Furniture profile picture with the timber logo"><figcaption>Profile picture</figcaption></figure></div></div></section>
<section class="b case al"><div class="w"><div class="two"><div><p class="ct">Brand identity</p><h2>HatiMint Studio</h2><p>Our own brand, designed here. The mint leaf carries a cursor arrow, for the websites we build.</p><ul class="tk"><li>Logo in full colour, single colour and reversed</li><li>Letterhead, business cards, stamps and seals</li><li>Posters, banners and clothing layouts</li><li>This website</li></ul>{btn("See brand identity","/branding/","dk")}</div>{img("brand","HatiMint Studio letterhead, envelope, notebook, cards and stamp","rd")}</div></div></section>
{cta("Your business could be next.",msg="I have seen your work and would like to talk about my business.")}''','our-work')

ST=[('Message us','Tell us about your business and what you need. A photo or a voice note is fine.'),('Agree the price','You get a clear quote before any work starts.'),('See the design','You look it over on your phone and ask for changes.'),('Go live','Your website opens, or your order goes to print.')]
page('how-it-works','How it works | HatiMint Studio','From first message to finished work: how HatiMint Studio takes on a website, branding or print order.',
 f'<section class="b pt"><div class="w hh"><h1>How it works</h1><p>Four steps, all of them possible over WhatsApp.</p></div></section><section class="b st"><div class="w"><ol>{"".join(f"<li><h2>{a}</h2><p>{b}</p></li>" for a,b in ST)}</ol></div></section><section class="b ms"><div class="w two"><div><h2>Useful to have ready</h2></div><ul class="tk"><li>Your business name, and a logo if you have one</li><li>Phone number, location and opening hours</li><li>A few photos of your products or your work</li><li>For clothing and print: how many, which sizes and the date you need them</li></ul></div></section>{cta("Start with step one.")}','how-it-works')

page('contact','Contact | HatiMint Studio','Message HatiMint Studio on WhatsApp at +254 702 337 830 or by email.',
 f'''<section class="b pt ctc"><div class="w two"><div><h1>Let’s talk about your business.</h1><p>Fill in the short form and WhatsApp opens with your message written. Nothing is sent until you press send there.</p><div class="dt"><a href="{wa("I would like to ask about your services.")}"><span>WhatsApp</span>+254 702 337 830</a><a href="tel:+{PHONE}"><span>Call</span>+254 702 337 830</a><a href="mailto:{MAIL}"><span>Email</span>{MAIL}</a></div></div>
<form id="ask" class="fm"><label for="c1">Your name</label><input id="c1" autocomplete="name"><label for="c2">Business or event name</label><input id="c2" autocomplete="organization"><fieldset><legend>What do you need?</legend>{"".join(f'<label class="ck"><input type="checkbox" value="{s["n"].lower()}"><span>{s["n"]}</span></label>' for s in SV)}</fieldset><label for="c3">Anything else we should know</label><textarea id="c3" rows="4"></textarea><button class="btn" type="submit">Open in WhatsApp</button></form></div></section>''','contact')
page('404','Page not found | HatiMint Studio','This page does not exist.',f'<section class="b pt"><div class="w hh"><h1>That page isn’t here.</h1><p>The link may be old or mistyped.</p>{btn("Go to the homepage","/")}</div></section>')
open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{SITE}/{p}</loc></url>' for p in ['']+[s['id']+'/' for s in SV]+[a+'/' for a,_ in NAV])+'</urlset>\n')
