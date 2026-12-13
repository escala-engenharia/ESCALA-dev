// Adaptação do Search do Vítrea 1.1 para os filtros do painel, sem React.
(function (global) {
  "use strict";
  const esc = global.EscalaStore.esc;
  const motion = global.EscalaMotion;
  const icon = path => '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';

  function field(id, label, value, layers) {
    return `<div class="admin-search layered-search">
      <div class="search-shell">
        <div class="search-line">
          ${icon("M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6")}
          <button type="button" class="search-chip" hidden></button>
          <input type="search" id="${id}" autocomplete="off" role="combobox" aria-expanded="false"
            aria-controls="${id}-list" aria-autocomplete="list" aria-label="${esc(label)}"
            placeholder="${esc(label)}..." value="${esc(value)}">
        </div>
        <div id="${id}-list" role="listbox" aria-label="Sugestões" hidden></div>
      </div>
      <div class="search-layers" inert>
        ${layers.map(l => `<button type="button" title="${esc(l.label)}" aria-label="Buscar por ${esc(l.label)}" data-layer="${esc(l.label)}">${icon(l.path)}</button>`).join("")}
      </div>
    </div>`;
  }

  function bind(input, layer, update) {
    const root = input.closest(".layered-search");
    const shell = root.querySelector(".search-shell");
    const list = root.querySelector('[role="listbox"]');
    const chip = root.querySelector(".search-chip");
    const shortcuts = root.querySelector(".search-layers");
    const placeholder = input.placeholder;
    let timer, animation, selected = 0, items = [];

    function rest() {
      clearTimeout(timer);
      const waiting = () => !input.value && !layer && root.matches(":hover,:focus-within");
      if (!waiting()) {
        root.classList.remove("apart");
        input.placeholder = layer ? "Buscar..." : placeholder;
        shortcuts.inert = true;
      } else if (shortcuts.inert) {
        timer = setTimeout(() => {
          if (!root.isConnected || !waiting()) return;
          const n = Math.min(shortcuts.childElementCount, Math.floor((root.clientWidth - 120) / 56));
          if (n < 2) return;
          [...shortcuts.children].forEach((btn, i) => btn.hidden = i >= n);
          root.style.setProperty("--room", n * 56 + "px");
          shortcuts.inert = false;
          input.placeholder = "Buscar...";
          root.classList.add("apart");
        }, 2000);
      }
    }

    // SEARCH_QUICK, solução das molas de massa 1. O campo mantém 48px no fluxo.
    function expand(open) {
      if (open === (input.getAttribute("aria-expanded") === "true")) return;
      const from = shell.getBoundingClientRect().height;
      animation?.cancel();
      input.setAttribute("aria-expanded", String(open));
      list.inert = !open;
      if (open) list.hidden = false;
      else input.removeAttribute("aria-activedescendant");
      const finish = () => { list.hidden = !open; animation = null; };
      if (motion.reduced()) return finish();
      const to = open ? shell.offsetHeight : 48;
      const seconds = open ? .4 : .32;
      const alpha = open ? 23.5 : 29;
      const frames = motion.frames(seconds, (t, last) => {
        const x = Math.sqrt(alpha * alpha - (open ? 545 : 841));
        const progress = last ? 1 : x ? 1 - Math.exp(-alpha*t) * (Math.cosh(x*t) + alpha/x * Math.sinh(x*t)) : motion.spring(t, alpha);
        return { height: from + (to - from) * progress + "px" };
      });
      animation = shell.animate(frames, { duration: seconds * 1000 / motion.speed });
      animation.onfinish = finish;
    }

    function highlight(index) {
      selected = index;
      [...list.children].forEach((row, i) => row.setAttribute("aria-selected", String(index === i)));
      input.setAttribute("aria-activedescendant", list.children[index].id);
    }

    function showLayer() {
      chip.hidden = !layer;
      chip.textContent = layer ? layer + " ×" : "";
      chip.setAttribute("aria-label", "Remover filtro " + layer);
      input.placeholder = layer ? "Buscar..." : placeholder;
    }
    function refresh(show = true) {
      showLayer();
      rest();
      items = update(input.value, layer).slice(0, 5);
      if (!show || !items.length || !input.value.trim()) return expand(false);
      list.innerHTML = items.map((item, i) =>
        `<div role="option" id="${input.id}-opt-${i}"><span>${esc(item.value)}</span><small>${esc(item.label)}</small></div>`
      ).join("");
      expand(true);
      highlight(0);
    }
    function choose(i) {
      input.value = items[i].value;
      input.focus();
      refresh(false);
    }
    function pick(value) {
      layer = value;
      input.focus();
      refresh();
    }
    chip.onclick = () => pick("");
    for (const btn of shortcuts.children) btn.onclick = () => pick(btn.dataset.layer);
    list.onmousedown = e => e.preventDefault();
    list.onclick = e => {
      const row = e.target.closest('[role="option"]');
      if (row && !list.inert) choose([...list.children].indexOf(row));
    };
    shell.onpointerdown = e => {
      if (!e.target.closest("input,button,[role=option]")) { e.preventDefault(); input.focus(); }
    };
    input.oninput = () => refresh();
    input.onkeydown = e => {
      if (e.isComposing) return;
      const open = input.getAttribute("aria-expanded") === "true";
      if (e.key === "Escape" && (input.value || layer)) {
        if (input.value) input.value = "";
        else layer = "";
        refresh();
      } else if (e.key === "Backspace" && !input.value && layer) pick("");
      else if (open && ["ArrowDown", "ArrowUp"].includes(e.key)) {
        highlight((selected + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
      } else if (open && e.key === "Enter") choose(selected);
      else if (open && ((e.key === "Tab" && !e.shiftKey) ||
        (e.key === "ArrowRight" && input.selectionStart === input.value.length)) &&
        items[selected].value.toLowerCase().startsWith(input.value.toLowerCase()) &&
        items[selected].value.length > input.value.length) choose(selected);
      else return;
      e.preventDefault();
    };
    root.onpointerenter = root.onpointerleave = rest;
    root.addEventListener("focusin", rest);
    root.addEventListener("focusout", e => {
      if (root.contains(e.relatedTarget)) return;
      expand(false);
      queueMicrotask(rest);
    });
    showLayer();
  }
  global.EscalaSearch = { field, bind };
})(window);
