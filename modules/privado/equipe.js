import { phaseKey, phaseName, projectStages, stageFor } from './gantt-fases.js?v=20261211-15';

const store = window.EscalaStore;
const team = window.EscalaEquipe;
const links = window.EscalaGanttVinculos;
const esc = store.esc;
const statusLabels = { all: 'Todas', open: 'Em aberto', late: 'Em atraso', done: 'Concluídas' };
const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC'
});
const dayMs = 86_400_000;
const daysFormat = new Intl.NumberFormat('pt-BR', {
  style: 'unit', unit: 'day', unitDisplay: 'long', maximumFractionDigits: 1
});

function initials(name) {
  const words = name.trim().split(/\s+/);
  return esc((words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase());
}

function renderDirectory(assigned, people, current) {
  const entries = people.map(person => {
    const active = current?.id === person.id;
    return '<li><a href="#/equipe/' + esc(encodeURIComponent(person.id)) + '"' +
      (active ? ' aria-current="page"' : '') + '><span class="equipe-avatar directory-avatar" aria-hidden="true">' +
      initials(person.name) + '</span><span><strong>' + esc(person.name) + '</strong><small>' +
      taskCount(assigned.get(person.id)?.length || 0) + '</small></span></a></li>';
  }).join('');
  return '<aside class="equipe-directory directory-sidebar"><div class="equipe-heading directory-heading">' +
    '<h1 class="admin-title">Equipe</h1><span class="filter-count">' + people.length + '</span>' +
    '<button type="button" id="equipeSwitch" class="directory-switch" aria-expanded="false" aria-controls="equipeRoster">Trocar pessoa</button>' +
    '<button type="button" id="equipeAdd" class="directory-add" aria-label="Adicionar pessoa" title="Adicionar pessoa" aria-expanded="false" aria-controls="equipeForm">+</button></div>' +
    '<form class="equipe-form" id="equipeForm" hidden>' +
    '<label class="field">Nome da pessoa<input class="input" name="person" maxlength="100" required></label>' +
    '<button class="btn-primary btn-compact" type="submit">Adicionar pessoa</button>' +
    '<p id="equipeFeedback" role="status"></p></form>' +
    '<div id="equipeRoster" class="directory-roster"><input class="input directory-search" type="search" id="equipeSearch" aria-label="Buscar na equipe" placeholder="Buscar na equipe">' +
    '<ul class="equipe-list directory-list" aria-label="Pessoas cadastradas">' + entries + '</ul>' +
    '<p class="admin-sub" id="equipeEmpty" role="status" hidden>Nenhuma pessoa encontrada.</p></div></aside>';
}

function renderBirthday(person) {
  const birthdays = window.EscalaAniversario;
  if (!birthdays) return '';
  const isToday = birthdays.birthdaysToday().some(member => member.id === person.id);
  return '<div class="equipe-person-data"><label class="equipe-bday">Aniversário' +
    '<input class="input" data-bday="' + esc(person.id) + '" value="' + esc(birthdays.formatBirthday(person.aniversario)) +
    '" placeholder="dd/mm" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Aniversário (dia/mês)"></label>' +
    (isToday ? '<span class="equipe-bday-today">Aniversário hoje 🎂</span>' : '') + '</div>';
}

function taskCount(count) {
  return count + (count === 1 ? ' tarefa' : ' tarefas');
}

function taskStatus(task, today) {
  if (task.done || Number(task.pct) >= 100) return 'done';
  return task.due && task.due < today ? 'late' : 'open';
}

function calendarDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
    ? time / dayMs
    : NaN;
}

function renderDay(day) {
  const date = new Date(day * dayMs);
  const label = dateFormat.formatToParts(date)
    .filter(part => part.type !== 'literal').map(part => part.value.replace('.', '')).join('/');
  return '<time datetime="' + date.toISOString().slice(0, 10) + '">' + esc(label) + '</time>';
}

function isExecutionTask(task, index, parents) {
  if (parents.has(task.uid) || task.ganttPhase) return false;
  const branch = links.ancestry(index, task).find(node => node.sec);
  const section = phaseKey(branch?.name || '');
  return section !== 'template' && !section.startsWith('ausencias');
}

function completionPeriod(task) {
  const start = calendarDay(task.start);
  const end = calendarDay(task.comp_at);
  return end >= start ? { start, end, days: end - start } : null;
}

function formatDuration(days) {
  return days === 0 ? 'No mesmo dia' : daysFormat.format(days);
}

function renderIndicators(execution, done, measured) {
  const late = execution.filter(row => row.status === 'late').length;
  const average = measured.length
    ? measured.reduce((sum, row) => sum + row.period.days, 0) / measured.length
    : null;
  const duration = average === null ? 'Sem dados' : formatDuration(average);
  const sample = measured.length
    ? measured.length + ' de ' + done.length + ' conclusões na amostra'
    : 'Nenhuma conclusão com datas válidas';

  return '<section class="equipe-indicators" aria-label="Indicadores do Gantt"><dl class="equipe-metrics">' +
    '<div class="equipe-metric equipe-metric-time"><dt>Tempo médio até concluir</dt><dd>' + duration +
    '</dd><dd class="equipe-metric-sample">' + sample + '</dd></div>' +
    '<div class="equipe-metric"><dt>Concluídas</dt><dd>' + done.length + '</dd></div>' +
    '<div class="equipe-metric"><dt>Em aberto</dt><dd>' + (execution.length - done.length) + '</dd></div>' +
    '<div class="equipe-metric"><dt>Em atraso</dt><dd>' + late + '</dd></div></dl>' +
    '<p class="equipe-metric-note">A média usa os dias corridos entre o início no Gantt e a conclusão registrada. ' +
    'Os indicadores contam tarefas de execução. A lista de atribuições também inclui fases e ausências.</p></section>';
}

function overlapPeriods(measured) {
  const starts = Map.groupBy(measured, row => row.period.start);
  const ends = Map.groupBy(measured, row => row.period.end + 1);
  const days = [...new Set([...starts.keys(), ...ends.keys()])].sort((a, b) => a - b);
  const active = new Set();
  const periods = [];
  for (let i = 0; i < days.length - 1; i++) {
    const start = days[i];
    for (const row of ends.get(start) || []) active.delete(row);
    for (const row of starts.get(start) || []) active.add(row);
    if (active.size > 1) periods.push({ start, end: days[i + 1] - 1, rows: [...active] });
  }
  return periods.reverse();
}

function renderParallelTasks(measured) {
  const periods = overlapPeriods(measured);
  const count = periods.length + (periods.length === 1 ? ' período' : ' períodos');
  const list = periods.length
    ? '<ul class="equipe-parallel-periods">' + periods.map(({ start, end, rows }) =>
      '<li><div class="equipe-parallel-date">' + renderDay(start) + (start === end ? '' : ' a ' + renderDay(end)) +
      '</div><ul class="equipe-parallel-links">' + rows.map(({ task, project }) =>
        '<li><a class="equipe-task-link" href="' + esc(links.taskUrl(task.uid)) + '">' + esc(task.name) + '</a>' +
        (project ? '<span class="equipe-parallel-context">' + esc(project.empreendimento) + '</span>' : '') + '</li>'
      ).join('') + '</ul></li>'
    ).join('') + '</ul>'
    : '<p class="admin-sub">Nenhuma sobreposição registrada entre as tarefas concluídas.</p>';
  return '<details class="project-phase equipe-parallel"><summary><strong>Tarefas em paralelo</strong>' +
    '<span class="project-phase-status">' + count + '</span><span class="client-chevron" aria-hidden="true"></span>' +
    '</summary><div class="project-phase-body"><p class="equipe-metric-note">' +
    'Cada período reúne tarefas concluídas que tiveram dias em comum no Gantt.</p>' + list + '</div></details>';
}

function workPhase(path, branch, stages, parents) {
  const branchIndex = path.indexOf(branch);
  const node = stageFor(stages, branch.name) ? branch : path[branchIndex + 1];
  if (node) {
    const stage = stageFor(stages, node.name);
    if (stage) return { ...stage, uid: node.uid };
    if (node.ganttPhase || parents.has(node.uid)) return { key: phaseKey(node.name), name: phaseName(node.name), order: stages.length, uid: node.uid };
  }
  return { key: '', name: 'Sem fase definida', order: stages.length + 1 };
}

function groupTasks(rows, index, parents, stages) {
  const groups = new Map();
  for (const row of rows) {
    const { project, projectRoot } = row;
    const path = [...links.ancestry(index, row.task), row.task];
    const parent = path.at(-2);
    const parentGroup = path.at(-3);
    const phase = project ? workPhase(path, projectRoot, stages, parents) : {
      key: parent?.uid || '',
      name: [parentGroup && !parentGroup.sec ? parentGroup.name : '', parent?.name].filter(Boolean).join(' · ') || 'Sem fase definida',
      order: 0,
    };
    const key = project?.id || '';
    if (!groups.has(key)) groups.set(key, { project, phases: new Map() });
    const phases = groups.get(key).phases;
    if (!phases.has(phase.key)) phases.set(phase.key, { ...phase, rows: [] });
    phases.get(phase.key).rows.push({ ...row, phaseTask: phase.uid === row.task.uid });
  }
  const withoutProject = groups.get('');
  groups.delete('');
  return withoutProject ? [...groups.values(), withoutProject] : [...groups.values()];
}

function renderTask({ task, status, phaseTask, execution, period }) {
  const due = calendarDay(task.due);
  const deadline = Number.isFinite(due) ? 'Prazo ' + renderDay(due) : 'Sem prazo';
  const duration = execution && status === 'done'
    ? '<span class="equipe-task-duration">' + (period ? 'Tempo · ' + formatDuration(period.days) : 'Tempo sem registro') + '</span>'
    : '';
  const name = phaseTask ? 'Abrir fase no Gantt' : esc(task.name);
  const label = phaseTask ? ' aria-label="Abrir fase ' + esc(task.name) + ' no Gantt"' : '';
  return '<li class="equipe-task-row"><a class="equipe-task-link" href="' + esc(links.taskUrl(task.uid)) + '"' + label + '>' +
    name + '</a><div class="equipe-task-meta"><span class="equipe-task-due">' + deadline + '</span>' +
    duration + '</div><span class="equipe-task-status" data-state="' + status + '">' +
    (status === 'done' ? 'Concluída' : statusLabels[status]) + '</span></li>';
}

function renderWorkGroups(groups, filter) {
  const cards = groups.map(({ project, phases }) => {
    const visible = [...phases.values()].map(phase => ({
      ...phase, rows: phase.rows.filter(row => filter === 'all' || row.status === filter),
    })).filter(phase => phase.rows.length).sort((a, b) => a.order - b.order);
    if (!visible.length) return '';
    const first = visible.find(phase => phase.rows.some(row => row.status !== 'done')) || visible[0];
    const title = project ? '<span class="key-pill">' + esc(project.chave) + '</span><h2>' +
      esc(project.empreendimento) + '</h2>' : '<h2>Sem empreendimento vinculado</h2>';
    const link = project ? '<a class="btn-secondary-sm is-strong equipe-open-work" href="' +
      esc(links.projectUrl(project.id)) + '">Abrir empreendimento →</a>' : '';
    return '<article class="project-panel equipe-work"><header class="equipe-work-head"><div class="admin-row-title">' +
      title + '</div>' + link + '</header><div class="equipe-work-phases">' + visible.map(phase =>
      '<details class="project-phase equipe-phase"' + (filter !== 'all' || phase === first ? ' open' : '') + '><summary>' +
      '<strong>' + esc(phase.name) + '</strong><span class="project-phase-status">' + taskCount(phase.rows.length) +
      '</span><span class="client-chevron" aria-hidden="true"></span></summary>' +
      '<ul class="equipe-tasks" aria-label="' + esc(phase.name) + '">' + phase.rows.map(renderTask).join('') + '</ul></details>'
    ).join('') + '</div></article>';
  }).join('');
  return cards || '<p class="admin-sub" role="status">Nenhuma tarefa com este status.</p>';
}

function renderDashboard(person, tasks, data, stages) {
  const title = '<header class="module-head equipe-head"><h2>' +
    esc(person.name) + '</h2>' + renderBirthday(person) + '</header>';

  const priority = { late: 0, open: 1, done: 2 };
  const index = new Map(data.tree.map(task => [task.uid, task]));
  const parents = new Set(data.tree.map(task => task.pid));
  const projects = new Map(store.getProjects().map(project => [project.id, project]));
  const rows = tasks.map(task => {
    const status = taskStatus(task, data.today);
    const execution = isExecutionTask(task, index, parents);
    const link = links.projectLink(index, task);
    return {
      task, status, execution,
      project: projects.get(link.id), projectRoot: link.root,
      period: execution && status === 'done' ? completionPeriod(task) : null,
    };
  }).sort((a, b) => priority[a.status] - priority[b.status] || (a.task.due || '9999').localeCompare(b.task.due || '9999'));
  const execution = rows.filter(row => row.execution);
  const done = execution.filter(row => row.status === 'done');
  const measured = done.filter(row => row.period);
  const overview = title + renderIndicators(execution, done, measured) + renderParallelTasks(measured) +
    '<h2 class="section-heading equipe-tasks-heading">Atribuições no Gantt</h2>';
  if (!rows.length) return {
    title: person.name, section: { bind: bindBirthday },
    html: overview + '<p class="admin-sub">Nenhuma tarefa atribuída.</p>'
  };

  const counts = Map.groupBy(rows, row => row.status);
  const groups = groupTasks(rows, index, parents, stages);
  const filters = '<div class="segmented admin-filter equipe-filters" role="group" aria-label="Filtrar tarefas por status">' +
    Object.entries(statusLabels).map(([key, label]) => '<button type="button" data-status="' + key +
      '" aria-controls="equipeWorks" aria-pressed="' + (key === 'all') + '"' + (key === 'all' ? ' class="active"' : '') +
      '>' + label + ' <span class="filter-count">' + (key === 'all' ? rows.length : counts.get(key)?.length || 0) +
      '</span></button>').join('') + '</div>';
  const bind = (mount, ctx) => {
    bindBirthday(mount, ctx);
    const toolbar = mount.querySelector('.equipe-filters');
    const cards = mount.querySelector('#equipeWorks');
    toolbar.addEventListener('click', event => {
      const button = event.target.closest('button[data-status]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      const motion = window.EscalaMotion;
      const previous = motion.segmentPosition(toolbar);
      toolbar.querySelectorAll('button').forEach(tab => {
        tab.setAttribute('aria-pressed', String(tab === button));
        tab.classList.toggle('active', tab === button);
      });
      motion.slideSegment(toolbar, previous);
      cards.innerHTML = renderWorkGroups(groups, button.dataset.status);
    });
  };
  return {
    title: person.name, section: { bind },
    html: overview + filters + '<div class="equipe-works" id="equipeWorks">' + renderWorkGroups(groups, 'all') + '</div>',
  };
}

function renderPage(personId) {
  const base = window.EscalaGanttBase;
  const data = links.load(base);
  const inactive = links.inactiveTaskIds(data.tree);
  const people = team.include(data.tree.map(task => task.person));
  const assigned = Map.groupBy(data.tree.filter(task => !task.sec && !inactive.has(task.uid)),
    task => team.memberId(task.personId || task.person));
  let id;
  const direct = personId && personId !== 'pessoas';
  if (direct) {
    try { id = team.memberId(decodeURIComponent(personId)); } catch { /* Rota inválida. */ }
  } else {
    id = window.EscalaAniversario?.mePerson()?.id;
  }
  const person = people.find(member => member.id === id) || (!direct && people[0]);
  const dashboard = person ? renderDashboard(person, assigned.get(person.id) || [], data, projectStages(base.tree)) :
    { html: '<p class="admin-sub">' + (people.length ? 'Colaborador não encontrado. Selecione outra pessoa.' : 'Adicione a primeira pessoa à equipe.') + '</p>' };
  const previous = document.querySelector('.equipe-directory');
  const query = previous?.querySelector('#equipeSearch').value || '';
  const scroll = previous?.querySelector('.equipe-list').scrollTop || 0;
  const restoreFocus = previous?.contains(document.activeElement);
  return {
    title: person ? person.name + ' · Equipe' : 'Equipe',
    html: '<div class="equipe-layout directory-layout">' + renderDirectory(assigned, people, person) +
      '<section class="equipe-profile" aria-label="Painel do colaborador">' + dashboard.html + '</section></div>',
    section: { bind(mount, ctx) {
      bindDirectory(mount, ctx, query, scroll, restoreFocus);
      dashboard.section?.bind(mount, ctx);
    } }
  };
}

function bindBirthday(mount, ctx) {
  const B = window.EscalaAniversario;
  const input = mount.querySelector('[data-bday]');
  if (!input) return;
  input.addEventListener('change', () => {
    const value = B.parseBirthday(input.value);
    if (value === null) {
      input.setAttribute('aria-invalid', 'true');
      ctx.toast('Data inválida. Use dia/mês, como 15/03.');
      return;
    }
    input.removeAttribute('aria-invalid');
    try { team.update(input.dataset.bday, { aniversario: value }); }
    catch { ctx.toast('Não foi possível guardar neste navegador.'); return; }
    input.value = B.formatBirthday(value);
    ctx.toast(value ? 'Aniversário salvo: ' + B.longBirthday(value) + '.' : 'Aniversário removido.');
  });
  input.addEventListener('keydown', event => { if (event.key === 'Enter') input.blur(); });
}

function bindDirectory(mount, ctx, query, scroll, restoreFocus) {
  const form = mount.querySelector('#equipeForm');
  const add = mount.querySelector('#equipeAdd');
  const toggle = mount.querySelector('#equipeSwitch');
  const search = mount.querySelector('#equipeSearch');
  const list = mount.querySelector('.equipe-list');
  const active = list.querySelector('[aria-current]');
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  function filter() {
    const q = normalize(search.value);
    for (const row of list.children) row.hidden = !normalize(row.querySelector('strong').textContent).includes(q);
    mount.querySelector('#equipeEmpty').hidden = !!list.querySelector('li:not([hidden])');
  }
  search.value = query;
  search.oninput = filter;
  filter();
  if (active?.parentElement.hidden) { search.value = ''; filter(); }
  function reveal() {
    if (!active || !list.clientHeight) return;
    const top = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < 0 || top + active.offsetHeight > list.clientHeight) list.scrollTop += top - list.clientHeight / 2;
  }
  list.scrollTop = scroll;
  reveal();
  if (restoreFocus) (list.clientHeight ? active : toggle)?.focus({ preventScroll: true });
  toggle.onclick = () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fechar lista' : 'Trocar pessoa';
    if (open) { reveal(); search.focus(); }
  };
  active?.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (toggle.getAttribute('aria-expanded') === 'true') { toggle.click(); toggle.focus(); }
  });
  add.onclick = () => {
    form.hidden = !form.hidden;
    add.setAttribute('aria-expanded', String(!form.hidden));
    add.setAttribute('aria-label', form.hidden ? 'Adicionar pessoa' : 'Cancelar cadastro');
    add.title = add.getAttribute('aria-label');
    add.textContent = form.hidden ? '+' : '×';
    if (!form.hidden) form.elements.person.focus();
  };
  mount.querySelector('.equipe-directory').onkeydown = event => {
    if (event.key !== 'Escape') return;
    if (form.contains(event.target)) { add.click(); add.focus(); }
    else if (!search.value && toggle.getAttribute('aria-expanded') === 'true') { toggle.click(); toggle.focus(); }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const name = form.elements.person.value.trim();
    const feedback = mount.querySelector('#equipeFeedback');
    if (!team.isPerson(name)) { feedback.textContent = 'Informe o nome de uma pessoa.'; return; }
    if (team.list().some(person => person.id === team.memberId(name))) {
      feedback.textContent = 'Essa pessoa já está na equipe.';
      return;
    }
    const saved = await window.EscalaMotion.saveAction(form.querySelector('button[type="submit"]'),
      () => team.include([name], { requireWrite: true }),
      () => { feedback.textContent = 'Não foi possível guardar a pessoa neste navegador.'; });
    if (!saved || !form.isConnected) return;
    search.value = '';
    ctx.go('equipe/' + encodeURIComponent(team.memberId(name)));
    ctx.toast('Pessoa adicionada à equipe.');
  };
}

window.EscalaModules.push({
  id: 'equipe', order: 91, title: 'Equipe', kicker: 'Pessoas',
  description: 'Tarefas e obras de cada colaborador.',
  renderPage
});
