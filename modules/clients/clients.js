(function (global) {
  "use strict";

  const S = global.EscalaStore;
  const esc = S.esc;
  const collapsedWorks = new Set();
  let searchQuery = "";
  const searchText = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");

  function clientOptions(clients, selectedId) {
    return clients.slice().sort(function (a, b) {
      return a.nome.localeCompare(b.nome, "pt-BR");
    }).map(function (client) {
      const detail = client.email || client.contato || client.telefone;
      const label = detail ? client.nome + " · " + detail : client.nome;
      return '<option value="' + esc(client.id) + '"' + (client.id === selectedId ? " selected" : "") + ">" + esc(label) + "</option>";
    }).join("");
  }

  function clientFields(data) {
    return (
      '<div class="field-grid">' +
      '<div class="field field-full"><label for="clientName">Nome da empresa ou do proprietário</label><input id="clientName" name="nome" class="input" required value="' + esc(data.nome) + '" /></div>' +
      '<div class="field field-full"><label for="clientContact">Pessoa de contato</label><input id="clientContact" name="contato" class="input" value="' + esc(data.contato) + '" /></div>' +
      '<div class="field"><label for="clientEmail">E-mail</label><input id="clientEmail" name="email" type="email" class="input" value="' + esc(data.email) + '" /></div>' +
      '<div class="field"><label for="clientPhone">Telefone</label><input id="clientPhone" name="telefone" type="tel" class="input" value="' + esc(data.telefone) + '" /></div>' +
      "</div>"
    );
  }

  function briefingContact(submission) {
    const obra = (submission && submission.obra) || {};
    return {
      contato: String(obra.responsavel || "").trim(),
      email: String(obra.responsavelEmail || "").trim(),
      telefone: String(obra.responsavelTelefone || "").trim()
    };
  }

  function openClientDialog(ctx, options) {
    const { client, project, submission, sourceBriefing } = options || {};
    const linking = Boolean(project || submission);
    const clients = linking ? S.getClients() : [];
    const source = submission || sourceBriefing;
    const obra = (source && source.obra) || {};
    const contact = briefingContact(source);
    const title = submission ? "Cadastrar obra do briefing" : project ? "Vincular cliente" : client ? "Editar cliente" : "Novo cliente";
    const data = client
      ? {
          nome: client.nome,
          contato: contact.contato || client.contato,
          email: contact.email || client.email,
          telefone: contact.telefone || client.telefone
        }
      : Object.assign({ nome: obra.proprietario || (project && project.proprietario) }, contact);
    const dialog = document.createElement("dialog");
    dialog.className = "modal-sheet client-dialog";
    dialog.setAttribute("aria-labelledby", "clientDialogTitle");
    dialog.innerHTML =
      '<form>' +
      '<div class="modal-head"><h2 class="modal-title" id="clientDialogTitle">' + title + '</h2>' +
      '<button class="btn-clear" type="button" data-close aria-label="Fechar">✕</button></div>' +
      (linking
        ? '<p class="admin-sub">' + esc(project ? project.empreendimento : obra.empreendimento || "Obra sem nome") + '</p>' +
          '<div class="field"><label for="clientChoice">Cliente</label><select id="clientChoice" class="select" required>' +
          '<option value="">Selecione um cliente</option>' +
          clientOptions(clients, project && project.clientId) +
          '<option value="new"' + (!clients.length ? " selected" : "") + '>Criar novo cliente</option></select></div>'
        : sourceBriefing ? '<p class="admin-sub">Confira os dados de contato da ficha antes de salvar.</p>' : "") +
      '<fieldset class="client-fields">' + clientFields(data) + '</fieldset>' +
      '<div class="modal-actions"><p class="field-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn-primary">' + (submission ? "Cadastrar obra" : project ? "Salvar vínculo" : "Salvar cliente") + '</button></div>' +
      '</form>';

    const form = dialog.querySelector("form");
    const fields = dialog.querySelector("fieldset");
    const select = dialog.querySelector("select");
    function toggleFields() {
      const editing = !select || select.value === "new";
      fields.hidden = !editing;
      fields.disabled = !editing;
    }
    toggleFields();
    if (select) select.addEventListener("change", toggleFields);
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("close", function () { dialog.remove(); });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const error = form.querySelector('[role="alert"]');
      error.hidden = true;
      const values = Object.fromEntries(new FormData(form));
      const button = form.querySelector('button[type="submit"]');
      let savedClient;
      const saved = await window.EscalaMotion.saveAction(button, function () {
        if (linking) {
          const target = project ? { projectId: project.id } : { submissionId: submission.id };
          const choice = select.value === "new" ? { create: values } : { clientId: select.value };
          S.assignClient(target, choice);
        } else {
          savedClient = S.saveClient(values, client && client.id);
        }
      }, function (failure) {
        error.textContent = failure instanceof DOMException
          ? "Não foi possível salvar os dados neste navegador."
          : failure.message;
        error.hidden = false;
      });
      if (!saved || !dialog.open) return;
      dialog.close();
      ctx.toast(submission ? "Obra cadastrada e briefing vinculado." : project ? "Cliente vinculado à obra." : "Cliente salvo.");
      if (savedClient && document.querySelector("#clientSearch")) {
        if (!client) searchQuery = "";
        ctx.go("clientes/" + encodeURIComponent(savedClient.id));
      } else ctx.render();
    });

    document.body.appendChild(dialog);
    dialog.showModal();
    (select || form.elements.nome).focus();
  }

  function renderClientWork(project, briefing, client) {
    const contact = briefingContact(briefing);
    const fields = Object.values(contact).filter(Boolean);
    const canUseContact = Object.keys(contact).some(function (key) {
      return contact[key] && contact[key] !== client[key];
    });
    return (
      '<li class="client-work"><div>' +
      '<div class="admin-row-title"><span class="key-pill">' + esc(project.chave) + '</span><span class="admin-row-name">' + esc(project.empreendimento) + '</span></div>' +
      '<div class="admin-row-meta"><span>' + esc(project.status || "Aguardando") + "</span>" +
      (briefing ? "<span>Ficha de " + esc(S.formatDate(briefing.geradoEm)) + "</span>" : "<span>Ainda sem ficha</span>") +
      "</div>" +
      (fields.length ? '<p class="admin-row-meta">Contato da ficha: ' + esc(fields.join(" · ")) + "</p>" : "") +
      "</div>" +
      '<div class="admin-row-actions">' +
      '<a class="btn-secondary-sm is-strong" href="#/empreendimento/' + esc(encodeURIComponent(project.id)) + '">Abrir empreendimento <span aria-hidden="true">→</span></a>' +
      (canUseContact
        ? '<button type="button" class="btn-secondary-sm" data-use-contact="' + esc(briefing.id) + '" data-client-id="' + esc(client.id) + '">Usar contato da ficha</button>'
        : "") +
      "</div>" +
      "</li>"
    );
  }

  function renderProfile(client, works, latest) {
    const open = searchQuery.trim() || !collapsedWorks.has(client.id);
    const contact = [["Contato", client.contato], ["E-mail", client.email], ["Telefone", client.telefone]];
    return '<header class="client-heading"><h2>' + esc(client.nome) + '</h2>' +
      (client.demo ? '<span class="badge-soft">Demonstração</span>' : '') +
      '<button type="button" class="btn-secondary-sm" data-edit-client="' + esc(client.id) + '">Editar cliente</button></header>' +
      '<dl class="client-contacts">' + contact.map(([label, value]) =>
        '<div><dt>' + label + '</dt><dd>' + esc(value || "—") + '</dd></div>').join("") + '</dl>' +
      (works.length ? '<div class="client-works-bar"><button type="button" class="client-works-toggle" data-client-works="' +
        esc(client.id) + '" aria-expanded="' + Boolean(open) + '" aria-controls="clientWorks">Empreendimentos ' +
        '<span class="filter-count">' + works.length + '</span><span class="client-chevron" aria-hidden="true"></span></button></div>' +
        '<ul class="client-works" id="clientWorks"' + (open ? "" : " hidden") + '>' +
        works.map(project => renderClientWork(project, latest.get(String(project.chave || "").trim().toUpperCase()), client)).join("") +
        '</ul>' : '<p class="admin-sub">Sem empreendimentos vinculados.</p>');
  }

  function renderClients(section) {
    const clients = S.getClients().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    const projects = Map.groupBy(S.getProjects(), p => p.clientId);
    const latest = S.latestBriefingsByKey(S.getSubmissions());
    const previous = document.querySelector("#clientSearch");
    const scroll = document.querySelector(".client-list")?.scrollTop || 0;
    const restore = !!document.activeElement?.closest(".client-list");
    if (!previous) searchQuery = "";
    let id = "";
    if (section && section !== "cadastro") {
      try { id = decodeURIComponent(section); } catch { id = section; }
    }
    let selected = clients.find(c => c.id === id);
    const records = clients.map(client => ({
      client, works: projects.get(client.id) || [],
      text: searchText([client.nome, client.contato, client.email, client.telefone].join(" "))
    }));

    function matches() {
      const terms = searchText(searchQuery).trim().split(/\s+/).filter(Boolean);
      const includes = text => terms.every(term => text.includes(term));
      return records.flatMap(record => {
        if (includes(record.text)) return [record];
        const works = record.works.filter(p => includes(record.text + " " + searchText([p.empreendimento, p.chave].join(" "))));
        return works.length ? [{ client: record.client, works }] : [];
      });
    }

    function bind(mount, ctx) {
      bindClients(mount, ctx);
      const input = mount.querySelector("#clientSearch");
      const list = mount.querySelector(".client-list");
      const profile = mount.querySelector(".client-profile");
      const toggle = mount.querySelector(".directory-switch");
      const empty = mount.querySelector("#clientEmpty");
      function reveal() {
        const active = list.querySelector("[aria-current]");
        if (!active || !list.clientHeight) return;
        const offset = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
        if (offset < 0 || offset + active.offsetHeight > list.clientHeight) list.scrollTop += offset - list.clientHeight / 2;
      }
      function update(initial) {
        let rows = matches();
        if (initial && searchQuery && selected && !rows.some(r => r.client === selected)) {
          input.value = searchQuery = "";
          rows = records;
        }
        const current = rows.find(r => r.client === selected) || (initial && id && !selected ? null : rows[0]);
        if (!initial && current && current.client !== selected) {
          selected = current.client;
          history.replaceState(history.state, "", "#/clientes/" + encodeURIComponent(selected.id));
          document.title = selected.nome + " · Clientes · Painel Escala";
        }
        list.innerHTML = rows.map(({ client, works }) => {
          const parts = client.nome.trim().split(/\s+/);
          const initials = (parts[0].slice(0, 1) + (parts.length > 1 ? parts.at(-1)[0] : "")).toUpperCase();
          return '<li><a href="#/clientes/' + esc(encodeURIComponent(client.id)) + '"' +
            (current?.client === client ? ' aria-current="page"' : '') +
            '><span class="directory-avatar" aria-hidden="true">' + esc(initials) + '</span><span><strong>' +
            esc(client.nome) + '</strong><small>' + works.length + (works.length === 1 ? " obra" : " obras") + '</small></span></a></li>';
        }).join("");
        empty.hidden = !!rows.length;
        profile.innerHTML = current ? renderProfile(current.client, current.works, latest) :
          '<p class="admin-sub">' + (!clients.length ? "Nenhum cliente cadastrado." : rows.length ?
            "Cliente não encontrado. Selecione outro cliente." : "Nenhum cliente ou empreendimento encontrado.") + '</p>';
        if (initial) list.scrollTop = scroll;
        reveal();
      }
      update(true);
      if (restore) (list.clientHeight ? list.querySelector("[aria-current]") : toggle)?.focus({ preventScroll: true });
      input.oninput = () => { searchQuery = input.value; update(false); };
      function switchList(open) {
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "Fechar lista" : "Trocar cliente";
        if (open) { reveal(); input.focus(); }
        else toggle.focus();
      }
      toggle.onclick = () => switchList(toggle.getAttribute("aria-expanded") !== "true");
      list.onclick = event => {
        if (event.target.closest("a") && toggle.getAttribute("aria-expanded") === "true" && !event.ctrlKey && !event.metaKey) switchList(false);
      };
      mount.querySelector(".directory-sidebar").onkeydown = event => {
        if (event.key === "Escape" && !input.value && toggle.getAttribute("aria-expanded") === "true") switchList(false);
      };
    }
    return {
      title: selected ? selected.nome + " · Clientes" : "Clientes",
      section: { bind },
      html: '<div class="directory-layout"><aside class="directory-sidebar"><div class="directory-heading">' +
        '<h1 class="admin-title">Clientes</h1><span class="filter-count">' + clients.length + '</span>' +
        '<button type="button" class="directory-switch" aria-expanded="false" aria-controls="clientRoster">Trocar cliente</button>' +
        '<button type="button" class="directory-add" id="btnNewClient" aria-label="Novo cliente" title="Novo cliente">+</button></div>' +
        '<div class="directory-roster" id="clientRoster"><input class="input directory-search" type="search" id="clientSearch" ' +
        'aria-label="Buscar cliente, contato, obra ou chave" placeholder="Buscar cliente, obra ou chave" value="' + esc(searchQuery) + '">' +
        '<ul class="client-list directory-list" aria-label="Clientes cadastrados"></ul>' +
        '<p id="clientEmpty" role="status" class="admin-sub" hidden>Nenhum resultado.</p></div></aside>' +
        '<section class="client-profile" aria-label="Ficha do cliente"></section></div>'
    };
  }

  function bindClients(mount, ctx) {
    mount.querySelector("#btnNewClient").addEventListener("click", function () { openClientDialog(ctx); });
    const results = mount.querySelector(".client-profile");
    results.addEventListener("click", function (event) {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-client-works")) {
        const list = document.getElementById(button.getAttribute("aria-controls"));
        list.hidden = !list.hidden;
        button.setAttribute("aria-expanded", String(!list.hidden));
        if (!searchQuery.trim()) {
          if (list.hidden) collapsedWorks.add(button.dataset.clientWorks);
          else collapsedWorks.delete(button.dataset.clientWorks);
        }
      } else if (button.hasAttribute("data-edit-client")) {
        const client = S.findClient(button.dataset.editClient);
        if (client) openClientDialog(ctx, { client: client });
      } else if (button.hasAttribute("data-use-contact")) {
        const briefing = S.getSubmissions().find(function (item) { return item.id === button.dataset.useContact; });
        const client = S.findClient(button.dataset.clientId);
        if (client && briefing) openClientDialog(ctx, { client: client, sourceBriefing: briefing });
      }
    });
  }

  global.EscalaClients = { clientOptions: clientOptions, openDialog: openClientDialog };
  global.EscalaModules = global.EscalaModules || [];
  global.EscalaModules.push({
    id: "clientes",
    order: 5,
    title: "Clientes",
    kicker: "Cadastro",
    description: "Consulte as obras, fichas e contatos de cada cliente.",
    renderPage: renderClients
  });
})(window);
