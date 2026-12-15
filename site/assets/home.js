(function(){
var root=document.documentElement,body=document.body;
root.classList.add('js');
var SITE='https://dev.c0nqu15t4d0r.online';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

var DATA={
projects:[
{id:'positron',t:'Positron',d:'Cross-platform EDR agent in Rust. Detects and responds on the endpoint itself, no cloud round trip. ETW telemetry, YARA scanning.',tags:'rust edr etw yara windows',s:'in-progress',u:'/projects/positron'},
{id:'journal',t:'Journal',d:'Private single-user journal for text, voice, video and photos. One self-hosted Rust binary.',tags:'rust axum sqlite pwa docker',s:'in-progress',u:'/projects/journal'},
{id:'iot',t:'IoT on the ShrikeFi',d:'Bare-metal Rust on an ESP32-S3 + FPGA board, heading toward LoRa networking.',tags:'rust esp32 esp-hal fpga iot',s:'in-progress',u:'/projects/iot'},
{id:'kanji320',t:'Basic Kanji 320',d:'Flutter app turning the Basic Kanji 320 PDF into a spaced-repetition deck, furigana and all.',tags:'flutter dart japanese pdf',s:'in-progress',u:'/projects/kanji320'},
{id:'prismdrive',t:'PrismDrive',d:'Personal cloud drive on my own laptop, served through Cloudflare.',tags:'seafile docker caddy',s:'live',u:'/projects/prismdrive'}],
writeups:[
{id:'kanji-furigana-extraction',t:'Pulling furigana out of a PDF without scrambling it',d:'2026-11-14',u:'/writeups/kanji-furigana-extraction'},
{id:'windows-firewall-isolation-allowlist',t:'Isolating a Windows host when block rules always win',d:'2026-11-01',u:'/writeups/windows-firewall-isolation-allowlist'},
{id:'self-hosting-ipv6',t:'Self-hosting behind CGNAT: what actually worked',d:'2026-10-04',u:'/writeups/self-hosting-ipv6'}],
notes:[
{id:'journal-editor-shortcuts',t:'Journal editor shortcuts',d:'2026-11-13',u:'/notes/journal-editor-shortcuts'},
{id:'esp32-s3-rust-esp-hal',t:'Rust on the ESP32-S3 with esp-hal',d:'2026-11-10',u:'/notes/esp32-s3-rust-esp-hal'},
{id:'nt-device-paths-to-drive-letters',t:'Turning NT device paths back into drive letters',d:'2026-11-02',u:'/notes/nt-device-paths-to-drive-letters'},
{id:'assembly-basics',t:'Assembly programming basics',d:'2026-10-11',u:'/notes/assembly-basics'},
{id:'docker-compose-cheatsheet',t:'Docker Compose cheat sheet',d:'2026-10-02',u:'/notes/docker-compose-cheatsheet'}]
};

function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('show')},1600)}

/* skins */
var skins=['amber','matrix','cyber','ice'];
function setSkin(s,quiet){if(skins.indexOf(s)<0)return false;root.setAttribute('data-skin',s);store.set('skin',s);document.querySelectorAll('#dock .sw').forEach(function(b){b.classList.toggle('on',b.dataset.skin===s)});if(!quiet)toast('theme: '+s);return true}
var saved=store.get('skin');if(saved)setSkin(saved,true);
document.querySelectorAll('#dock .sw').forEach(function(b){b.onclick=function(){setSkin(b.dataset.skin)}});

/* fx */
function setFx(on){body.classList.toggle('fx-on',on);document.getElementById('fxbtn').classList.toggle('on',on);store.set('fx',on?'1':'0')}
setFx(store.get('fx')!=='0'&&!reduce);
document.getElementById('fxbtn').onclick=function(){setFx(!body.classList.contains('fx-on'));toast('fx: '+(body.classList.contains('fx-on')?'on':'off'))};

/* rain canvas */
var cv=document.getElementById('rain'),cx=cv.getContext('2d'),cols=[],rainOn=store.get('rain')!=='0'&&!reduce,raf;
var glyphs='01アイウエオカキクケコサシスセソ<>{}[]#$%&*ДЖЗИЛ';
function rs(){cv.width=innerWidth;cv.height=innerHeight;var n=Math.ceil(cv.width/16);cols=[];for(var i=0;i<n;i++)cols.push(Math.random()*cv.height/16)}
rs();addEventListener('resize',rs);
function tick(){var col=getComputedStyle(root).getPropertyValue('--acc').trim()||'#ffb000';var bg=getComputedStyle(root).getPropertyValue('--bg').trim()||'#000';cx.globalAlpha=.12;cx.fillStyle=bg;cx.fillRect(0,0,cv.width,cv.height);cx.globalAlpha=1;cx.fillStyle=col;cx.font='14px monospace';for(var i=0;i<cols.length;i++){cx.fillText(glyphs[Math.random()*glyphs.length|0],i*16,cols[i]*16);if(cols[i]*16>cv.height&&Math.random()>.975)cols[i]=0;cols[i]+=.5}raf=setTimeout(function(){requestAnimationFrame(tick)},55)}
function setRain(on){rainOn=on;store.set('rain',on?'1':'0');document.getElementById('rainbtn').classList.toggle('on',on);clearTimeout(raf);cx.clearRect(0,0,cv.width,cv.height);cv.style.display=on?'block':'none';if(on)tick()}
setRain(rainOn);
document.getElementById('rainbtn').onclick=function(){setRain(!rainOn);toast('rain: '+(rainOn?'on':'off'))};

/* boot sequence */
var boot=document.getElementById('boot'),bo=document.getElementById('bootout');
var bl=['[    0.000] c0nqu15t4d0r kernel 6.6.6-rust #1 SMP','[    0.112] mounting /dev/brain ............ [ ok ]','[    0.301] loading sigma rules (live) ...... [ ok ]','[    0.488] positron: etw provider attached . [ ok ]','[    0.702] network: ipv6, cgnat bypassed ... [ ok ]','[    0.911] coffee level .................... [ low ]','[    1.204] starting portfolio.service','','  ██████  0  N  Q  U  1  5  T  4  D  0  R','','access granted. welcome, guest.'];
var skip=false;function endBoot(){if(skip)return;skip=true;boot.style.transition='opacity .4s';boot.style.opacity='0';setTimeout(function(){boot.style.display='none'},400);document.removeEventListener('keydown',endBoot);startTyping()}
var booted=true;try{booted=!!sessionStorage.getItem('booted');sessionStorage.setItem('booted','1')}catch(e){booted=false}
if(!reduce&&!booted){boot.style.display='block';boot.onclick=endBoot;document.addEventListener('keydown',endBoot);var li=0;(function nx(){if(skip)return;if(li<bl.length){bo.textContent+=bl[li++]+'\n';setTimeout(nx,li<8?140:220)}else setTimeout(endBoot,700)})()}else{startTyping()}

/* typed hero */
function startTyping(){var el=document.getElementById('typed');if(!el||reduce)return;var lines=['I build small systems, break them on purpose, and write down what I learn.','I hunt attackers, then write the rule that catches them next time.','I\'m writing an EDR agent in Rust, from the sensor up.','I flash ESP32 boards and talk LoRa.','Я учу русский. 日本語も勉強中。'];var i=0,j=lines[0].length,del=true;(function step(){var s=lines[i];if(del){j--;el.textContent=s.slice(0,j);if(j<=0){del=false;i=(i+1)%lines.length}setTimeout(step,j<=0?300:18)}else{j++;el.textContent=lines[i].slice(0,j);if(j>=lines[i].length){del=true;setTimeout(step,2600)}else setTimeout(step,38)}})()}
setTimeout(function(){},0);

/* title glitch */
var tt=document.getElementById('title');function gl(){tt.classList.add('glitch');setTimeout(function(){tt.classList.remove('glitch')},380)}
tt.addEventListener('mouseenter',gl);if(!reduce)setInterval(function(){if(Math.random()>.5)gl()},5000);

/* scramble boot lines on hover */
/* counters */
document.querySelectorAll('[data-count]').forEach(function(b){var n=+b.dataset.count,c=0;b.textContent='0';var iv=setInterval(function(){c++;b.textContent=c;if(c>=n)clearInterval(iv)},180)});

/* reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(s){io.observe(s)});

/* tilt cards */
if(!reduce)document.querySelectorAll('.card').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(700px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg) translateY(-3px)'});c.addEventListener('mouseleave',function(){c.style.transform=''})});

/* filters */
var fb=document.querySelectorAll('#filters button');fb.forEach(function(b){b.onclick=function(){fb.forEach(function(x){x.classList.toggle('on',x===b)});var t=b.dataset.tag;document.querySelectorAll('#pgrid .card').forEach(function(c){c.classList.toggle('hide',t!=='all'&&(' '+c.dataset.tags+' ').indexOf(' '+t+' ')<0)})}});

/* session clock */
var st=Date.now(),se=document.getElementById('sess');setInterval(function(){var s=Math.floor((Date.now()-st)/1000);se.textContent='session '+[s/3600|0,(s/60|0)%60,s%60].map(function(n){return String(n).padStart(2,'0')}).join(':')},1000);

/* palette */
var pal=document.getElementById('pal'),pq=document.getElementById('palq'),pr=document.getElementById('palres'),items=[],sel=0;
var sections=[['whoami','#whoami'],['experience','#work'],['projects','#projects'],['recent log','#log'],['shell','#shell'],['contact','#contact']];
function allItems(){var a=[];DATA.projects.forEach(function(p){a.push({t:p.t,k:'project',u:SITE+p.u,x:p.tags+' '+p.d})});DATA.writeups.forEach(function(p){a.push({t:p.t,k:'writeup',u:SITE+p.u,x:''})});DATA.notes.forEach(function(p){a.push({t:p.t,k:'note',u:SITE+p.u,x:''})});sections.forEach(function(s){a.push({t:'go to '+s[0],k:'section',u:s[1],x:''})});skins.forEach(function(s){a.push({t:'theme: '+s,k:'action',fn:function(){setSkin(s)},x:''})});return a}
function rend(){var q=pq.value.toLowerCase().trim();items=allItems().filter(function(i){return !q||(i.t+' '+i.k+' '+i.x).toLowerCase().indexOf(q)>=0});sel=Math.min(sel,Math.max(0,items.length-1));pr.innerHTML='';if(!items.length){pr.innerHTML='<li><span>no matches</span></li>';return}items.forEach(function(i,n){var li=document.createElement('li');if(n===sel)li.className='sel';li.innerHTML='<span></span><small></small>';li.firstChild.textContent=i.t;li.lastChild.textContent=i.k;li.onmouseenter=function(){sel=n;rend()};li.onclick=function(){go(i)};pr.appendChild(li)})}
function go(i){closePal();if(i.fn)i.fn();else if(i.u.charAt(0)==='#')document.querySelector(i.u).scrollIntoView();else window.open(i.u,'_blank','noopener')}
function openPal(){pal.classList.add('open');pq.value='';sel=0;rend();setTimeout(function(){pq.focus()},10)}
function closePal(){pal.classList.remove('open')}
pq.addEventListener('input',function(){sel=0;rend()});
pq.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){sel=Math.min(sel+1,items.length-1);rend();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);rend();e.preventDefault()}else if(e.key==='Enter'&&items[sel]){go(items[sel])}else if(e.key==='Escape')closePal()});
pal.addEventListener('click',function(e){if(e.target===pal)closePal()});
document.querySelectorAll('[data-open-palette]').forEach(function(b){b.onclick=openPal});

/* terminal */
var out=document.getElementById('tout'),inp=document.getElementById('tinput'),hist=[],hi=0;
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function p(html){out.insertAdjacentHTML('beforeend',html+'\n');out.scrollTop=out.scrollHeight}
function find(id){var all=DATA.projects.concat(DATA.writeups,DATA.notes);id=(id||'').toLowerCase();return all.filter(function(x){return x.id===id||x.t.toLowerCase()===id||x.id.indexOf(id)===0})[0]}
var CMDS={
help:function(){p('<span class="c">available commands</span>\n  whoami            who is behind the handle\n  ls [projects|writeups|notes]\n  cat &lt;name&gt;        read about a project or post\n  open &lt;name&gt;       open it on the live site\n  experience        where I have worked\n  stack             tools I reach for\n  contact           how to reach me\n  theme &lt;amber|matrix|cyber|ice&gt;\n  fx [on|off]       crt scanlines\n  rain [on|off]     glyph rain\n  neofetch          system info\n  search            open ctrl+k search\n  clear             clear the screen\n<span class="d">tab completes, arrow keys walk history</span>')},
whoami:function(){p('<span class="g">siva</span> // c0nqu15t4d0r\nMDR &amp; DFIR analyst in Bangalore. I hunt attackers, write Sigma rules\nfor what I find, and run the forensics when something gets through.\nBuilding <span class="c">positron</span>, an EDR agent in Rust.\n<span class="g">status:</span> open to MDR, DFIR and detection roles')},
ls:function(a){var w=(a[0]||'').replace(/\/$/,'');if(!w){p('<span class="c">projects/</span>  <span class="c">writeups/</span>  <span class="c">notes/</span>  experience.log  stack.txt  contact');return}var L=DATA[w];if(!L){p('<span class="e">ls: cannot access \''+esc(w)+'\': no such directory</span>');return}L.forEach(function(x){p('  <span class="c">'+esc(x.id)+'</span>'+(x.s?'  <span class="d">['+x.s+']</span>':'  <span class="d">'+x.d+'</span>'))})},
cat:function(a){if(!a[0]){p('<span class="e">cat: missing name</span> <span class="d">try: cat positron</span>');return}if(a[0]==='experience.log')return CMDS.experience();if(a[0]==='stack.txt')return CMDS.stack();var x=find(a[0]);if(!x){p('<span class="e">cat: '+esc(a[0])+': no such file</span>');return}p('<span class="c">'+esc(x.t)+'</span>'+(x.s?' <span class="d">['+x.s+']</span>':'')+'\n'+esc(x.tags?x.d:'published '+x.d)+(x.tags?'\n<span class="d">tags: '+esc(x.tags)+'</span>':'')+'\n<span class="d">run</span> open '+esc(x.id)+' <span class="d">to read it on the live site</span>')},
open:function(a){var x=find(a[0]);if(!x){p('<span class="e">open: '+esc(a[0]||'')+': not found</span>');return}p('<span class="d">opening '+esc(x.t)+' ...</span>');window.open(SITE+x.u,'_blank','noopener')},
experience:function(){p('<span class="c">2026-04 → now</span>   SOC Analyst, MDR &amp; DFIR @ Ampcus Cyber\n                  L1 → L2 in 3 months, on-site forensics, Sigma rules\n<span class="c">2025-06 → 2026-02</span> Security Engineer @ A0 Cyber Security\n                  Sophos EDR/XDR triage and containment')},
stack:function(){p('<span class="c">detect</span>   threat hunting, Sigma, Sophos EDR/XDR, SIEM\n<span class="c">dfir</span>     timelines, AWS evidence, payload hunting\n<span class="c">build</span>    Rust (axum, esp-hal), Python, Flutter, ETW, YARA\n<span class="c">run</span>      Docker, Caddy, Cloudflare, SQLite, IPv6')},
contact:function(){p('github   <a href="https://github.com/CaptShiva007" target="_blank" rel="noopener">CaptShiva007</a>\nsite     <a href="'+SITE+'" target="_blank" rel="noopener">dev.c0nqu15t4d0r.online</a>\n<span class="d">linkedin and email: [add yours]</span>')},
theme:function(a){if(!a[0]){p('current: '+(root.getAttribute('data-skin')||'auto')+'\n<span class="d">options: '+skins.join(', ')+'</span>');return}if(!setSkin(a[0]))p('<span class="e">theme: unknown theme \''+esc(a[0])+'\'</span>');else p('<span class="g">theme set to '+esc(a[0])+'</span>')},
fx:function(a){var on=a[0]?a[0]==='on':!body.classList.contains('fx-on');setFx(on);p('fx: '+(on?'on':'off'))},
rain:function(a){var on=a[0]?a[0]==='on':!rainOn;setRain(on);p('rain: '+(on?'on':'off'))},
neofetch:function(){p('<span class="c">   ▄▄▄▄▄▄▄   </span> <span class="g">guest</span>@<span class="g">c0nqu15t4d0r</span>\n<span class="c">  █ ◣   ◢ █  </span> ------------------\n<span class="c">  █   ▼   █  </span> <span class="c">OS</span>: CONQU15T4DOR (samurai edition)\n<span class="c">   ▀█▄▄▄█▀   </span> <span class="c">Host</span>: Bangalore, IN\n<span class="c">   ⚔     ⚔   </span> <span class="c">Kernel</span>: rust\n               <span class="c">Shell</span>: c0nsh 2.0\n               <span class="c">Role</span>: MDR / DFIR\n               <span class="c">Projects</span>: '+DATA.projects.length+'\n               <span class="c">Theme</span>: '+(root.getAttribute('data-skin')||'auto')+'\n               <span class="c">Uptime</span>: '+se.textContent.replace('session ',''))},
search:function(){openPal()},
clear:function(){out.innerHTML=''},
sudo:function(a){if(a.join(' ')==='hire-me'){p('<span class="d">[sudo] password for guest: ********</span>\n<span class="g">access granted.</span> scrolling you to contact ...');setTimeout(function(){document.getElementById('contact').scrollIntoView()},700);gl()}else p('<span class="e">guest is not in the sudoers file. this incident will be reported.</span>')},
rm:function(a){if(a.join(' ').indexOf('-rf')>=0){p('<span class="e">nice try. positron blocked that and isolated your session.</span>');body.classList.add('shake');setTimeout(function(){body.classList.remove('shake')},500)}else p('<span class="e">rm: permission denied</span>')},
exit:function(){p('<span class="d">there is no escape. try </span>help')},
pwd:function(){p('/home/guest')},
date:function(){p(new Date().toString())},
echo:function(a){p(esc(a.join(' ')))}
};
CMDS['cd']=function(a){if(a[0]&&DATA[a[0].replace(/\/$/,'')])CMDS.ls(a);else p('<span class="d">you are where you need to be.</span>')};
function run(line){p('<span class="g">guest@c0nqu15t4d0r:~$</span> '+esc(line));var parts=line.trim().split(/\s+/),c=(parts.shift()||'').toLowerCase();if(!c)return;var f=CMDS[c];if(f)f(parts);else p('<span class="e">'+esc(c)+': command not found</span> <span class="d">try</span> help')}
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){var v=inp.value;if(v.trim()){hist.push(v);hi=hist.length}run(v);inp.value=''}else if(e.key==='ArrowUp'){if(hi>0){hi--;inp.value=hist[hi]}e.preventDefault()}else if(e.key==='ArrowDown'){if(hi<hist.length-1){hi++;inp.value=hist[hi]}else{hi=hist.length;inp.value=''}e.preventDefault()}else if(e.key==='Tab'){e.preventDefault();var parts=inp.value.split(' ');var pool=parts.length>1?(parts[0]==='theme'?skins:parts[0]==='ls'?['projects','writeups','notes']:DATA.projects.concat(DATA.writeups,DATA.notes).map(function(x){return x.id})):Object.keys(CMDS);var last=parts[parts.length-1];var m=pool.filter(function(x){return x.indexOf(last)===0});if(m.length===1){parts[parts.length-1]=m[0];inp.value=parts.join(' ')+' '}else if(m.length>1)p('<span class="d">'+m.join('  ')+'</span>')}else if(e.key==='l'&&e.ctrlKey){e.preventDefault();CMDS.clear()}});
document.getElementById('tout').addEventListener('click',function(){inp.focus()});
document.querySelectorAll('#chips button').forEach(function(b){b.onclick=function(){run(b.textContent);inp.focus()}});

/* global keys + konami */
var kon=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],kp=0;
document.addEventListener('keydown',function(e){
if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.classList.contains('open')?closePal():openPal();return}
if(e.key==='Escape')closePal();
var typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
if(!typing&&e.key==='/'){e.preventDefault();document.getElementById('shell').scrollIntoView();inp.focus()}
if(e.key===kon[kp]){kp++;if(kp===kon.length){kp=0;var i=0;var iv=setInterval(function(){setSkin(skins[i++%4],true);gl();if(i>11){clearInterval(iv);setSkin('cyber');toast('konami unlocked: cyber mode')}},120)}}else kp=(e.key===kon[0])?1:0;
});
})();
