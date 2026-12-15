const fs=require('node:fs')
const notes=require('./src/data/writeups.json')
const out=process.argv[2]||'out'
function save(path,s){let f=out+'/'+path;fs.mkdirSync(require('path').dirname(f),{recursive:true});fs.writeFileSync(f,s)}
const gh='https://github.com/rozariyomartin'
const mail='mailto:rozariyomartin@gmail.com'
const link=(u,t)=>'<a href="'+u+'">'+t+' ↗</a>'
const row=(n,d,t,u)=>'<a class="row" href="'+u+'"><small>'+n+'</small><b>'+t+'</b><span>'+d+'</span><i>↗</i></a>'
const list=a=>a.map(x=>row(x.category,x.event,x.title,x.external?x.repo:'./'+x.slug+'/index.html')).join('')
const site='https://rozariyomartin.me/'
const urls=[]
function page(base,title,body){
 const note=notes.find(x=>x.title===title)
 const url=site+(note?'writeups/'+note.slug+'/':title==='Writeups'?'writeups/':'')
 urls.push(url)
 const desc=note?note.category+' writeup for '+note.title+' at '+note.event+' by Martin Rozariyo I.':title==='Writeups'?'Browse CTF writeups by challenge, event and category.':'Martin Rozariyo I — Web application security and digital forensics. Projects and writeups from Coimbatore, India.'
 return `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title} · Martin Rozariyo I</title><meta name=description content="${desc}"><link rel=canonical href="${url}"><link rel=icon href="${base}trefoil.png"><meta property="og:title" content="${title} · Martin Rozariyo I"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site}trefoil.png"><meta property="og:type" content="${note?'article':'website'}"><link rel=stylesheet href="${base}style.css"><script defer src="${base}glide.js"></script><body id=top><a class=skip href="#main">Skip to content</a><header><a class=logo href="${base}index.html" aria-label="Martin Rozariyo home">R0z4r1y0</a><nav><a href="${base==='./'?'#work':base+'index.html#work'}" >Work</a><a href="${base}writeups/index.html">Writeups</a><a href="#contact">Contact ↘</a></nav></header><main id=main tabindex="-1">${body}</main><footer id=contact><small>Contact</small><h2><a href="${mail}">Get in touch ↗</a></h2><div class=links>${link(mail,'Email')}${link(gh,'GitHub')}${link('https://linkedin.com/in/martin-rozariyo-i-b47b6b288/','LinkedIn')}${link('https://ctftime.org/user/221722','CTFtime')}${link('https://tryhackme.com/p/rozariyomartin','TryHackMe')}${link('https://profile.hackthebox.com/profile/019c7e52-f598-724e-8156-7c856c19a68b','HTB')}<a href="#top">Top ↑</a></div></footer></body></html>`}
save('trefoil.png',fs.readFileSync('trefoil.png'))
save('index.html',page('./','Offensive security',`
<section class=hero><div>
<h1>Martin<br>Rozariyo I<span>.</span></h1>
<h3>Offensive security</h3>
<p>I test web applications for security flaws and investigate digital evidence. I also co-founded <a href="https://team-hunter.tech">Team Hunter</a>.</p>
<div class=actions><a class=cta href="#work">Selected work ↓</a>${link(gh,'GitHub')}</div></div>
<figure><svg class="ink" viewBox="0 0 447 447" role="img" aria-label="Hand-drawn three-loop knot">
<defs><mask id="trace" maskUnits="userSpaceOnUse" x="0" y="0" width="447" height="447">
<path d="M201 95 C245 115 279 160 275 212 C273 267 244 302 210 317 C166 340 119 343 82 315 L98 344 C92 286 119 235 165 214 C202 194 241 194 278 211 C319 230 343 270 347 314 L361 303 C322 334 264 342 215 317 C178 297 157 254 160 207 C163 164 195 116 238 101" fill="none" stroke="white" stroke-width="29" stroke-linecap="round" pathLength="1000"/>
</mask></defs>
<image href="trefoil.png" width="447" height="447" mask="url(#trace)"/>
</svg><figcaption>Fig. 01 &nbsp; / &nbsp; Triquetra</figcaption></figure></section>
<section id=work><small>01 / Projects</small><h2>Selected work</h2>
<div class=cards><article><small>Python &nbsp; / &nbsp; SQLite</small><h3>${link(gh+'/bbscan','bbscan')}</h3><p>A command-line tool for authorised security testing. It saves findings between sessions so I can pick up where I left off.</p></article>
<article><small>FastAPI &nbsp; / &nbsp; GitHub Actions</small><h3>${link(gh+'/RedCalibur','RedCalibur')}</h3><p>I built RedCalibur, an AI-powered toolkit for open-source intelligence. I set up continuous integration with GitHub Actions and deployed the FastAPI backend.</p></article></div></section>
<section id=field><small>02 / Field notes</small><h2>CTF writeups</h2>
${['the-cicada-archives','digital-transition','rotating-shadows','catch-the-wind'].map(s=>{const x=notes.find(x=>x.slug===s);return row(x.category,x.event,x.title,'writeups/'+s+'/index.html')}).join('')}
<a class=cta href="writeups/index.html">All ${notes.length} writeups →</a></section>
<section id=arena><small>03 / Background</small><h2>Team Hunter</h2><p>I’m studying cybersecurity at Amrita Vishwa Vidyapeetham in Coimbatore, class of 2027. In 2025, I co-founded Team Hunter and designed forensics, cryptography and OSINT challenges for L3m0nCTF.</p><div class=links>${link('https://ctftime.org/team/375677','Team results')}${link(notes.find(x=>x.place===1).repo,'1st · SecLeaf Q2')}${link(notes.find(x=>x.place===3).repo,'3rd · RAMunchers')}</div></section>`))
save('writeups/index.html',page('../','Writeups','<section><small>Archive / '+notes.length+' entries</small><h1>CTF writeups</h1><div class=filters hidden><input type=search aria-label="Search writeups" placeholder="Search challenges or events"><select aria-label="Category"><option value="">All categories</option></select><output aria-live=polite></output></div>'+list(notes)+'</section>'))
const local=notes.filter(x=>x.html)
for(const [i,x] of local.entries())save('writeups/'+x.slug+'/index.html',page('../../',x.title,`<section class=reading><a href="../index.html">← All writeups</a><h1>${x.title}</h1><small>${x.event} / ${x.category} / ${x.role}</small><div>${x.html.replace(/<a href="file:[^"]+">([\s\S]*?)<\/a>/g,'$1').replace(/href="\((https:[^"]+)\)"/g,'href="$1"').replaceAll(' / loading=', ' loading=')}</div>${link(x.repo,'Source')}<div class=next>Next writeup ${link('../'+local[(i+1)%local.length].slug+'/index.html',local[(i+1)%local.length].title)}</div></section>`))
save('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n')
save('CNAME','rozariyomartin.me\n')
save('.nojekyll','')
save('style.css',fs.readFileSync('portfolio.css'))

save('glide.js',fs.readFileSync('glide.js'))

