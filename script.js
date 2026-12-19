const $ = id => document.getElementById(id);
$('year').textContent = new Date().getFullYear();

function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  $('theme').setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
}
try { applyTheme(localStorage.getItem('theme') === 'light'); } catch {}
$('theme').onclick = () => {
  const light = !document.documentElement.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
  draw(performance.now());
};

function menu(open) {
  $('nav').classList.toggle('open', open);
  $('menu').setAttribute('aria-expanded', open);
  if (open) $('nav').querySelector('a').focus();
}
$('menu').onclick = () => menu(!$('nav').classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) {
    menu(false);
    $('menu').focus();
  }
});
const links = [...document.querySelectorAll('nav a')];
function current() {
  let selected = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .38) selected = link;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5) selected = links.at(-1);
  for (const link of links) {
    if (link === selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', current, {passive:true});
addEventListener('resize', current);
current();

const invites = {
  palm: 'https://discord.gg/CPmMpFek6f',
  netz: 'https://discord.gg/2KYxAZMdAB',
  relations: 'https://discord.gg/2pMBAnnTy6'
};

const projects = {
  palm: ['FiveM · Owner & operator','PalmCoast Roleplay','I run a Florida-based FiveM roleplay server. My work includes department permissions, duty systems, vehicle configuration, and the tools staff use to manage the server.',['FiveM','Lua','Server management','Discord integration']],
  netz: ['Discord · Community owner','Netz Community','I’ve been building a set of custom Discord automations for the community. These include member verification, support tickets, staff management, giveaways, and an economy with businesses and jobs.',['SCNX','Automation','Community design']],
  relations: ['Experience · Management','Relations Coordinator','I worked my way up to Relations Coordinator on the management team at JoJe’s Greenville Roleplay. I coordinated partnerships with other servers and created TikTok content to help bring in new members. The community was approaching 20,000 members at the time.',['Partnerships','Leadership','Social media']]
};
for (const button of document.querySelectorAll('[data-project]')) {
  button.onclick = () => {
    const key = button.dataset.project;
    const [tag,title,copy,chips] = projects[key];
    $('detailTag').textContent = tag;
    $('detailTitle').textContent = title;
    $('detailCopy').textContent = copy;
    $('detailChips').replaceChildren(...chips.map(c => {
      const el = document.createElement('span');
      el.textContent = c;
      return el;
    }));
    $('invite').href = invites[key];
    $('details').showModal();
  };
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
}

let timer;
$('discord').onclick = async () => {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText('netz_tech');
    $('notice').textContent = 'Discord username copied';
  } catch {
    $('notice').textContent = 'Discord username: netz_tech';
  }
  timer = setTimeout(() => $('notice').textContent = '', 3500);
};
function clearFeedback() {
  $('feedback').textContent = '';
  $('fallback').hidden = true;
}
$('compose').onclick = () => {
  clearFeedback();
  $('message').showModal();
};
$('form').oninput = clearFeedback;
$('form').onsubmit = async e => {
  e.preventDefault();
  const value = ['Subject: '+$('subject').value,'From: '+$('name').value,$('email').value,'\n'+$('body').value].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(value);
    $('feedback').textContent = 'Copied. Send it to netz_tech on Discord.';
    $('fallback').hidden = true;
  } catch {
    $('feedback').textContent = 'Select and copy your message below.';
    $('fallback').hidden = false;
    $('fallback').value = value;
    $('fallback').select();
  }
};

// Render the two ribbon layers only while the hero is visible.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = $('art'), ctx = canvas.getContext('2d');
let w, h, frame, last = 0, visible = true;
function resize() {
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  const d = Math.min(devicePixelRatio || 1, 1.6);
  canvas.width = w*d;
  canvas.height = h*d;
  ctx.setTransform(d,0,0,d,0,0);
  draw(performance.now());
}
function draw(now) {
  if (!w || !h || !ctx) return;
  ctx.clearRect(0,0,w,h);
  const light = document.documentElement.classList.contains('light');
  const t = motion.matches ? 1.3 : now*.00028;
  ctx.save();
  ctx.translate(w*.56,h*.5);
  ctx.rotate(-.39);
  const size = Math.min(w*.49,h*.65);
  ctx.scale(size,size);
  ctx.globalCompositeOperation = light ? 'source-over' : 'screen';
  for (let band=0; band<2; band++) {
    for (let i=0; i<92; i++) {
      const u = i/91;
      ctx.beginPath();
      for (let j=0; j<=180; j++) {
        const a = j/180*Math.PI*2;
        const radius = .72+.15*Math.cos(3*a+t+band*.8)+.11*Math.sin(2*a-t)+.16*(u-.5);
        const x = radius*Math.cos(a)+.17*Math.sin(2*a+t*.65+u*2.3);
        const y = radius*Math.sin(a)*.83+.22*Math.cos(3*a+t*.7+u*2.8)+.1*Math.sin(a*2+band*1.7);
        if (!j) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      ctx.closePath();
      const hue = band ? 207+u*51 : 257+u*42;
      const brightness = light ? 48 : 68+16*Math.sin(u*Math.PI);
      const alpha = (light ? .105 : .155)+.19*Math.pow(Math.cos(u*9),8);
      ctx.strokeStyle = 'hsla('+hue+',92%,'+brightness+'%,'+alpha+')';
      ctx.lineWidth = (i%12===0 ? 1.35 : .72)/size;
      ctx.stroke();
    }
  }
  ctx.restore();
}
function animate(now) {
  if (!visible || motion.matches || document.hidden) {
    frame = 0;
    return;
  }
  if (now-last>34) {
    draw(now);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}
function restart() {
  if (!frame && visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
  else if (motion.matches) draw(0);
}
if (ctx) {
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    restart();
  }).observe(canvas);
  motion.addEventListener('change',restart);
  document.addEventListener('visibilitychange',restart);
  resize();
  restart();
}
