(function (global) {
  "use strict";

  const S = global.EscalaStore;
  const esc = S.esc;
  const CRITICAL_IDS = {
    chuveiro_eletrico: "Chuveiro elétrico (220V)",
    ac_split_1: "Ar-Condicionado Split 1",
    ac_split_2: "Ar-Condicionado Split 2",
    ac_split_3: "Ar-Condicionado Split 3",
    ac_multisplit: "Ar-Condicionado Multisplit",
    cooktop_eletrico: "Cooktop Elétrico",
    cooktop_inducao: "Cooktop de Indução",
    forno_eletrico: "Forno Elétrico",
    lava_louca_220: "Lava-louças (220V)",
    secadora_220: "Secadora (220V)",
    lava_seca_220: "Lava e Seca (220V)",
    churrasqueira_220: "Churrasqueira Elétrica (220V)",
    hidro_eletrica: "Hidromassagem Elétrica",
    grill_220: "Grill Elétrico (220V)",
    cm_chuveiro_el: "Chuveiro Área Comum",
    cm_ac_split_1: "Ar-Condicionado Área Comum",
    cm_ac_multisplit: "Multisplit Área Comum",
    cm_cooktop_el: "Cooktop Elétrico Área Comum",
    cm_cooktop_ind: "Cooktop Indução Área Comum",
    cm_forno_el: "Forno Elétrico Área Comum",
    cm_sauna: "Sauna",
    cm_lavadora_ind: "Lavadora Industrial",
    cm_secadora_ind: "Secadora Industrial",
    cm_churrasqueira_220: "Churrasqueira 220V Comum",
    cm_grill_220: "Grill 220V Comum",
    cm_esteira: "Esteira Academia",
    cm_chopeira_220: "Chopeira 220V",
    cm_hidro: "Hidro Elétrica Comum",
    cm_ev_charger: "Carregador Veículo Elétrico",
    ac_cassete: "Ar-Condicionado Cassete / Piso-teto",
    boiler: "Aquecedor de água elétrico (boiler)",
    fritadeira: "Fritadeira elétrica",
    chapa: "Chapa elétrica",
    refrig_comercial: "Refrigeração comercial"
  };

  const OTHER_NAMES = {
    cafeteira: "Cafeteira elétrica",
    letreiro: "Letreiro / fachada iluminada",
    rack_ti: "Rack de TI / servidor",
    microondas: "Forno Micro-ondas",
    exaustor: "Exaustor"
  };

  let searchQuery = "";
  let statusFilter = "Todos";
  let activeDetailSub = null;

  function countCriticalLoads(sub) {
    let total = 0;
    (sub.unidades || []).forEach(function (u) {
      Object.keys(u.equipments || {}).forEach(function (id) {
        if (u.equipments[id] && u.equipments[id].enabled && CRITICAL_IDS[id]) total++;
      });
    });
    Object.keys((sub.areaComum && sub.areaComum.equipments) || {}).forEach(function (id) {
      if (sub.areaComum.equipments[id] && sub.areaComum.equipments[id].enabled && CRITICAL_IDS[id]) total++;
    });
    return total;
  }

  function keyOf(sub) {
    return String((sub && sub.acesso && sub.acesso.chave) || "").trim().toUpperCase();
  }

  function latestByKey(subs) {
    const map = {};
    subs.forEach(function (s) {
      const k = keyOf(s);
      if (!k) return;
      if (!map[k] || String(s.geradoEm || "") > String(map[k].geradoEm || "")) map[k] = s;
    });
    return map;
  }

  function subBadges(s) {
    const v = s.voltagem || {};
    const crit = countCriticalLoads(s);
    const configurationBadge = {
      "Manter 220 V": "Tomadas e iluminação em 220 V",
      "Sim": "Tomadas 220 V · Iluminação 127 V",
      "Não": "Outra configuração"
    }[v.confirmacaoEconomica];
    return (
      (v.preferenciaCliente === "220 V" && configurationBadge
        ? '<span class="badge-soft">' + esc(configurationBadge) + '</span>'
        : "") +
      (crit ? '<span class="impact-pill">' + crit + (crit === 1 ? " carga crítica" : " cargas críticas") + "</span>" : "")
    );
  }

  function statusSelect(p) {
    return (
      '<select class="status-select status-' + esc(p.status) + '" data-proj-status="' + esc(p.id) + '" aria-label="Status de ' + esc(p.empreendimento) + '">' +
      ["Aguardando", "Recebido", "Aprovado"]
        .map(function (st) {
          return '<option value="' + st + '"' + (p.status === st ? " selected" : "") + ">" + st + "</option>";
        })
        .join("") +
      "</select>"
    );
  }

  function renderObraRow(p, sub) {
    return (
      '<div class="admin-row">' +
      '<div class="admin-row-main">' +
      '<div class="admin-row-title">' +
      '<span class="key-pill">' + esc(p.chave) + "</span>" +
      '<span class="admin-row-name">' + esc(p.empreendimento) + "</span>" +
      (sub ? subBadges(sub) : "") +
      "</div>" +
      '<div class="admin-row-meta">' +
      "<span>" + esc(p.proprietario || "Sem construtora") + "</span>" +
      (p.cidadeUf ? "<span>" + esc(p.cidadeUf) + "</span>" : "") +
      (p.responsavel ? "<span>Resp.: " + esc(p.responsavel) + "</span>" : "") +
      (sub ? "<span>Briefing em " + esc(S.formatDate(sub.geradoEm)) + "</span>" : "") +
      (p.obs ? "<span>Obs.: " + esc(p.obs) + "</span>" : "") +
      "</div>" +
      "</div>" +
      '<div class="admin-row-actions">' +
      statusSelect(p) +
      (sub
        ? '<button type="button" class="btn-secondary-sm is-strong" data-view-sub="' + esc(sub.id) + '">Ver briefing</button>'
        : '<button type="button" class="btn-secondary-sm" data-copy-link="' + esc(p.id) + '">Copiar link</button>') +
      '<a class="btn-edit-link admin-open-link" href="' + esc(S.buildClientUrl(p)) + '" target="_blank" rel="noopener">Abrir</a>' +
      '<button type="button" class="btn-link-danger" data-del-proj="' + esc(p.id) + '">Excluir</button>' +
      "</div>" +
      "</div>"
    );
  }

  function renderOrphanRow(s, projects) {
    const o = s.obra || {};
    const options = projects
      .map(function (p) {
        return '<option value="' + esc(p.id) + '">' + esc(p.chave + " · " + p.empreendimento) + "</option>";
      })
      .join("");
    return (
      '<div class="admin-row">' +
      '<div class="admin-row-main">' +
      '<div class="admin-row-title">' +
      (keyOf(s) ? '<span class="key-pill is-muted">' + esc(keyOf(s)) + "</span>" : "") +
      '<span class="admin-row-name">' + esc(o.empreendimento || "Empreendimento sem nome") + "</span>" +
      subBadges(s) +
      "</div>" +
      '<div class="admin-row-meta">' +
      "<span>" + esc(o.proprietario || "Construtora não informada") + "</span>" +
      (o.cidadeUf ? "<span>" + esc(o.cidadeUf) + "</span>" : "") +
      "<span>Recebido em " + esc(S.formatDate(s.geradoEm)) + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="admin-row-actions">' +
      '<button type="button" class="btn-secondary-sm is-strong" data-view-sub="' + esc(s.id) + '">Ver briefing</button>' +
      '<button type="button" class="btn-secondary-sm" data-create-from="' + esc(s.id) + '">Criar obra</button>' +
      (options
        ? '<select class="status-select link-select" data-link-sub="' + esc(s.id) + '" aria-label="Vincular a uma obra">' +
          '<option value="">Vincular a…</option>' + options + "</select>"
        : "") +
      '<button type="button" class="btn-link-danger" data-del-sub="' + esc(s.id) + '">Excluir</button>' +
      "</div>" +
      "</div>"
    );
  }

  function renderObras() {
    const projects = S.getProjects();
    const subs = S.getSubmissions();
    const byKey = latestByKey(subs);
    const knownKeys = {};
    projects.forEach(function (p) { knownKeys[String(p.chave || "").toUpperCase()] = true; });
    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter(function (p) {
      const matchStatus = statusFilter === "Todos" || p.status === statusFilter;
      const hay = [p.chave, p.proprietario, p.empreendimento, p.cidadeUf, p.responsavel].join(" ").toLowerCase();
      return matchStatus && (!q || hay.indexOf(q) !== -1);
    });

    const orphans = subs.filter(function (s) {
      if (knownKeys[keyOf(s)]) return false;
      if (statusFilter !== "Todos" && statusFilter !== "Recebido") return false;
      const o = s.obra || {};
      const hay = [keyOf(s), o.proprietario, o.empreendimento, o.cidadeUf].join(" ").toLowerCase();
      return !q || hay.indexOf(q) !== -1;
    });

    const orphanHtml = orphans.length
      ? '<div class="orphan-block">' +
        '<h2 class="section-label">Sem obra vinculada <span class="filter-count">' + orphans.length + "</span></h2>" +
        '<p class="orphan-hint">Briefings enviados sem chave ou com uma chave que não está cadastrada. Vincule a uma obra ou crie uma obra a partir dele.</p>' +
        '<div class="admin-list">' + orphans.map(function (s) { return renderOrphanRow(s, projects); }).join("") + "</div>" +
        "</div>"
      : "";

    const rowsHtml = filtered.length
      ? filtered.map(function (p) { return renderObraRow(p, byKey[String(p.chave || "").toUpperCase()]); }).join("")
      : '<div class="admin-empty">Nenhuma obra encontrada com este filtro.</div>';

    return (
      '<div class="admin-toolbar">' +
      '<input type="search" class="input admin-search" id="projSearch" placeholder="Buscar obra ou chave..." value="' + esc(searchQuery) + '" />' +
      '<div class="segmented admin-filter">' +
      ["Todos", "Aguardando", "Recebido", "Aprovado"]
        .map(function (st) {
          const n = st === "Todos" ? projects.length : projects.filter(function (p) { return p.status === st; }).length;
          return '<button type="button" class="' + (statusFilter === st ? "active" : "") + '" data-status-filter="' + st + '">' + st + ' <span class="filter-count">' + n + "</span></button>";
        })
        .join("") +
      "</div>" +
      '<div class="toolbar-actions">' +
      '<label class="btn-secondary btn-compact file-btn-wrap">Importar .JSON<input type="file" id="importJsonInput" accept=".json,application/json" /></label>' +
      '<button type="button" class="btn-primary btn-compact" id="btnOpenNewProj">+ Nova obra</button>' +
      "</div>" +
      "</div>" +
      orphanHtml +
      (orphanHtml ? '<h2 class="section-label">Obras</h2>' : "") +
      '<div class="admin-list">' + rowsHtml + "</div>"
    );
  }

  function openSubmissionDetail(sub, ctx) {
    activeDetailSub = sub;
    const o = sub.obra || {};
    const v = sub.voltagem || {};
    const c = sub.areaComum || {};
    const detailModal = document.getElementById("detailModal");
    const detailKicker = document.getElementById("detailKicker");
    const detailTitle = document.getElementById("detailTitle");
    const detailBody = document.getElementById("detailBody");
    if (!detailModal || !detailBody) return;

    if (detailKicker) detailKicker.textContent = (sub.acesso && sub.acesso.chave ? sub.acesso.chave + " · " : "") + S.formatDate(sub.geradoEm);
    if (detailTitle) detailTitle.textContent = o.empreendimento || "Detalhes do Briefing";

    const unitBlocks = (sub.unidades || [])
      .map(function (u) {
        const eqs = Object.keys(u.equipments || {}).filter(function (id) {
          return u.equipments[id] && u.equipments[id].enabled;
        });
        const chips = eqs
          .map(function (id) {
            const item = u.equipments[id];
            const label = (CRITICAL_IDS[id] || OTHER_NAMES[id] || id) + (item.qty ? " · " + item.qty + "x" : "") + (item.model && item.model !== "-" ? " · " + item.model : "");
            return '<span class="summary-chip' + (CRITICAL_IDS[id] ? " impact" : "") + '">' + esc(label) + "</span>";
          })
          .join("");
        return (
          '<div style="margin-bottom:14px">' +
          '<div class="summary-v" style="font-weight:600;margin-bottom:6px">' +
          esc((u.name || "Tipo") + " · " + (u.kind || "Apartamento") + " · " + (u.qty || "0") + " unid. · " + (u.kind === "Casa" ? "construída " + (u.area || "—") + " m² · lote " + (u.areaLote || "—") + " m²" : (u.area || "—") + " m²")) +
          "</div>" +
          (chips ? '<div class="summary-chips">' + chips + "</div>" : '<span class="summary-k">Sem equipamentos marcados.</span>') +
          "</div>"
        );
      })
      .join("");

    function equipChips(map) {
      return Object.keys(map || {})
        .filter(function (id) {
          return map[id] && map[id].enabled;
        })
        .map(function (id) {
          const item = map[id];
          const label = (CRITICAL_IDS[id] || OTHER_NAMES[id] || id) + (item.qty ? " · " + item.qty + "x" : "") + (item.model && item.model !== "-" ? " · " + item.model : "");
          return '<span class="summary-chip' + (CRITICAL_IDS[id] ? " impact" : "") + '">' + esc(label) + "</span>";
        })
        .join("");
    }
    const commonChips = equipChips(c.equipments);
    const anexos = Array.isArray(c.anexosLista) ? c.anexosLista : [];
    function areaBlock(title, chips) {
      return (
        '<div style="margin-top:12px"><div class="summary-v" style="font-weight:600;margin-bottom:6px">' + esc(title) + "</div>" +
        (chips ? '<div class="summary-chips">' + chips + "</div>" : '<span class="summary-k">Sem equipamentos marcados.</span>') +
        "</div>"
      );
    }
    const areaBlocks = anexos.length
      ? areaBlock("Áreas comuns", commonChips) +
        anexos
          .map(function (a, i) {
            return areaBlock(String(a.nome || "").trim() || "Anexo " + (i + 1), equipChips(a.equipments));
          })
          .join("")
      : commonChips
      ? '<div class="summary-chips" style="margin-top:10px">' + commonChips + "</div>"
      : "";

    detailBody.innerHTML =
      '<div class="summary-block" style="padding-top:0;border-top:0">' +
      '<h3 class="summary-title" style="margin-bottom:10px">01 · Obra e Localização</h3>' +
      '<div class="summary-grid">' +
      '<div class="summary-item"><span class="summary-k">Construtora</span><span class="summary-v">' + esc(o.proprietario || "—") + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Tipo de construção</span><span class="summary-v">' + esc(S.normalizaTipo(o.tipoConstrucao) || "—") + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Padrão / Resp.</span><span class="summary-v">' + esc([o.padrao, o.responsavel].filter(Boolean).join(" · ") || "—") + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Contato / E-mail</span><span class="summary-v">' + esc([o.responsavelTelefone, o.responsavelEmail].filter(Boolean).join(" · ") || "—") + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Cidade / CEP</span><span class="summary-v">' + esc([o.cidadeUf, o.cep].filter(Boolean).join(" · ") || "—") + "</span></div>" +
      S.porteResumo(o)
        .map(function (r) {
          return '<div class="summary-item"><span class="summary-k">' + esc(r[0]) + '</span><span class="summary-v">' + esc(r[1]) + "</span></div>";
        })
        .join("") +
      '<div class="summary-item"><span class="summary-k">Faseado</span><span class="summary-v">' + esc(o.faseado || "Não") + "</span></div>" +
      '<div class="summary-item full"><span class="summary-k">Endereço / KMZ</span><span class="summary-v">' + esc((o.endereco || "—") + " · KMZ: " + (o.kmz ? o.kmz.name : "Não anexado")) + "</span></div>" +
      '<div class="summary-item full"><span class="summary-k">Arquitetura</span><span class="summary-v">' +
      esc(Array.isArray(o.arquitetura) && o.arquitetura.length ? o.arquitetura.map(function (f) { return f.name; }).join(", ") : "Nenhum arquivo anexado") +
      "</span></div>" +
      "</div>" +
      "</div>" +
      '<div class="summary-block">' +
      '<h3 class="summary-title" style="margin-bottom:10px">02 · Tensão e Diretriz</h3>' +
      '<div class="summary-grid">' +
      '<div class="summary-item"><span class="summary-k">Cidade / Preferência</span><span class="summary-v">' + esc((v.cidadeTensao || "—") + (v.concessionaria ? " (" + v.concessionaria + ")" : "") + " · " + (v.preferenciaCliente || "—")) + "</span></div>" +
      (v.preferenciaCliente === "220 V"
        ? '<div class="summary-item"><span class="summary-k">Configuração escolhida</span><span class="summary-v">' + esc(S.configuracaoTensaoResumo(v)) + "</span></div>"
        : "") +
      "</div>" +
      "</div>" +
      '<div class="summary-block">' +
      '<h3 class="summary-title" style="margin-bottom:10px">03 · Unidades</h3>' +
      unitBlocks +
      "</div>" +
      '<div class="summary-block">' +
      '<h3 class="summary-title" style="margin-bottom:10px">04 · Área Comum e Sistemas</h3>' +
      '<div class="summary-grid">' +
      S.areaComumResumo(o, c)
        .map(function (r) {
          return '<div class="summary-item"><span class="summary-k">' + esc(r[0]) + '</span><span class="summary-v">' + esc(r[1]) + "</span></div>";
        })
        .join("") +
      "</div>" +
      areaBlocks +
      (sub.observacoesFinais ? '<div class="disclosure" style="margin-top:14px"><strong>Observações finais:</strong> ' + esc(sub.observacoesFinais) + "</div>" : "") +
      '<div class="export-actions">' +
      '<button type="button" class="btn-primary" id="btnDetailPrint">Imprimir / PDF</button>' +
      '<button type="button" class="btn-secondary" id="btnDetailJson">Baixar JSON</button>' +
      "</div>" +
      "</div>";

    detailModal.hidden = false;

    const btnDetailPrint = document.getElementById("btnDetailPrint");
    if (btnDetailPrint) btnDetailPrint.addEventListener("click", function () { global.print(); });

    const btnDetailJson = document.getElementById("btnDetailJson");
    if (btnDetailJson) {
      btnDetailJson.addEventListener("click", function () {
        ctx.downloadJson(activeDetailSub, ((o.empreendimento || "briefing").toLowerCase().replace(/[^a-z0-9]+/g, "-")) + ".json");
      });
    }
  }

  function markProjectReceived(chave, at) {
    const target = String(chave || "").toUpperCase();
    const list = S.getProjects();
    list.forEach(function (p) {
      if (String(p.chave || "").toUpperCase() === target && p.status === "Aguardando") {
        p.status = "Recebido";
        p.updatedAt = at || new Date().toISOString();
      }
    });
    S.saveProjects(list);
  }

  function setSubKey(subId, chave) {
    const subs = S.getSubmissions();
    let found = null;
    subs.forEach(function (s) {
      if (s.id === subId) {
        s.acesso = Object.assign({}, s.acesso || {}, { chave: chave });
        found = s;
      }
    });
    S.saveSubmissions(subs);
    return found;
  }

  function bindObras(mount, ctx) {
    const btnOpenNewProj = document.getElementById("btnOpenNewProj");
    if (btnOpenNewProj) {
      btnOpenNewProj.addEventListener("click", function () {
        ctx.openNewProjectModal();
      });
    }

    const projSearch = document.getElementById("projSearch");
    if (projSearch) {
      projSearch.addEventListener("input", function () {
        searchQuery = projSearch.value;
        ctx.render();
        const el = document.getElementById("projSearch");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    mount.querySelectorAll("[data-status-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        statusFilter = btn.dataset.statusFilter;
        ctx.render();
      });
    });

    mount.querySelectorAll("[data-proj-status]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        const list = S.getProjects();
        list.forEach(function (p) {
          if (p.id === sel.dataset.projStatus) {
            p.status = sel.value;
            p.updatedAt = new Date().toISOString();
          }
        });
        S.saveProjects(list);
        ctx.toast("Status atualizado para " + sel.value);
        ctx.render();
      });
    });

    mount.querySelectorAll("[data-copy-link]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const proj = S.getProjects().find(function (p) { return p.id === btn.dataset.copyLink; });
        if (proj) ctx.copyText(S.buildClientUrl(proj), "Link do cliente copiado!");
      });
    });

    mount.querySelectorAll("[data-del-proj]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!global.confirm("Remover esta obra? Se ela tiver briefing, ele continua salvo em \"Sem obra vinculada\".")) return;
        S.saveProjects(S.getProjects().filter(function (p) { return p.id !== btn.dataset.delProj; }));
        ctx.render();
      });
    });

    mount.querySelectorAll("[data-view-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const sub = S.getSubmissions().find(function (s) { return s.id === btn.dataset.viewSub; });
        if (sub) openSubmissionDetail(sub, ctx);
      });
    });

    mount.querySelectorAll("[data-del-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!global.confirm("Excluir este briefing recebido?")) return;
        S.saveSubmissions(S.getSubmissions().filter(function (s) { return s.id !== btn.dataset.delSub; }));
        ctx.render();
      });
    });

    mount.querySelectorAll("[data-link-sub]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        if (!sel.value) return;
        const proj = S.getProjects().find(function (p) { return p.id === sel.value; });
        if (!proj) return;
        const sub = setSubKey(sel.dataset.linkSub, proj.chave);
        markProjectReceived(proj.chave, sub && sub.geradoEm);
        ctx.toast("Briefing vinculado a " + proj.chave + ".");
        ctx.render();
      });
    });

    mount.querySelectorAll("[data-create-from]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const sub = S.getSubmissions().find(function (s) { return s.id === btn.dataset.createFrom; });
        if (!sub) return;
        const o = sub.obra || {};
        const chave = keyOf(sub) || S.nextProjectKey();
        const list = S.getProjects();
        list.unshift({
          id: "proj_" + Date.now(),
          chave: chave,
          proprietario: o.proprietario || "",
          empreendimento: o.empreendimento || "Obra sem nome",
          cidadeUf: o.cidadeUf || "",
          responsavel: "",
          status: "Recebido",
          obs: "Criada a partir do briefing recebido.",
          updatedAt: new Date().toISOString()
        });
        S.saveProjects(list);
        setSubKey(sub.id, chave);
        ctx.toast("Obra " + chave + " criada.");
        ctx.render();
      });
    });

    const importJsonInput = document.getElementById("importJsonInput");
    if (importJsonInput) {
      importJsonInput.addEventListener("change", function () {
        const file = importJsonInput.files && importJsonInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            const parsed = JSON.parse(String(reader.result || "{}"));
            if (!parsed || !parsed.obra) throw new Error("Formato inválido");
            parsed.id = parsed.id || "SUB-" + Date.now();
            parsed.geradoEm = parsed.geradoEm || new Date().toISOString();
            const list = S.getSubmissions();
            list.unshift(parsed);
            S.saveSubmissions(list);
            if (keyOf(parsed)) markProjectReceived(keyOf(parsed), parsed.geradoEm);
            ctx.toast("Briefing importado com sucesso!");
            ctx.render();
          } catch (_) {
            ctx.toast("Arquivo JSON inválido.");
          }
        };
        reader.readAsText(file);
      });
    }
  }

  function stat() {
    const projects = S.getProjects();
    const waiting = projects.filter(function (p) { return p.status === "Aguardando"; }).length;
    const received = projects.filter(function (p) { return p.status === "Recebido"; }).length;
    return {
      value: projects.length,
      label: projects.length === 1 ? "obra cadastrada" : "obras cadastradas",
      detail: waiting + " aguardando cliente · " + received + " para revisar"
    };
  }

  function activity() {
    const items = [];
    S.getSubmissions().forEach(function (s) {
      items.push({
        at: s.geradoEm,
        text: "Briefing recebido · " + ((s.obra && s.obra.empreendimento) || "Sem nome"),
        route: "briefing"
      });
    });
    S.getProjects().forEach(function (p) {
      items.push({
        at: p.updatedAt,
        text: "Obra " + p.chave + " · " + p.empreendimento + " · " + p.status,
        route: "briefing"
      });
    });
    return items;
  }

  global.EscalaModules = global.EscalaModules || [];
  global.EscalaModules.push({
    id: "briefing",
    order: 10,
    title: "Briefing Elétrico",
    kicker: "Clientes",
    description: "Chaves das obras, links para o cliente e fichas recebidas.",
    stat: stat,
    activity: activity,
    sections: [{ id: "obras", label: "Obras", render: renderObras, bind: bindObras }]
  });
})(window);
