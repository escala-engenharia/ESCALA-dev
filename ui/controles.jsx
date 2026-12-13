import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Button, Card, Glass, Segments, Select, Switch } from 'vitrea-glass'
import 'vitrea-glass/style.css'

// Cada tela da Escala continua dona do seu HTML, dados e eventos. As ilhas
// encerram os efeitos do React quando a rota ou a lista é reconstruída.
class Controle extends HTMLElement {
  disconnectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected) this.root?.unmount()
    })
  }
}
customElements.define('escala-ui', Controle)

function replace(node, view) {
  const host = document.createElement('escala-ui')
  node.replaceWith(host)
  host.root = createRoot(host)
  host.root.render(view)
  return host
}

function attributes(node) {
  return Object.fromEntries([...node.attributes]
    .filter(a => /^(?:aria-|data-)|^(?:id|name|value|title|href|target|rel)$/.test(a.name))
    .map(a => [a.name, a.value]))
}

// Só os rótulos simples entram na conversão. Nunca injete HTML do cadastro.
function content(node) {
  return [...node.childNodes].map((child, key) => {
    if (child.nodeType === Node.TEXT_NODE) return child.data
    const Tag = child.localName === 'strong' ? 'strong' : 'span'
    return <Tag key={key} className={child.className} {...attributes(child)}>{content(child)}</Tag>
  })
}

function Icon({ name }) {
  return <svg aria-hidden="true" className="escala-icon"><use href={'assets/icones.svg#' + name} /></svg>
}

// Conserva o próprio input. A busca filtra a lista existente e pode restaurar
// a consulta, o foco e a posição do cursor a cada vez que a tela é montada.
function search(input) {
  if (input.closest('escala-ui')) return
  if (!input.labels?.length && !input.hasAttribute('aria-label')) {
    input.setAttribute('aria-label', input.placeholder.replace(/\.+$/, ''))
  }
  const host = replace(input, <Glass className="search-surface" variant="regular">
    <Icon name="busca" />
    <span className="search-slot" ref={slot => { if (slot) slot.append(input) }} />
  </Glass>)
  host.className = 'escala-search admin-search'
}

// A camada fica atrás dos links e botões nativos. Assim seus destinos,
// aria-current, atalhos e abertura em uma nova aba continuam disponíveis.
function glass(node) {
  if (node.querySelector(':scope > escala-ui.escala-glass')) return
  const host = document.createElement('escala-ui')
  host.className = 'escala-glass'
  host.setAttribute('aria-hidden', 'true')
  node.prepend(host)
  host.root = createRoot(host)
  host.root.render(<Glass className="rail-surface" variant="regular" />)
}

export function steps(nav) {
  if (nav.childElementCount) flushSync(() => glass(nav))
}

function action(node) {
  const props = attributes(node)
  const label = content(node)
  const style = Object.fromEntries([...node.style].map(name =>
    [name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), node.style.getPropertyValue(name)]))
  const look = {
    material: 'tinted',
    pull: !window.EscalaMotion?.reduced(),
    size: node.matches('.btn-secondary-sm') ? 'sm' : 'md',
    className: node.className + ' escala-button',
    style,
  }
  if (node.localName === 'a') {
    return <Button {...look} asChild><a {...props}>{label}</a></Button>
  }
  return <Button {...props} {...look} type={node.type} disabled={node.disabled}
    autoFocus={node.autofocus} formNoValidate={node.formNoValidate}>{label}</Button>
}

export function mount(scope) {
  // Os scripts existentes consultam os controles por ID logo depois de montar.
  flushSync(() => {
    for (const input of scope.querySelectorAll('input.admin-search')) search(input)
    for (const node of scope.querySelectorAll('.home-nav, .admin-topnav, .admin-menu-toggle, .module-tabs, .file-btn-wrap, .key-entry-card, .confirm-card')) glass(node)
    const buttons = scope.querySelectorAll(':is(button,a):is(.btn-primary,.btn-secondary,.btn-secondary-sm,.btn-ghost)')
    for (const node of buttons) {
      if (node.closest('escala-ui') || node.matches('[hidden],.client-works-toggle,[aria-label="Fechar"]')) continue
      if (node.querySelector(':not(span,strong)')) continue
      replace(node, action(node))
    }
    for (const link of scope.querySelectorAll('a.module-card')) {
      if (link.querySelector('escala-ui')) continue
      const children = content(link)
      link.replaceChildren(document.createElement('span'))
      replace(link.firstChild, <Card className="module-surface" material="tinted">
        <span className="module-icon"><Icon name={link.hash.slice(2)} /></span>
        {children}
      </Card>)
    }
  })
}

export function equipment(scope, onChange) {
  flushSync(() => {
    for (const input of scope.querySelectorAll('.ios-switch input[data-equip-toggle]')) {
      let button
      replace(input.closest('.ios-switch'),
        <Switch {...attributes(input)} type="button" className="escala-switch" ref={el => { button = el }}
          defaultChecked={input.checked} onCheckedChange={checked => onChange(button, checked)} />)
    }
  })
}

function Choices({ items, selected, label, choose }) {
  const [value, setValue] = useState(selected)
  return <Segments aria-label={label} items={items} value={value} onValueChange={next => {
    setValue(next)
    queueMicrotask(() => choose(next))
  }} />
}

// Grupos curtos com opções equivalentes. As opções longas que pulam linha
// e os filtros com contadores mantêm o layout variável da Escala.
export function segments(group, field, onChange) {
  if (!group) return false
  const buttons = [...group.querySelectorAll('button')]
  const valueField = field === 'seg' ? 'value' : field
  const items = buttons.map(b => ({ value: b.dataset[valueField], label: b.textContent.trim() }))
  const selected = buttons.find(b => b.classList.contains('active'))
  const motion = field === 'motionPref'
  if (!selected || items.length < 2 || items.length > 3) return false
  if (!motion && items.some(item => item.label.length > (items.length === 2 ? 16 : 10))) return false
  const label = group.getAttribute('aria-label') || group.closest('.field,.system-row,.feature-body')?.querySelector('.field-label,.system-name,label')?.textContent.trim() || 'Opções'
  flushSync(() => {
    const host = replace(group, <Choices items={items} selected={selected.dataset[valueField]} label={label}
      choose={value => { if (host.isConnected) onChange(host, value) }} />)
    host.className = 'escala-segments' + (group.classList.contains('full') ? ' full' : '') + (motion ? ' motion-options' : '')
    host.style.setProperty('--choices', items.length)
    if (field === 'seg') host.dataset.group = buttons[0].dataset.seg
  })
  return true
}

// Os contadores fazem parte do rótulo de cada opção, inclusive para leitores de tela.
export function filters(group, field, change) {
  if (!group) return false
  const buttons = [...group.querySelectorAll('button')]
  const selected = buttons.find(b => b.getAttribute('aria-pressed') === 'true')
  if (!selected || buttons.length !== 4) return false
  const items = buttons.map(b => ({
    value: b.dataset[field],
    label: <span className="filter-label">{content(b)}</span>
  }))
  const controls = selected.getAttribute('aria-controls')
  const label = group.getAttribute('aria-label')
  let host
  flushSync(() => {
    host = replace(group, <Choices items={items} selected={selected.dataset[field]} label={label}
      choose={value => {
        if (!host.isConnected) return
        const focused = host.contains(document.activeElement)
        change(value)
        if (focused && !host.isConnected) {
          document.querySelector('.escala-filters [aria-checked=true]')?.focus({ preventScroll: true })
        }
      }} />)
    host.className = 'escala-segments escala-filters'
    host.style.setProperty('--choices', items.length)
  })
  host.querySelectorAll('[role=radio]').forEach((tab, i) => {
    tab.dataset[field] = items[i].value
    if (controls) tab.setAttribute('aria-controls', controls)
  })
  return true
}

function PersonSelect({ options, initial, onChange }) {
  const [value, setValue] = useState(initial)
  return <Select label="Seu nome" className="escala-person" options={options} value={value}
    onValueChange={next => {
      if (next == null) return
      setValue(next)
      onChange(next)
    }} />
}

export function person(select, change) {
  const options = [...select.options].map(o => ({ value: o.value, label: o.text, disabled: o.disabled }))
  flushSync(() => replace(select.closest('label'), <PersonSelect options={options} initial={select.value}
    onChange={value => { select.value = value; change() }} />))
}

mount(document)
