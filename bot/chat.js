// Chat del asistente del Profe Alirio (reemplaza el chat de n8n). Habla con Google Apps Script.
// Uso: window.BOT = { api, bot: 'ea' | 'doc', titulo, subtitulo, bienvenida } y luego cargar este archivo.
(function () {
  const C = window.BOT || {};
  const md = window.markdownit({ html: false, linkify: true, breaks: false });
  const defLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (t, i, o, e, s) => { t[i].attrSet('target', '_blank'); t[i].attrSet('rel', 'noopener'); return defLink(t, i, o, e, s); };
  let sid = ''; try { sid = crypto.randomUUID(); } catch (e) { sid = String(Date.now()) + Math.random().toString(36).slice(2); }

  const css = `
  html,body{height:100%;margin:0}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f2f4f8;color:#1f2430}
  #chat{display:flex;flex-direction:column;height:100%;height:100dvh;max-width:820px;margin:0 auto;background:#f2f4f8}
  #chat header{background:#101330;color:#fff;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top))}
  #chat header h1{font-size:1.25em;line-height:1.2;margin:0;padding-right:96px}
  #chat header p{font-size:.8em;margin:2px 0 0;opacity:.85}
  #msgs{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px}
  .msg{max-width:88%;padding:10px 14px;border-radius:14px;line-height:1.45;font-size:15px;overflow-wrap:anywhere}
  .msg p{margin:0 0 .6em}.msg p:last-child{margin-bottom:0}
  .msg img,.msg svg{max-width:100%;height:auto;display:block;margin:6px 0;border-radius:8px}
  .msg a{color:#1b5fd6;font-weight:600}
  .bot{background:#fff;align-self:flex-start;border-top-left-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
  .yo{background:#1b3a7a;color:#fff;align-self:flex-end;border-top-right-radius:4px;white-space:pre-wrap}
  .esc{display:flex;gap:4px;padding:14px 16px}.esc i{width:7px;height:7px;border-radius:50%;background:#9aa3b5;animation:p 1s infinite}
  .esc i:nth-child(2){animation-delay:.15s}.esc i:nth-child(3){animation-delay:.3s}
  @keyframes p{0%,80%,100%{opacity:.3}40%{opacity:1}}
  #f{display:flex;gap:8px;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e3e6ee}
  #t{flex:1;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #cfd5e2;border-radius:22px;outline:none;resize:none;max-height:120px}
  #t:focus{border-color:#1b3a7a}
  #enviar{border:0;border-radius:50%;width:44px;height:44px;background:#1b3a7a;color:#fff;font-size:18px;cursor:pointer;flex:none}
  #enviar:disabled{opacity:.5}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const raiz = document.getElementById('chat') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'chat' }));
  raiz.innerHTML = '<header><h1></h1><p></p></header><div id="msgs" aria-live="polite"></div><form id="f"><textarea id="t" rows="1" placeholder="Escribe aquí…" aria-label="Mensaje"></textarea><button id="enviar" type="submit" aria-label="Enviar">➤</button></form>';
  raiz.querySelector('h1').textContent = C.titulo || 'Asistente del Profe Alirio';
  raiz.querySelector('header p').textContent = C.subtitulo || '';
  const msgs = raiz.querySelector('#msgs'), form = raiz.querySelector('#f'), t = raiz.querySelector('#t'), btn = raiz.querySelector('#enviar');

  function dibujos(el) {
    if (typeof dibujoSVG !== 'function') return;
    el.querySelectorAll('p').forEach(p => {
      const m = p.textContent.trim().match(/^\[\[IMG:([a-z0-9_.]+)\]\]$/i);
      if (m) { const d = document.createElement('div'); d.innerHTML = dibujoSVG(m[1]); p.replaceWith(d); }
    });
    // Por si el código quedó dentro de un párrafo con más texto.
    el.querySelectorAll('p').forEach(p => { if (/\[\[IMG:/.test(p.innerHTML)) p.innerHTML = p.innerHTML.replace(/\[\[IMG:([a-z0-9_.]+)\]\]/gi, (a, n) => dibujoSVG(n)); });
  }
  function pintar(texto, quien) {
    const d = document.createElement('div');
    d.className = 'msg ' + (quien === 'yo' ? 'yo' : 'bot chat-message-from-bot');
    if (quien === 'yo') d.textContent = texto; else { d.innerHTML = md.render(String(texto || '')); dibujos(d); }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    if (quien !== 'yo' && typeof C.alResponder === 'function') { try { C.alResponder(d, texto); } catch (e) {} }
    return d;
  }
  async function enviar(texto) {
    pintar(texto, 'yo');
    const esp = document.createElement('div'); esp.className = 'msg bot esc'; esp.innerHTML = '<i></i><i></i><i></i>';
    msgs.appendChild(esp); msgs.scrollTop = msgs.scrollHeight;
    btn.disabled = true;
    let out = '';
    for (let intento = 0; intento < 2 && !out; intento++) {
      try {
        const r = await fetch(C.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'sendMessage', sessionId: sid, chatInput: texto, metadata: { bot: C.bot || '' } }) });
        const j = await r.json(); out = j.output || '';
      } catch (e) { if (intento) out = ''; }
    }
    esp.remove(); btn.disabled = false;
    pintar(out || 'No me pude conectar. Revisa tu internet e intenta de nuevo.', 'bot');
    t.focus();
  }
  form.addEventListener('submit', ev => { ev.preventDefault(); const v = t.value.trim(); if (!v || btn.disabled) return; t.value = ''; t.style.height = ''; enviar(v); });
  t.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); } });
  t.addEventListener('input', () => { t.style.height = ''; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; });
  if (C.bienvenida) pintar(C.bienvenida, 'bot');
  window.BOT_ENVIAR = enviar;
})();
