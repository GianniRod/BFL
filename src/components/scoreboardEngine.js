// Lógica del scoreboard en vivo (portada del scoreboard original sin cambios de comportamiento).
// Panel y salida se sincronizan por BroadcastChannel + localStorage ('bfl-noche').

export function initScoreboard(root, OUT) {
    const $ = id => root.querySelector('#' + id);
    const DEF = { teams: [{ name: 'CONDORS', tint: '#102238', acc: '#E8742C', logo: '/scoreboard/condors.png', fit: 'cover', score: 0, to: 3 }, { name: 'MUSTANGS', tint: '#E6B88E', acc: '#E6B88E', logo: '/scoreboard/mustangs.png', fit: 'contain', score: 0, to: 3 }], clock: 720, run: false, pc: 40, pcRun: false, pcShow: true, q: 0, down: 1, dist: 10, goal: false, tabShow: true, poss: 1, flag: false, bg: '' };
    let S;
    try { S = JSON.parse(localStorage.getItem('bfl-noche')); } catch { /* sin estado guardado */ }
    S = Object.assign(structuredClone(DEF), S || {});
    S.run = false; S.pcRun = false;
    const hist = [];
    const Q = ['1ST', '2ND', '3RD', '4TH', 'OT'], DN = ['1ST', '2ND', '3RD', '4TH'];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ch = null; try { ch = new BroadcastChannel('bfl-noche'); } catch { /* no soportado */ }
    let alive = true;
    const ink = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#121D45' : '#FFFFFF'; };
    const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const save = () => { if (OUT) return; try { localStorage.setItem('bfl-noche', JSON.stringify(S)); } catch { /* lleno o bloqueado */ } };

    function draw() {
        if (!alive) return;
        ['A', 'B'].forEach((k, i) => {
            const t = S.teams[i];
            $('nm' + k).textContent = t.name; $('st' + k).style.background = t.acc; $('cr' + k).style.background = t.tint;
            const im = $('lg' + k); if (im.getAttribute('src') !== t.logo) im.src = t.logo; im.style.objectFit = t.fit; im.style.padding = t.fit === 'cover' ? '0' : '3px'; im.alt = t.name;
            [...$('to' + k).children].forEach((b, j) => b.style.background = j < t.to ? t.acc : '#2A2E34');
            $('po' + k).classList.toggle('on', S.poss === i);
            const sp = $('sc' + k).firstElementChild; if (!sp.dataset.anim) sp.textContent = t.score;
        });
        $('clk').textContent = mmss(S.clock); $('qtr').textContent = Q[S.q];
        $('pc').textContent = S.pcShow ? ':' + String(Math.max(0, Math.ceil(S.pc))).padStart(2, '0') : ''; $('pc').classList.toggle('hot', S.pcShow && S.pc <= 5);
        const tab = $('tab'); tab.style.visibility = (S.tabShow || S.flag) ? 'visible' : 'hidden';
        if (!S.flag) { tab.classList.remove('flag'); tab.textContent = DN[S.down - 1] + ' & ' + (S.goal ? 'GOAL' : S.dist); }
        else if (!tab.classList.contains('flag') && !flagging) setFlagTab();
        $('bar').classList.toggle('flagged', S.flag);
        $('stage').className = 'stage ' + S.bg;
        if (!OUT) drawCtl();
    }

    function teamCard(i) {
        const t = S.teams[i]; const k = 'AB'[i];
        return `<h2 class="teamh"><span class="dot" style="background:${t.acc}"></span>Equipo ${i ? 'visitante' : 'local'}</h2>
  <div class="row"><input id="in${k}" aria-label="Nombre del equipo" style="flex:1" maxlength="14"><button data-poss="${i}" aria-pressed="${S.poss === i}">Posesión</button></div>
  <div class="row"><label for="ti${k}">Fondo escudo</label><input type="color" id="ti${k}"><label for="ac${k}">Acento</label><input type="color" id="ac${k}"><label class="row file" style="gap:6px"><span>Escudo</span><input type="file" id="fi${k}" accept="image/*"></label></div>
  <div class="pts">
    <button class="big2 go" data-ev="td" data-t="${i}">TD +6</button><button class="big2" data-ev="fg" data-t="${i}">FG +3</button><button class="big2" data-ev="sf" data-t="${i}">Safety +2</button><button class="big2" data-ev="x1" data-t="${i}">PAT +1</button>
    <button class="big2" data-ev="x2" data-t="${i}">2 pts +2</button><button data-add="1" data-t="${i}">+1</button><button data-add="2" data-t="${i}">+2</button><button data-add="3" data-t="${i}">+3</button>
    <button class="neg" data-add="-1" data-t="${i}">−1</button><button class="neg" data-add="-2" data-t="${i}">−2</button><button class="neg" data-add="-3" data-t="${i}">−3</button><button class="neg" data-add="-6" data-t="${i}">−6</button>
  </div>
  <div class="row"><label>Tiempos muertos</label><button data-to="-1" data-t="${i}">Usar</button><button data-to="1" data-t="${i}">Devolver</button></div>`;
    }
    function buildCtl() {
        $('cardA').innerHTML = teamCard(0); $('cardB').innerHTML = teamCard(1);
        $('qseg').innerHTML = Q.map((q, i) => `<button data-q="${i}">${q}</button>`).join('');
        $('dseg').innerHTML = DN.map((d, i) => `<button data-down="${i + 1}">${d} down</button>`).join('');
        ['A', 'B'].forEach((k, i) => { $('in' + k).value = S.teams[i].name; $('ti' + k).value = S.teams[i].tint; $('ac' + k).value = S.teams[i].acc; });
        ['A', 'B'].forEach((k, i) => {
            $('in' + k).oninput = e => { S.teams[i].name = e.target.value.toUpperCase(); sync(); };
            $('ti' + k).oninput = e => { S.teams[i].tint = e.target.value; sync(); };
            $('ac' + k).oninput = e => { S.teams[i].acc = e.target.value; sync(); root.querySelectorAll('#card' + k + ' .dot').forEach(d => d.style.background = e.target.value); };
            $('fi' + k).onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { S.teams[i].logo = r.result; S.teams[i].fit = 'contain'; sync(); }; r.readAsDataURL(f); };
        });
    }
    function drawCtl() {
        root.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === S.q));
        root.querySelectorAll('[data-down]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.down === S.down));
        root.querySelectorAll('[data-poss]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.poss === S.poss));
        $('goal').setAttribute('aria-pressed', S.goal);
        $('runclk').textContent = S.run ? 'Pausar' : 'Iniciar'; $('runpc').textContent = S.pcRun ? 'Pausar' : 'Iniciar';
        $('hidepc').textContent = S.pcShow ? 'Ocultar' : 'Mostrar'; $('hidetab').textContent = S.tabShow ? 'Ocultar down' : 'Mostrar down';
        $('flagbtn').textContent = S.flag ? 'Quitar flag' : 'Tirar flag';
        if (document.activeElement !== $('clockin') && S.run) $('clockin').value = mmss(S.clock);
        $('bgsel').value = S.bg;
    }
    function sync(fx) { save(); draw(); if (!OUT && ch) ch.postMessage({ S, fx }); }

    /* animaciones */
    let busy = Promise.resolve(), flagging = false;
    function setFlagTab() { const tab = $('tab'); tab.classList.add('flag'); tab.innerHTML = '<svg width="12" height="16" viewBox="0 0 14 18" aria-hidden="true"><path d="M2 1v16" stroke="#000" stroke-width="2"/><path d="M3 2h9l-2 3.5 2 3.5H3z" fill="#000"/></svg>FLAG'; }
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const anim = (el, k, o) => reduce ? Promise.resolve() : el.animate(k, o).finished.catch(() => { });
    async function banner(i, text) {
        const t = S.teams[i], b = $('ban'), c = ink(t.tint);
        b.style.background = t.tint; b.style.color = c; $('bantx').textContent = text;
        $('banbg').style.backgroundImage = `url("${t.logo}")`;[$('banbig'), $('banl'), $('banr')].forEach(im => im.src = t.logo);
        b.style.display = 'flex';
        const long = text === 'TOUCHDOWN';
        await anim(b, [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
        anim($('bantx'), [{ letterSpacing: '40px', opacity: 0 }, { letterSpacing: '14px', opacity: 1 }], { duration: 500, easing: 'ease-out' });
        anim($('banbig'), [{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: .28 }], { duration: 700, easing: 'ease-out' });
        anim($('banbg'), [{ transform: 'rotate(-8deg) translateX(0)' }, { transform: 'rotate(-8deg) translateX(-110px)' }], { duration: long ? 3200 : 2200 });
        if (long) anim($('bantx'), [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 600, delay: 900, iterations: 2 });
        await wait(reduce ? 1500 : (long ? 2800 : 1800));
        await anim(b, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 50% 0 50%)' }], { duration: 380, easing: 'ease-in' });
        b.style.display = 'none';
    }
    async function points(i, n) {
        const k = 'AB'[i], box = $('sc' + k), sp = box.firstElementChild, t = S.teams[i];
        const from = t.score; t.score = Math.max(0, t.score + n); sync();
        if (n <= 0 || reduce) { sp.textContent = t.score; return; }
        sp.dataset.anim = 1; sp.textContent = from;
        const p = document.createElement('div'); p.className = 'pop'; p.textContent = '+' + n; p.style.color = t.acc === t.tint ? '#fff' : t.acc;
        const bug = $('bug'), r = box.getBoundingClientRect(), br = bug.getBoundingClientRect(), sc = br.width / bug.offsetWidth;
        p.style.left = ((r.left - br.left) / sc + 16) + 'px'; bug.appendChild(p);
        const rise = anim(p, [{ transform: 'translateY(20px) scale(.6)', opacity: 0 }, { transform: 'translateY(-30px) scale(1.25)', opacity: 1, offset: .35 }, { transform: 'translateY(-44px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translateY(-60px) scale(.9)', opacity: 0 }], { duration: 1500, easing: 'ease-out' });
        await anim(box, [{ background: 'transparent', borderColor: '#C9CDD2' }, { background: t.acc, borderColor: t.acc }], { duration: 220, fill: 'forwards' });
        await anim(sp, [{ transform: 'translateY(0)' }, { transform: 'translateY(-48px)' }], { duration: 180, easing: 'ease-in' });
        sp.textContent = t.score;
        await anim(sp, [{ transform: 'translateY(48px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' });
        await wait(300);
        box.getAnimations().forEach(a => a.cancel());
        await anim(box, [{ background: t.acc, borderColor: t.acc }, { background: 'transparent', borderColor: '#C9CDD2' }], { duration: 500 });
        await rise; p.remove(); delete sp.dataset.anim;
    }
    const EV = { td: ['TOUCHDOWN', 6], fg: ['FIELD GOAL', 3], sf: ['SAFETY', 2], x1: [null, 1], x2: [null, 2] };
    function runFx(fx) {
        busy = busy.then(async () => {
            if (!alive) return;
            if (fx.type === 'score') { const [txt, n] = EV[fx.ev] || [null, fx.n]; if (txt) await banner(fx.t, txt); await points(fx.t, n); }
            if (fx.type === 'flag') await flagFx(fx.on);
        });
    }
    async function flagFx(on) {
        const tab = $('tab');
        if (on) {
            flagging = true; const f = document.createElement('div'); f.className = 'flagicon';
            f.innerHTML = '<svg width="34" height="44" viewBox="0 0 14 18" aria-hidden="true"><path d="M2 1v16" stroke="#000" stroke-width="1.6"/><path d="M3 2h9l-2 3.5 2 3.5H3z" fill="#F2C200" stroke="#000" stroke-width=".6"/></svg>';
            const bug = $('bug'); f.style.left = (bug.offsetWidth / 2 - 17) + 'px'; bug.appendChild(f);
            await anim(f, [{ transform: 'translateY(-80px) rotate(-200deg)', opacity: 0 }, { transform: 'translateY(30px) rotate(10deg)', opacity: 1, offset: .7 }, { transform: 'translateY(70px) rotate(0)', opacity: 0 }], { duration: 700, easing: 'ease-in' });
            f.remove(); flagging = false; setFlagTab();
            await anim(tab, [{ transform: 'scale(1.4)' }, { transform: 'scale(.95)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 500 });
            anim(tab, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 300, iterations: 2 });
            anim($('bar'), [{ boxShadow: '0 0 0 0 rgba(242,194,0,.0)' }, { boxShadow: '0 0 0 4px rgba(242,194,0,.7)' }, { boxShadow: '0 10px 24px rgba(0,0,0,.5)' }], { duration: 900, iterations: 2 });
        } else {
            await anim(tab, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 160 });
            draw();
            await anim(tab, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 200 });
        }
    }
    function doEv(fx) {
        if (fx.type === 'score') { hist.push(structuredClone(S.teams.map(t => t.score))); if (hist.length > 50) hist.shift(); }
        if (fx.type === 'flag') S.flag = fx.on;
        if (ch) ch.postMessage({ S, fx }); runFx(fx); save(); if (fx.type === 'flag' && !fx.on) return; draw();
    }

    /* relojes */
    let last = performance.now();
    const tick = setInterval(() => {
        const now = performance.now(), dt = (now - last) / 1000; last = now; if (OUT) return; let ch2 = false;
        if (S.run) { S.clock -= dt; if (S.clock <= 0) { S.clock = 0; S.run = false; } ch2 = true; }
        if (S.pcRun) { S.pc -= dt; if (S.pc <= 0) { S.pc = 0; S.pcRun = false; } ch2 = true; }
        if (ch2) sync();
    }, 100);

    /* escala */
    const fit = $('fit'), wrap = $('bugwrap');
    const ro = new ResizeObserver(() => { const s = Math.min(1, (fit.clientWidth) / 1160); wrap.style.transform = `scale(${s})`; wrap.style.height = (100 * s) + 'px'; fit.style.height = (110 * s) + 'px'; });
    ro.observe(fit);

    let onClick = null, onKey = null;
    if (OUT) {
        if (ch) ch.onmessage = e => { const fx = e.data.fx; S = e.data.S; draw(); if (fx) runFx(fx); };
        draw();
    } else {
        buildCtl(); draw();
        onClick = e => {
            const b = e.target.closest('button'); if (!b) return; const d = b.dataset, t = +d.t;
            if (d.ev) doEv({ type: 'score', ev: d.ev, t, n: EV[d.ev][1] });
            else if (d.add) doEv({ type: 'score', ev: 'add', t, n: +d.add });
            else if (d.to) { S.teams[t].to = Math.max(0, Math.min(3, S.teams[t].to + +d.to)); sync(); }
            else if (d.poss) { S.poss = +d.poss; sync(); }
            else if (d.q) { S.q = +d.q; sync(); }
            else if (d.down) { S.down = +d.down; if (+d.down === 1 && !S.goal) { S.dist = 10; $('dist').value = 10; } sync(); }
            else if (d.adj) { S.clock = Math.max(0, S.clock + +d.adj); $('clockin').value = mmss(S.clock); sync(); }
            else if (d.preset) { S.clock = +d.preset; S.run = false; $('clockin').value = mmss(S.clock); sync(); }
            else if (d.pc) { S.pc = +d.pc; S.pcRun = true; S.pcShow = true; sync(); }
        };
        root.addEventListener('click', onClick);
        $('runclk').onclick = () => { S.run = !S.run; sync(); };
        $('setclk').onclick = () => { const m = $('clockin').value.trim().match(/^(\d{1,2})(?::(\d{1,2}))?$/); if (m) { S.clock = (+m[1]) * 60 + (+(m[2] || 0)); sync(); } };
        $('runpc').onclick = () => { S.pcRun = !S.pcRun; sync(); };
        $('hidepc').onclick = () => { S.pcShow = !S.pcShow; sync(); };
        $('hidetab').onclick = () => { S.tabShow = !S.tabShow; sync(); };
        $('goal').onclick = () => { S.goal = !S.goal; sync(); };
        $('dist').oninput = () => { const v = parseInt($('dist').value); if (v > 0) { S.dist = v; S.goal = false; sync(); } };
        $('flagbtn').onclick = () => doEv({ type: 'flag', on: !S.flag });
        $('undo').onclick = () => { const h = hist.pop(); if (h) { S.teams.forEach((t, i) => t.score = h[i]); sync(); } };
        $('reset').onclick = () => { const keep = S.teams.map(({ name, tint, acc, logo, fit }) => ({ name, tint, acc, logo, fit })); S = structuredClone(DEF); S.teams.forEach((t, i) => Object.assign(t, keep[i])); hist.length = 0; buildCtl(); sync(); };
        $('bgsel').onchange = () => { S.bg = $('bgsel').value; sync(); };
        onKey = e => { if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); S.run = !S.run; sync(); } };
        document.addEventListener('keydown', onKey);
    }

    return () => {
        alive = false;
        clearInterval(tick);
        ro.disconnect();
        if (ch) ch.close();
        if (onClick) root.removeEventListener('click', onClick);
        if (onKey) document.removeEventListener('keydown', onKey);
    };
}
