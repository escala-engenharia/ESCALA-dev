(function (global) {
  "use strict";

  // Preferencia de animacoes do site, por navegador: "on" (ativadas), "off" (desativadas) ou
  // vazio (segue o sistema). Fica em <html data-motion="reduce|full">; o CSS usa esse atributo
  // em vez de @media (prefers-reduced-motion), para a pessoa poder ativar so no site.
  const PREF_KEY = "escala_animacoes";
  const NOTICE_KEY = "escala_animacoes_aviso";
  const systemReduce = global.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new Set();
  const SPEED_KEY = 'escala_velocidade';
  function loadSpeed() {
    try {
      const saved = Number(global.localStorage.getItem(SPEED_KEY));
      if (Number.isFinite(saved) && saved > 0) return saved;
    } catch { /* O armazenamento pode estar bloqueado. */ }
    return 1;
  }
  let speed = loadSpeed();

  function pref() {
    try { return global.localStorage.getItem(PREF_KEY) || ""; } catch { return ""; }
  }
  function reduced() {
    const p = pref();
    return p === "off" || (p !== "on" && systemReduce.matches);
  }
  function applyTo(el) {
    if (!el) return;
    el.setAttribute("data-motion", reduced() ? "reduce" : "full");
    el.style.setProperty('--motion-speed', String(rate()));
  }
  function apply() {
    applyTo(document.documentElement);
    document.querySelectorAll('.gantt-pinned-head').forEach(applyTo);
    document.querySelectorAll('.gantt-team-frame').forEach(frame => {
      if (frame.contentDocument?.documentElement) applyTo(frame.contentDocument.documentElement);
    });
    listeners.forEach(fn => { try { fn(reduced()); } catch { /* Segue. */ } });
  }
  function setPref(value) {
    try {
      if (value) global.localStorage.setItem(PREF_KEY, value);
      else global.localStorage.removeItem(PREF_KEY);
    } catch { /* So nesta sessao. */ }
    apply();
  }
  apply();
  systemReduce.addEventListener("change", apply);
  global.addEventListener("storage", e => {
    if (e.key === SPEED_KEY || e.key === null) speed = loadSpeed();
    if (e.key === SPEED_KEY || e.key === PREF_KEY || e.key === null) apply();
  });
  global.addEventListener('pageshow', () => { speed = loadSpeed(); apply(); });

  // Compatibilidade com quem usava matchMedia: .matches responde pela preferencia do site.
  const reducedMotion = { get matches() { return reduced(); } };
  const running = new WeakMap();
  const easing = "cubic-bezier(0.3, 0, 0.25, 1)";

  function enter(element, { distance = 0, duration = 420, opacity = 0.12 } = {}) {
    if (!element || typeof element.animate !== "function") return;
    running.get(element)?.cancel();
    const reduce = reducedMotion.matches;
    const from = { opacity };
    const to = { opacity: 1 };
    if (distance && !reduce) {
      from.transform = "translateY(" + distance + "px)";
      to.transform = "none";
    }
    const animation = element.animate([from, to], {
      duration: (reduce ? Math.min(duration, 360) : duration) / rate(),
      easing
    });
    running.set(element, animation);
    return animation;
  }

  function segmentPosition(group) {
    const indicator = group?.querySelector(":scope > .segment-slide") ||
      group?.querySelector(":scope > .active");
    if (!indicator) return;
    const bounds = indicator.getBoundingClientRect();
    const track = group.getBoundingClientRect();
    return {
      x: bounds.left - track.left,
      y: bounds.top - track.top,
      width: bounds.width,
      height: bounds.height
    };
  }

  function slideSegment(group, from) {
    if (!group) return;
    const previous = group.querySelector(":scope > .segment-slide");
    if (previous) {
      previous.getAnimations().forEach(animation => animation.cancel());
      previous.remove();
    }
    group.classList.remove("is-sliding");
    if (reduced() || typeof group.animate !== "function") return;
    const to = segmentPosition(group);
    if (!to?.width || !to.height) return;
    if (from && from.x === to.x && from.y === to.y && from.width === to.width && from.height === to.height) return;

    const indicator = document.createElement("span");
    indicator.className = "segment-slide";
    indicator.setAttribute("aria-hidden", "true");
    Object.assign(indicator.style, {
      left: to.x + "px",
      top: to.y + "px",
      width: to.width + "px",
      height: to.height + "px"
    });
    group.prepend(indicator);
    group.classList.add("is-sliding");
    const keyframes = from?.width && from.height
      ? [
          { transform: "translate(" + (from.x - to.x) + "px, " + (from.y - to.y) + "px) " +
            "scale(" + (from.width / to.width) + ", " + (from.height / to.height) + ")" },
          { transform: "none" }
        ]
      : [{ opacity: 0 }, { opacity: 1 }];
    const animation = indicator.animate(keyframes, {
      duration: 280 / rate(), easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards"
    });
    function clear() {
      if (indicator.parentElement !== group) return;
      indicator.remove();
      group.classList.remove("is-sliding");
    }
    animation.finished.then(clear, clear);
  }

  // Aviso para quem tem as animacoes desligadas no sistema e ainda nao escolheu no site.
  function offerNotice() {
    if (!document.body || document.querySelector(".motion-notice")) return;
    let answered = "";
    try { answered = global.localStorage.getItem(NOTICE_KEY) || ""; } catch { /* Segue. */ }
    if (!systemReduce.matches || pref() || answered) return;
    const bar = document.createElement("div");
    bar.className = "motion-notice";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Animações");
    bar.innerHTML =
      '<p><strong>As animações estão desativadas neste computador.</strong> ' +
      'O site funciona melhor com elas. Deseja ativar só aqui no site?</p>' +
      '<div class="motion-notice-actions"><button type="button" class="btn-ghost" data-motion-answer="later">Agora não</button>' +
      '<button type="button" class="btn-primary" data-motion-answer="on">Ativar animações</button></div>';
    bar.addEventListener("click", function (event) {
      const button = event.target.closest("[data-motion-answer]");
      if (!button) return;
      try { global.localStorage.setItem(NOTICE_KEY, "1"); } catch { /* Segue. */ }
      if (button.dataset.motionAnswer === "on") setPref("on");
      bar.classList.add("is-leaving");
      setTimeout(function () { bar.remove(); }, reduced() ? 0 : 220);
    });
    document.body.appendChild(bar);
  }

  // Vítrea 1.1, engine.ts: QUICK, SPRINGS e TEMPO_CSS. 1 = Quick original.
  const quick = {
    stretch: { open: 2.12, close: 1.12 },
    morph: { open: 3.4, close: 2.08 },
    menu: { open: .4, close: .27 },
    swap: 250
  };
  function rate() {
    return global.parent !== global && global.frameElement
      ? global.parent.EscalaMotion?.speed || speed : speed;
  }
  function spring(t, omega, damping = 1) {
    if (t <= 0) return 0;
    const x = omega * t;
    if (damping === 1) return 1 - (1 + x) * Math.exp(-x);
    const f = Math.sqrt(1 - damping * damping);
    return 1 - Math.exp(-damping * x) * (Math.cos(f * x) + damping / f * Math.sin(f * x));
  }
  function frames(seconds, sample) {
    const count = Math.ceil(seconds * 60);
    return Array.from({ length: count + 1 }, (_, i) => sample(seconds * i / count, i === count));
  }
  // O resultado acompanha a gravação real. O botão conserva a largura do rótulo.
  async function saveAction(button, save, onError) {
    if (button.disabled) return false;
    const label = button.textContent;
    const width = button.style.minWidth;
    const duration = reduced() ? 0 : quick.swap / rate();
    button.style.minWidth = button.offsetWidth + 'px';
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    function show(text) {
      button.textContent = text;
      if (!duration) return;
      return button.animate([
        { opacity: .45, translate: '0 3px' }, { opacity: 1, translate: '0 0' }
      ], { duration, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
    let success = false;
    try {
      show('Salvando…');
      await save();
      success = true;
    } catch (error) {
      onError(error);
    }
    button.removeAttribute('aria-busy');
    const result = show(success ? '✓ Salvo' : 'Tentar de novo');
    if (result) await result.finished.catch(() => {});
    button.textContent = label;
    button.style.minWidth = width;
    button.disabled = false;
    return success;
  }

  // O calendário se transforma a partir da célula. Nos menus, a borda
  // dianteira e o tamanho avançam em molas diferentes em cada eixo.
  function popup(panel, source, morph = false) {
    panel.getAnimations().filter(a => a.id === 'popup').forEach(a => a.cancel());
    const content = panel.querySelector(':scope > [data-popup-content]');
    content?.getAnimations().forEach(animation => animation.cancel());
    if (panel.hasAttribute('popover')) panel.setAttribute('data-motion-popup', '');
    panel.style.removeProperty('--popup-duration');
    if (reduced()) return;
    const target = panel.getBoundingClientRect();
    const dx = source.x + source.width / 2 - target.x - target.width / 2;
    const dy = source.y + source.height / 2 - target.y - target.height / 2;
    const alongY = Math.abs(dy / target.height) >= Math.abs(dx / target.width);
    const tall = target.height - source.height >= target.width - source.width;
    function axis(delta, start, size, edge, span) {
      const difference = (size - start) / 2;
      const weight = Math.min(1, Math.abs(delta) / Math.max(1, Math.abs(difference)));
      const growth = edge + weight * (span - edge);
      return {
        position: delta * (1 - edge) - weight * Math.sign(delta) * difference * (edge - growth),
        scale: Math.max(.001, 1 - 2 * difference * (1 - growth) / size)
      };
    }
    function animate(opening) {
      const period = opening ? quick.menu.open : quick.menu.close;
      const pace = opening ? quick.morph.open : quick.morph.close;
      const seconds = morph ? (opening ? 1.45 : .65) / pace : period;
      const previous = getComputedStyle(panel).transform;
      const interrupted = panel.getAnimations().some(a => a.id === 'popup' && a.playState === 'running');
      panel.getAnimations().filter(a => a.id === 'popup').forEach(a => a.cancel());
      const keyframes = frames(seconds, (time, end) => {
        const t = time * pace;
        const progress = morph ? spring(t, opening ? 30 : 14) :
          spring(time, 2 * Math.PI / period, opening ? .82 : .9);
        let x, y;
        if (morph) {
          const lead = opening ? spring(t - .1, 30) : 1 - progress;
          const follow = opening ? spring(t - .1, 16, .58) : lead;
          const drop = opening ? 60 * (lead - spring(t - .2, 9)) : 0;
          x = axis(dx, source.width, target.width, tall ? follow : lead, tall ? follow : lead);
          y = axis(dy, source.height, target.height, tall ? lead : follow, tall ? lead : follow);
          y.position += (dy > 0 ? 1 : -1) * drop;
        } else {
          const part = (period, bounce) => opening
            ? spring(time, 2 * Math.PI * .94 / (period * quick.menu.open), 1 - bounce)
            : 1 - progress;
          const reach = part(.43, .47), size = part(.33, 0);
          const across = part(.54, .28), breadth = part(.58, .2);
          x = axis(dx, source.width, target.width, alongY ? across : reach, alongY ? breadth : size);
          y = axis(dy, source.height, target.height, alongY ? reach : across, alongY ? size : breadth);
        }
        const transform = 'translate(' + x.position + 'px,' + y.position + 'px) scale(' + x.scale + ',' + y.scale + ')';
        return {
          transform: end && opening ? 'none' : transform,
          opacity: opening ? Math.min(1, progress * 3) : Math.max(0, 1 - progress ** 4)
        };
      });
      if (interrupted) keyframes[0].transform = previous;
      const duration = seconds * 1000 / rate();
      panel.style.setProperty('--popup-duration', duration + 'ms');
      panel.animate(keyframes, { id: 'popup', duration });
      if (!content) return;
      const fade = (morph ? .12 / pace : .12) * 1000 / rate();
      content.getAnimations().forEach(animation => animation.cancel());
      content.animate(opening
        ? [{ opacity: 0, filter: 'blur(' + (morph ? 5.5 : 8) + 'px)' }, { opacity: 1, filter: 'none' }]
        : [{ opacity: 1 }, { opacity: 0 }], {
        duration: opening ? duration * .35 : fade,
        delay: opening ? duration * .1 : 0,
        fill: opening ? 'backwards' : 'forwards'
      });
    }
    animate(true);
    if (!panel.hasAttribute('popover')) return;
    panel.onbeforetoggle = event => {
      if (event.newState !== 'closed') return;

      if (!reduced()) animate(false);
      panel.onbeforetoggle = null;
    };
  }

  function actions(group, opening = true) {
    if (reduced()) return;
    if (!group) return;
    const buttons = [...group.querySelectorAll(':scope > :is(button, a, label):not([hidden])')];
    const groupLeft = group.getBoundingClientRect().left;
    const seconds = opening ? .7 : .27;
    const speed = rate();
    group.getAnimations().filter(a => a.id === 'actions-out').forEach(a => a.cancel());
    if (!opening) group.animate([{ opacity: 1 }, { opacity: 0 }], { id: 'actions-out', duration: seconds * 1000 / speed });
    buttons.forEach((button, index) => {
      const delay = opening ? .117 + (index ? .05 + (index - 1) * .02 : 0) : 0;
      const distance = Math.min(96, button.getBoundingClientRect().left - groupLeft + button.offsetWidth / 2);
      const previous = getComputedStyle(button).transform;
      const running = button.getAnimations().find(a => a.id === 'bud');
      running?.cancel();
      const steps = frames(seconds, (t, end) => {
        const p = opening ? spring(t, 10.8, .75) : 1 - spring(t, 31.46);
        const scale = .35 + .65 * Math.min(1.06, p / (.55 + index * .05));
        return {
          opacity: Math.min(1, p * 3),
          transform: end && opening ? 'none' : 'translateX(' + distance * (p - 1) + 'px) scale(' + scale + ')'
        };
      });
      if (running) frames[0].transform = previous;
      button.animate(steps, {
        id: 'bud', fill: 'backwards', delay: delay * 1000 / speed, duration: seconds * 1000 / speed
      });
    });
  }

  // Movimento do Select do Vítrea (glass-popup.tsx e GOOEY em engine.ts).
  // Cada abertura guarda a trajetória para poder voltar do ponto exato da interrupção.
  const gapToButton = 12;
  function stretch(button, panel, body) {
    button.setAttribute('data-motion-trigger', '');
    panel.setAttribute('data-motion-stretch', '');
    body.setAttribute('data-motion-items', '');
    const host = button.ownerDocument.defaultView;
    const items = [...body.children].filter(item => !item.hidden);
    const tempo = quick.stretch;
    const speed = 11;
    const rewindRate = 26 / speed;
    const gap = 0.06;
    const fade = 0.22;
    const spring = () => ({ x: 0, v: 0 });
    const travel = spring(), neck = spring(), recoil = spring();
    const clamp = n => Math.max(0, Math.min(1, n));
    const mix = (a, b, t) => a + (b - a) * t;
    function smooth(x) {
      const t = clamp(x);
      return t * t * (3 - 2 * t);
    }
    function advance(state, target, frequency, dt) {
      const offset = state.x - target;
      const slope = state.v + frequency * offset;
      const decay = Math.exp(-frequency * dt);
      state.x = target + (offset + slope * dt) * decay;
      state.v = (state.v - frequency * slope * dt) * decay;
      if (Math.abs(state.x - target) < .0005 && Math.abs(state.v) < .005) {
        state.x = target;
        state.v = 0;
      }
    }

    let frames = [], time = 0, reveal = 0, listOpacity = 1;
    let last, request, opening, joined, snapped, pushed, bounds;
    function reset() {
      frames = [];
      time = reveal = 0;
      joined = snapped = pushed = false;
      for (const state of [travel, neck, recoil]) state.x = state.v = 0;
      button.style.removeProperty('--neck');
      button.style.removeProperty('translate');
      for (const property of ['width', 'height', 'transform', 'border-radius', 'opacity']) {
        panel.style.removeProperty(property);
      }
      body.style.removeProperty('opacity');
      for (const item of items) {
        item.style.removeProperty('--arrival');
        item.style.removeProperty('pointer-events');
      }
    }

    function draw() {
      const { width, height, origin, offset, radius } = bounds;
      const t = travel.x, b = neck.x;
      const kick = Math.round(recoil.x * 128) / 128;
      const hold = b * smooth(t / .6);
      const near = mix(-6, gapToButton - 11 * b, smooth(t / .3));
      const far = mix(-1, height + gapToButton, t);
      const span = mix(origin * .6, width, t) * (1 - .012 * kick);
      const softness = 50 * b * smooth(far / 90);
      const separation = Math.max(0, near - 7 * hold + 2 * kick);
      joined = softness > 2 * separation;
      const link = smooth((softness - 2 * separation) / 8);
      button.style.setProperty('--neck', String(link * (.4 + .8 * b)));
      button.style.translate = '0 ' + (6 * hold) + 'px';
      panel.style.width = span + 'px';
      panel.style.height = Math.max(1, far - near) + 'px';
      panel.style.borderRadius = radius * (1 + .8 * b) + 'px';
      const x = offset * (1 - t) + (width - span) / 2;
      panel.style.transform = 'translate(' + x + 'px,' + (near - gapToButton) + 'px)';
      panel.style.opacity = String(smooth(far / gapToButton));
      body.style.opacity = String(listOpacity);
      items.forEach((item, index) => {
        const progress = clamp((reveal - index * gap) / fade);
        item.style.setProperty('--arrival', String(progress));
        item.style.pointerEvents = progress ? '' : 'none';
      });
    }

    function record(dt) {
      time += dt;
      advance(travel, 1, speed, dt);
      const attached = travel.x < .1;
      advance(neck, attached ? 1 : 0, attached ? 28 : snapped ? 16 : 5.6, dt);
      if (!pushed && travel.x > .02) {
        pushed = true;
        recoil.v += .5;
      }
      advance(recoil, 0, 4 / Math.sqrt(6), dt);
      if (travel.x > .85) reveal += dt;
      const connected = joined;
      draw();
      if (connected && !joined && !snapped) {
        snapped = true;
        recoil.v += 1;
      }
      frames.push({ time, travel: travel.x, neck: neck.x, recoil: recoil.x, reveal, snapped });
    }

    function rewind(dt) {
      time = Math.max(0, time - dt * rewindRate);
      listOpacity = Math.max(0, listOpacity - dt / .07);
      while (frames.length > 2 && frames.at(-2).time > time) frames.pop();
      const a = frames.at(-2), b = frames.at(-1);
      const fraction = clamp((time - a.time) / Math.max(.0001, b.time - a.time));
      travel.x = mix(a.travel, b.travel, fraction);
      neck.x = mix(a.neck, b.neck, fraction);
      recoil.x = mix(a.recoil, b.recoil, fraction);
      reveal = mix(a.reveal, b.reveal, fraction);
      snapped = a.snapped;
      draw();
    }

    function tick(now) {
      const elapsed = last === undefined ? 1 / 60 : Math.min((now - last) / 1000, 1 / 30);
      const dt = elapsed * rate() * (opening ? tempo.open : tempo.close);
      last = now;
      if (!button.isConnected || reduced()) return reset();
      if (opening) {
        if (!bounds.height) bounds.height = body.offsetHeight + 2;
        record(dt);
        if (travel.x >= .995 && neck.x <= .02 && reveal >= items.length * gap + fade) {
          panel.style.removeProperty('border-radius');
          panel.style.removeProperty('height');
          panel.style.removeProperty('width');
          panel.style.removeProperty('transform');
          button.style.removeProperty('translate');
          return;
        }
      } else {
        rewind(dt);
        if (!time) return reset();
      }
      request = host.requestAnimationFrame(tick);
    }

    return (open, geometry, byKey) => {
      host.cancelAnimationFrame(request);
      opening = open;
      last = undefined;
      panel.style.setProperty('--rewind', '0s');
      if (byKey || reduced()) return reset();
      if (open) {
        bounds = geometry;
        listOpacity = 1;
        if (time > 0) {
          while (frames.length && frames.at(-1).time > time) frames.pop();
          travel.v = neck.v = recoil.v = 0;
          pushed = travel.x > .02;
        } else {
          reset();
          panel.style.opacity = '0';
          bounds.height = 0;
          record(0);
        }
      } else {
        if (frames.length < 2) return reset();
        panel.style.setProperty('--rewind', (time / (rewindRate * tempo.close * rate()) + .05) + 's');
      }
      request = host.requestAnimationFrame(tick);
    };
  }

  // Todos os módulos usam os mesmos gatilhos, inclusive os inseridos após a navegação.
  let source;
  document.addEventListener('click', event => {
    const control = event.composedPath().find(el => el.matches?.('button, a, summary, [role="button"]'));
    source = control && { rect: control.getBoundingClientRect(), at: performance.now() };
  }, true);

  function revealPanel(panel) {
    if (!panel || reduced() || !panel.offsetWidth) return;
    if (source && performance.now() - source.at < 500 && source.rect.width) {
      popup(panel, source.rect, true);
    } else {
      enter(panel, { duration: quick.swap, distance: 10 });
    }
    actions(panel.querySelector('.modal-actions, .detail-actions'));
  }
  document.addEventListener('toggle', event => {
    if (event.newState === 'open' && event.target.matches('dialog.modal-sheet')) revealPanel(event.target);
  }, true);

  function revealActions(root) {
    if (!root || reduced()) return;
    for (const group of root.querySelectorAll('.home-actions, .export-actions, .confirm-actions')) {
      if (group.offsetWidth && !group.closest('.modal-sheet')) actions(group);
    }
  }
  function bindPanels() {
    const observer = new MutationObserver(records => {
      for (const { target } of records) {
        if (!target.hidden) revealPanel(target.querySelector('.modal-sheet'));
      }
    });
    for (const backdrop of document.querySelectorAll('.modal-backdrop')) {
      observer.observe(backdrop, { attributes: true, attributeFilter: ['hidden'] });
    }
    if (!document.getElementById('adminMount')) revealActions(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindPanels, { once: true });
  else bindPanels();

  global.EscalaMotion = {
    quick, spring, frames, saveAction, popup, actions, stretch, gapToButton, revealActions,
    get speed() { return rate(); },
    set speed(value) {
      if (!Number.isFinite(value) || value <= 0) throw new RangeError('A velocidade deve ser positiva.');
      if (global.frameElement && global.parent.EscalaMotion) {
        global.parent.EscalaMotion.speed = value;
        return;
      }
      speed = value;
      try { global.localStorage.setItem(SPEED_KEY, String(value)); } catch { /* Só nesta aba. */ }
      apply();
    },
    enter, reduced, pref, setPref, applyTo, offerNotice, segmentPosition, slideSegment,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
  if (global.top !== global) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", offerNotice, { once: true });
  else offerNotice();

  function revealPage() {
    const panel = document.getElementById("adminMount");
    enter(panel || document.querySelector("main"), { distance: panel ? 0 : 12 });
  }

  if ("onpagereveal" in global) {
    global.addEventListener("pagereveal", function (event) {
      if (!event.viewTransition) revealPage();
    });
  } else {
    document.addEventListener("DOMContentLoaded", revealPage, { once: true });
    global.addEventListener("pageshow", function (event) {
      if (event.persisted) revealPage();
    });
  }
})(window);
