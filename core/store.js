(function (global) {
  "use strict";

  const KEYS = {
    projects: "escala_briefing_projects_v1",
    submissions: "escala_briefing_submissions_v1",
    flags: "escala_feature_flags_v1"
  };

  const DEMO_PROJECTS = [
    {
      id: "proj_demo_1",
      chave: "ESC-DEMO",
      proprietario: "Construtora Exemplo",
      empreendimento: "Residencial Parque Horizonte",
      cidadeUf: "Ribeirão Preto / SP",
      responsavel: "Adriano Oliveira",
      status: "Aguardando",
      obs: "Chave de demonstração para testes internos.",
      updatedAt: "2026-12-07T10:00:00.000Z"
    },
    {
      id: "proj_demo_2",
      chave: "ESC-2026-02",
      proprietario: "Bild Desenvolvimento",
      empreendimento: "Edifício Jorge Tibiriçá",
      cidadeUf: "Ribeirão Preto / SP",
      responsavel: "Marina Navarro",
      status: "Recebido",
      obs: "Exemplo de obra já respondida.",
      updatedAt: "2026-12-07T10:30:00.000Z"
    }
  ];

  const DEMO_SUBMISSIONS = [
    {
      id: "SUB-DEMO-1",
      geradoEm: "2026-12-07T10:30:00.000Z",
      versaoModelo: "FichaBriefing-EL-V06-Web",
      acesso: { chave: "ESC-2026-02", confirmado: true },
      obra: {
        proprietario: "Bild Desenvolvimento",
        empreendimento: "Edifício Jorge Tibiriçá",
        padrao: "Alto",
        responsavel: "Eng. Carlos Mendes",
        cep: "14015-040",
        cidadeUf: "Ribeirão Preto / SP",
        endereco: "Rua Jorge Tibiriçá, 840 — Centro",
        numTorres: "2",
        numPavimentos: "18",
        faseado: "Não",
        fasesDetalhes: "",
        kmz: { name: "jorge-tibirica-implantacao.kmz", size: 248320 }
      },
      voltagem: {
        cidadeTensao: "127 / 220 V",
        cidadeTensaoOutra: "",
        preferenciaCliente: "Misto (220 V + 127 V)",
        confirmacaoEconomica: "Sim",
        justificativaCliente: ""
      },
      unidades: [
        {
          name: "Tipo 1",
          kind: "Apartamento",
          qty: "72",
          area: "94",
          equipments: {
            chuveiro_eletrico: { enabled: true, qty: "2", model: "6.800W" },
            ac_multisplit: { enabled: true, qty: "1", model: "27.000 BTU/h" },
            cooktop_inducao: { enabled: true, qty: "1", model: "4 Bocas" }
          }
        }
      ],
      areaComum: {
        equipments: {
          cm_ev_charger: { enabled: true, qty: "4", model: "Wallbox 7,4kW" },
          cm_sauna: { enabled: true, qty: "1", model: "15m³" }
        },
        medicaoBusway: "Sim",
        medicaoGas: "Sim",
        cftvProjeto: "Não",
        cftvPreverPontos: "Sim",
        cftvAmbientes: "Portaria, garagens, elevadores e lazer",
        gerador: "Sim",
        geradorLocal: "Subsolo 1",
        geradorCargas: "Elevadores, bombas, portões e portaria",
        dafee: "Sim",
        tomadasHall: "220 V",
        tomadasImplantacao: "127 V",
        alarmePerimetral: "Sim",
        garagemAcionamento: "Sensor de presença",
        portariaFacial: "Sim",
        portariaBiometria: "Não",
        spdaAterramento: "Ferragens da fundação",
        spdaDescidas: "Ferro embutido na estrutura",
        fotovoltaico: "Sim"
      },
      observacoesFinais: "Prever infraestrutura seca para carregadores extras no subsolo 2."
    }
  ];


  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_) {
      return iso;
    }
  }

  function encodeKeyPayload(obj) {
    const json = JSON.stringify(obj);
    let bin = "";
    if (typeof TextEncoder !== "undefined") {
      const bytes = new TextEncoder().encode(json);
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    } else {
      bin = unescape(encodeURIComponent(json));
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeKeyPayload(raw) {
    if (!raw) return null;
    try {
      const b64 = raw.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((raw.length + 3) % 4);
      const bin = atob(b64);
      let json = "";
      if (typeof TextDecoder !== "undefined") {
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        json = new TextDecoder().decode(bytes);
      } else {
        json = decodeURIComponent(escape(bin));
      }
      const data = JSON.parse(json);
      if (!data || (!data.c && !data.chave && !data.e && !data.empreendimento)) return null;
      return {
        chave: String(data.c || data.chave || "").trim().toUpperCase(),
        proprietario: String(data.p || data.proprietario || "").trim(),
        empreendimento: String(data.e || data.empreendimento || "").trim(),
        cidadeUf: String(data.u || data.cidadeUf || "").trim()
      };
    } catch (_) {
      return null;
    }
  }

  function getSiteRoot() {
    const clean = global.location.href.split("?")[0].split("#")[0];
    return clean
      .replace(/\/briefing\/(?:index\.html)?$/i, "/")
      .replace(/\/(?:index|admin)\.html$/i, "/");
  }

  function buildClientUrl(proj) {
    const root = getSiteRoot();
    const isFile = global.location.protocol === "file:";
    const target = isFile ? root + "briefing/index.html" : root + "briefing/";
    const token = encodeKeyPayload({
      c: proj.chave || "",
      p: proj.proprietario || "",
      e: proj.empreendimento || "",
      u: proj.cidadeUf || ""
    });
    return target + "?k=" + token;
  }

  function loadList(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) {
        global.localStorage.setItem(key, JSON.stringify(fallback));
        return JSON.parse(JSON.stringify(fallback));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveList(key, list) {
    try {
      global.localStorage.setItem(key, JSON.stringify(list));
    } catch (_) {
      /* ignore quota errors */
    }
  }

  function getProjects() {
    return loadList(KEYS.projects, DEMO_PROJECTS);
  }

  function saveProjects(list) {
    saveList(KEYS.projects, list);
  }

  function findProjectByKey(chave) {
    const upper = String(chave || "").trim().toUpperCase();
    if (!upper) return null;
    return getProjects().find(function (p) {
      return p && String(p.chave || "").toUpperCase() === upper;
    }) || null;
  }

  function nextProjectKey() {
    const used = getProjects().map(function (p) { return String(p.chave || "").toUpperCase(); });
    const year = new Date().getFullYear();
    let n = used.length + 1;
    while (used.indexOf("ESC-" + year + "-" + String(n).padStart(2, "0")) !== -1) n++;
    return "ESC-" + year + "-" + String(n).padStart(2, "0");
  }

  function getSubmissions() {
    return loadList(KEYS.submissions, DEMO_SUBMISSIONS);
  }

  function saveSubmissions(list) {
    saveList(KEYS.submissions, list);
  }

  function addSubmission(payload) {
    const list = getSubmissions();
    list.unshift(payload);
    saveSubmissions(list);
    if (payload.acesso && payload.acesso.chave) {
      const targetKey = String(payload.acesso.chave).toUpperCase();
      const projects = getProjects();
      projects.forEach(function (p) {
        if (p && String(p.chave || "").toUpperCase() === targetKey) {
          p.status = "Recebido";
          p.updatedAt = payload.geradoEm;
        }
      });
      saveProjects(projects);
    }
  }

  function getFlags() {
    try {
      const parsed = JSON.parse(global.localStorage.getItem(KEYS.flags) || "{}");
      return { privateMode: Boolean(parsed && parsed.privateMode) };
    } catch (_) {
      return { privateMode: false };
    }
  }

  function setFlag(name, value) {
    const flags = getFlags();
    flags[name] = Boolean(value);
    try {
      global.localStorage.setItem(KEYS.flags, JSON.stringify(flags));
    } catch (_) {
      /* ignore */
    }
    return flags;
  }

  function exportFullBackup() {
    return {
      exportedAt: new Date().toISOString(),
      projects: getProjects(),
      submissions: getSubmissions()
    };
  }

  function importFullBackup(parsed) {
    if (!parsed || typeof parsed !== "object") return false;
    if (Array.isArray(parsed.projects)) saveProjects(parsed.projects);
    if (Array.isArray(parsed.submissions)) saveSubmissions(parsed.submissions);
    return true;
  }

  function restoreDemos() {
    saveProjects(JSON.parse(JSON.stringify(DEMO_PROJECTS)));
    saveSubmissions(JSON.parse(JSON.stringify(DEMO_SUBMISSIONS)));
  }

  global.EscalaStore = {
    KEYS: KEYS,
    esc: esc,
    formatDate: formatDate,
    encodeKeyPayload: encodeKeyPayload,
    decodeKeyPayload: decodeKeyPayload,
    buildClientUrl: buildClientUrl,
    getProjects: getProjects,
    saveProjects: saveProjects,
    findProjectByKey: findProjectByKey,
    nextProjectKey: nextProjectKey,
    getSubmissions: getSubmissions,
    saveSubmissions: saveSubmissions,
    addSubmission: addSubmission,
    loadList: loadList,
    saveList: saveList,
    getFlags: getFlags,
    setFlag: setFlag,
    exportFullBackup: exportFullBackup,
    importFullBackup: importFullBackup,
    restoreDemos: restoreDemos
  };
})(window);
