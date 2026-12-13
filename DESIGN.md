---
version: "1.1"
name: "Escala Engenharia · Apple-Minimal Briefing Configurator"
description: "Design system do Portal de Briefing Elétrico e do painel da Escala Engenharia, com a paleta institucional da Escala."

colors:
  canvas: "#FFFFFF"
  surfaceSoft: "#F5F5F7"
  surfaceSelected: "#F0F7F5"
  ink: "#1D1D1F"
  inkMuted: "#6E6E73"
  inkSubtle: "#86868B"
  hairline: "#D2D2D7"
  divider: "rgba(0, 0, 0, 0.08)"
  brandNavy: "#0F235E"
  brandNavyAlt: "#212F5B"
  brandTeal: "#176766"
  brandTealAlt: "#266B62"
  brandGreen: "#328E59"
  brandGreenBright: "#48AE46"
  brandGradient: "linear-gradient(90deg, #0F235E 0%, #176766 50%, #39904B 82%, #49A730 100%)"
  impactBg: "#FFF7ED"
  impactInk: "#9A3412"
  impactBorder: "#FED7AA"

typography:
  display:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif'
    fontSize: "2.5rem"
    fontWeight: 700
    letterSpacing: "-0.028em"
    lineHeight: 1.12
  sectionTitle:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif'
    fontSize: "1.5rem"
    fontWeight: 600
    letterSpacing: "-0.02em"
    lineHeight: 1.25
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif'
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4

spacing:
  xs: "6px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  xl: "48px"
  section: "64px"

rounded:
  sm: "8px"
  md: "12px"
  lg: "14px"
  pill: "980px"
---

## 1. Visual Theme & Atmosphere
- **Mood & Density:** Calmo, preciso, silencioso e editorial — inspirado diretamente nos configuradores de produto da Apple (*Apple Store Configurator*), mas vestido com a assinatura cromática institucional da **Escala Engenharia**.
- **Design Philosophy:** O cliente não está preenchendo um ERP nem um painel administrativo; ele está configurando as especificações elétricas de um empreendimento em etapas curtas, com muito respiro, foco único por tela e linguagem clara.
- **Formulário de briefing:** Manter o fluxo sem barra lateral fixa e com uma hierarquia simples. Os indicadores de gestão ficam no painel da Equipe.

As páginas do portal fazem uma transição de opacidade de 420 ms. Nas telas do painel, o conteúdo entra com um deslocamento curto e o cabeçalho permanece no lugar. O Cronograma e suas vistas Árvore, Por pessoa e Workload usam apenas opacidade para manter a grade fixa. Com movimento reduzido, a troca de página continua visível em 360 ms, só com opacidade.

No Cronograma, o nome do módulo aparece ao lado do logo desde a abertura da página. Esse comportamento também vale até `680px` para Clientes, Briefing Elétrico, Configurações e a lista da Equipe. Nas demais páginas internas, o nome substitui **Painel** quando o título grande sai de vista. O logo leva à página inicial do painel.

## 2. Color Palette & Roles
- **Canvas (`{colors.canvas}`):** `#FFFFFF` — Fundo principal da leitura e dos cartões selecionáveis.
- **Soft Surface (`{colors.surfaceSoft}`):** `#F5F5F7` — Cinza Apple para blocos de apoio, notas técnicas, resumos e barras segmentadas.
- **Selected Tint (`{colors.surfaceSelected}`):** `#F0F7F5` — Fundo muito suave aplicado apenas ao cartão ou opção marcada pelo usuário.
- **Primary Ink (`{colors.ink}`):** `#1D1D1F` — Títulos, perguntas principais e texto de alta legibilidade (nunca `#000000` puro).
- **Secondary Ink (`{colors.inkMuted}`):** `#6E6E73` — Subtítulos, explicações técnicas de apoio e rótulos secundários.
- **Hairline (`{colors.hairline}`):** `#D2D2D7` — Borda padrão de inputs e cartões não selecionados (`1px`).
- **Escala Brand Navy (`{colors.brandNavy}`):** `#0F235E` — Botão principal (`Continuar`, `Imprimir / Salvar PDF`), título da marca e ênfase primária.
- **Escala Brand Teal (`{colors.brandTeal}`):** `#176766` — Borda ativa dos cartões selecionados (`2px`), anel de foco nos campos, links de ação e barra vertical da nota técnica.
- **Escala Brand Green (`{colors.brandGreen}` / `{colors.brandGreenBright}`):** `#328E59` / `#48AE46` — Switches iOS ativos, confirmações de envio/upload `.kmz` e conclusão do briefing.
- **Brand Gradient (`{colors.brandGradient}`):** `linear-gradient(90deg, #0F235E 0%, #176766 50%, #39904B 82%, #49A730 100%)` — Uso restrito à barra finíssima de progresso (`3px`) no topo da página e à faixa lateral da Recomendação Técnica da Escala.
- **Load Impact Micro-Pill:** Fundo `{colors.impactBg}` (`#FFF7ED`), borda `{colors.impactBorder}` (`#FED7AA`), texto `{colors.impactInk}` (`#9A3412`) — sinaliza discretamente equipamentos que impactam a Entrada de Energia sem poluir a tela.

## 3. Typography Rules
- **System Apple + Inter:** Usa `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`.
- **Fonte escolhida por pessoa:** Em **Configurações → Aparência**, cada pessoa escolhe a fonte do site: Sistema (padrão), Roboto, Inter, IBM Plex Sans, Source Sans 3 ou Arial. A escolha fica salva no navegador (`localStorage`, chave `escala_fonte`) e vale para Home, Briefing, Painel e o Gantt. O `core/fonte.js` troca as variáveis `--font-body` e `--font-display`; por isso, todo texto novo deve usar essas variáveis, nunca uma fonte fixa. As fontes externas vêm do Google Fonts. Montserrat foi testada e descartada por ser larga demais para as colunas do Gantt.
- **Headlines:** Títulos de etapa grandes (`34px–42px`), `font-weight: 700`, `letter-spacing: -0.028em`, em `{colors.ink}` com eyebrow acima em `{colors.brandTeal}` (`12px`, uppercase, `letter-spacing: 0.08em`).
- **Technical Numerals:** Todo valor técnico (`127 V`, `220 V`, `5.500 W`, `18.000 BTU/h`, `m²`, CEP, quantidades) deve usar `font-variant-numeric: tabular-nums` para alinhamento limpo.

## 4. Component Stylings
- **Vidro único (regra para o portal todo):** Existe um só estilo de vidro. Toda superfície translúcida — cabeçalho do site, barra inferior de ações, cabeçalho fixo e barra horizontal do Gantt, painéis, menus e dicas flutuantes — usa `background: var(--glass-bg)` (`rgba(250, 250, 252, 0.8)`, um quase-branco levemente frio) e `backdrop-filter: var(--glass-blur)` (`saturate(180%) blur(20px)`), definidos em `styles.css`. É o mesmo vidro da barra do apple.com: bem opaco sobre áreas claras, e a saturação faz as cores do conteúdo aparecerem vivas por trás. Não criar variações de opacidade ou desfoque por componente. O fundo escurecido dos modais não é vidro e segue à parte.
- **Barras de rolagem discretas (site todo):** Finas (`8px`), sem trilho e sem setas nas pontas, com o puxador arredondado em cinza `rgba(0, 0, 0, 0.16)`. Só escurecem um pouco (`0.22`) com o mouse em cima da própria barra. No Chrome e no Edge, as regras `::-webkit-scrollbar` só valem se nenhum elemento usar `scrollbar-width` ou `scrollbar-color`. Por isso, esses dois ficam só como reserva para o Firefox, dentro de `@supports not selector(::-webkit-scrollbar)`. Não aplicá-los em componentes.
- **Sticky Frosted-Glass Header:** Fixo no topo com o vidro único, borda inferior `1px solid rgba(0, 0, 0, 0.08)`, logo oficial da Escala (`assets/escala-logo.png`, `28px` de altura) à esquerda e indicador discreto `Etapa X de 5` à direita. Acima de tudo, a linha de progresso de `3px` com `{colors.brandGradient}`.
- **Configurator Choice Cards (ex.: Tensão, Padrão, Confirmação):**
  - Fundo `#FFFFFF`, borda `1px solid #D2D2D7`, `border-radius: 14px`, padding `18px 20px`, transição suave (`0.18s ease`).
  - Estado selecionado: fundo `{colors.surfaceSelected}` (`#F0F7F5`), borda `2px solid #176766` (compensando `1px` no padding para zero pulo de layout) e indicador circular preenchido em `#176766`.
- **Pill Buttons:**
  - Primário: fundo `{colors.brandNavy}` (`#0F235E`), texto `#FFFFFF`, `border-radius: 980px`, altura mínima `46px`, hover `#176766`.
  - Secundário: fundo `{colors.surfaceSoft}` (`#F5F5F7`), texto `{colors.ink}`, `border-radius: 980px`.
  - Texto discreto (`← Voltar`): fundo transparente, texto `{colors.inkMuted}`, hover `{colors.brandNavy}`.
- **Apple Inputs & Segmented Controls:**
  - Inputs com altura `48px`, `border-radius: 12px`, borda `1px solid #D2D2D7`, foco com borda `#176766` e anel suave `0 0 0 4px rgba(23, 103, 102, 0.14)`.
  - Segmented Controls (`Não / Sim`, `Casa / Apartamento`, `127 V / 220 V / As duas`) em trilha `#F5F5F7` (`border-radius: 10px`, `padding: 3px`) com pílula ativa `#FFFFFF` e sombra sutil `0 1px 3px rgba(0,0,0,0.08)`.
  - Ao mudar de opção, a pílula desliza e acompanha a largura da nova seleção em `280 ms`. O filtro de equipamentos mantém os botões no lugar e revela o resultado com uma transição curta de opacidade. Com movimento reduzido, o realce e a lista mudam imediatamente.
- **iOS Toggle Switches (Equipamentos):** Trilha `46px × 28px`, inativa `#D2D2D7`, ativa `{colors.brandGreen}` (`#328E59`), pino branco `24px`. Ao ativar, revela suavemente Quantidade, Modelo/Potência, Tensão e Observação abaixo da linha.
- **KMZ Dropzone:** Área tracejada minimalista (`1px dashed #B8C2CC`, fundo `#FAFAFC`, `border-radius: 16px`); ao receber arquivo `.kmz` / `.kml`, exibe nome, tamanho e botão de remover com ícone verde `#328E59`.
- **Editorial Callout (Recomendação de tensão):** Bloco de apoio para explicar a configuração mista quando o cliente seleciona prioridade em 220 V.
- **Opening Splash & Project Key Confirmation:** Tela inicial branca `#FFFFFF` com a animação SVG oficial do logo da Escala (~3s, com botão discreto `Pular →`), seguida por boas-vindas editorial explicando as 3 frentes do preenchimento e cartão de confirmação de chave/empreendimento (`?k=...` ou chave digitada) antes de iniciar a Etapa 1.

## 5. Layout Principles
- **Single Centered Column:** Largura máxima de `720px` (até `760px` nas listas de equipamentos), centralizada com `padding: 40px 24px 96px`.
- **Progressive Disclosure:** O formulário revela os detalhes de faseamento, equipamento, gerador, CFTV e pontos de sistemas quando a resposta correspondente torna esses campos aplicáveis.
- **Breathing Room:** `40px–56px` entre blocos temáticos e divisórias sutis (`1px solid rgba(0, 0, 0, 0.08)`).
- **Cabeçalhos do painel.** Mantenha um único título visível. Quando o título estiver ao lado do logo, preserve o `h1` para leitores de tela. As fichas individuais mostram o nome completo na área de conteúdo. Use `--module-head-gap` em `.module-head` para ajustar o espaço até as abas.
- **Pixel inteiro (pixel snapping):** Tudo começa e termina em pixel inteiro. Em monitor comum (escala de 100%, caso do Windows da equipe), um elemento em meio pixel faz o navegador desenhar o conteúdo "entre pixels" e o texto fica borrado. Em telas Retina ou 4K o efeito quase some, então o problema passa despercebido em quem desenha no Mac.
  - **Grade de 4 px:** Espaçamentos, margens, alturas e larguras em múltiplos de `4px` (`8`, `12`, `16`, `24`, `32`, `40`, `48`). Não usar porcentagem ou `vw` direto em margens. Quando a medida for fluida, arredondar: `round(1.25vw, 1px)`.
  - **Altura de linha fixa em px:** Em texto novo, usar pares fixos de tamanho e altura de linha (`11/16`, `12/18`, `13/20`, `15/22`, `16/24`, `21/28`, `36/44`), nunca multiplicadores como `1.5`, que geram `22.5px`.
  - **Imagens com tamanho inteiro:** Definir largura e altura em px inteiros (ex.: logo `87 × 26px` com `object-fit: contain`), para não deslocar o que vem ao lado.
  - **Camadas sensíveis:** Elementos `position: fixed` ou `sticky`, com `transform`, `backdrop-filter`, `filter` e iframes viram uma camada própria. Essa camada **precisa** estar em pixel inteiro, senão todo o texto dentro dela borra. Barras fixas devem ter altura inteira. O Gantt (iframe) e a faixa fixa dele se alinham sozinhos ao pixel via JS (`snapTop` em `gantt-semanal.js`).
  - **Como conferir:** Medir `getBoundingClientRect()` dessas camadas e confirmar que `left` e `top` (somados ao `scrollY`) são inteiros. Texto comum fora dessas camadas pode cair em posição fracionada, porque o navegador alinha cada letra sozinho.

## 5.1 Movimento
- **Preferência de animações do site:** Cada navegador escolhe em **Configurações → Aparência → Animações**: Seguir o computador (padrão), Ativadas ou Desativadas. A escolha fica no `localStorage` (`escala_animacoes`). O `core/motion.js` marca `<html data-motion="reduce|full">` e o mesmo atributo no cabeçalho fixo do Gantt (shadow DOM).
- **No CSS, nunca usar `@media (prefers-reduced-motion)`.** Usar o atributo: `:root[data-motion="reduce"] .x, :host([data-motion="reduce"]) .x` para tirar o movimento, e `:root:not([data-motion="reduce"]) .x, :host(:not([data-motion="reduce"])) .x` para animações que só rodam com movimento ligado. O par `:host(...)` cobre o cabeçalho fixo do Gantt.
- **No JS, nunca usar `matchMedia("(prefers-reduced-motion: …)")`.** Usar `EscalaMotion.reduced()` (no iframe do Gantt: `window.parent.EscalaMotion`).
- **Aviso para ativar:** Quem tem as animações desligadas no Windows e ainda não escolheu nada no site vê, uma vez, um cartão no canto inferior direito: "As animações estão desativadas neste computador. O site funciona melhor com elas. Deseja ativar só aqui no site?", com **Agora não** e **Ativar animações**. Qualquer resposta fica registrada (`escala_animacoes_aviso`) e o cartão não volta.
- **Com animações desativadas:** o conteúdo continua igual e só perde o movimento (sem confete, sem deslocamentos, sem transição de altura).

## 6. Depth & Elevation
- **Flat & Tactile:** A hierarquia vem de contraste entre `#FFFFFF` e `#F5F5F7`, espessura de borda (`1px` → `2px` no item selecionado) e espaçamento generoso.
- **Shadows:** Evitar sombras pesadas em cards estáticos; usar apenas `0 1px 3px rgba(0,0,0,0.08)` na pílula do segmented control e no pino do switch iOS.

## 7. Do's and Don'ts
- **DO:** Manter exatamente um objetivo claro por etapa e usar as cores da Escala (`#0F235E`, `#176766`, `#328E59`, `#48AE46`) de forma cirúrgica sobre fundo branco/cinza Apple.
- **DON'T:** Nunca adicionar barra lateral de dashboard, contadores de métricas no topo, alertas vermelhos/amarelos berrantes ou tabelas estilo Excel com dezenas de colunas visíveis ao mesmo tempo.

## 8. Responsive Behavior
- **Breakpoint principal:** `680px`.
- **Mobile Adaptation:** As grades se reorganizam em uma coluna. Os cartões **Sim** e **Não** da confirmação de tensão ficam lado a lado, com quebra de linha no texto.
- **Cabeçalhos em janelas estreitas.** Testar nas larguras intermediárias e no celular, com as fontes disponíveis em **Aparência**. Manter o logo, o nome da página e os controles legíveis, com foco visível e sem rolagem horizontal. Quando faltarem alguns pixels, reorganizar o grupo inteiro de controles em outra linha.
- **Navegação compartilhada.** Os ícones de `assets/icones.svg` identificam os mesmos destinos nos cartões, nos atalhos e no menu. A barra enumera os módulos disponíveis no painel. Mantenha links reais e indique a página atual com `aria-current`.
- **Estados e superfícies.** `core/superficies.css` define relevo, contorno, realce de seleção e foco no portal, no painel e no cronograma. Preserve os textos das tabelas sobre fundo sólido. Nos seletores com contadores, o estado deve continuar legível por teclado e por leitor de tela.
- **Uso do espaço no celular.** O cabeçalho do painel agrupa os atalhos no menu à direita. No cronograma, a primeira faixa reúne Equipe, Pessoal e a visualização ativa. A segunda contém busca, filtros, colunas ou métrica e o menu Visualização. Este menu também reúne as ações de nível, a data de referência e Desfazer. A ficha de tarefa usa a área abaixo do cabeçalho.
- **Componentes Vítrea.** A integração com a versão 1.1 está documentada em [ui/README.md](ui/README.md). Preserve a marca, o fundo, a tipografia e os estados da Escala. Mantenha os controles específicos que exigem validação, arquivos, conteúdo descritivo ou edição da grade.
- **Cabeçalho do Briefing.** Até `768px`, a marca fica na primeira linha e as cinco etapas ficam juntas na segunda. Até `480px`, o número fica acima do rótulo e cada etapa tem pelo menos `44px` de altura. A etapa atual mantém o realce em verde-petróleo.
- **Confirmação do empreendimento.** Até `680px`, os botões ficam centralizados, um abaixo do outro. **Confirmar empreendimento e começar** vem primeiro, seguido de **Trocar chave**.

## 9. Agent Prompt Guide
- Referencie sempre as CSS custom properties em `:root` mapeadas diretamente do YAML (`--canvas`, `--surface-soft`, `--surface-selected`, `--ink`, `--brand-navy`, `--brand-teal`, `--brand-green`, `--brand-gradient`).
- Ao expandir novos campos da `FichaBriefing-EL`, mantenha a regra de revelação progressiva (toggle iOS → detalhes) e preserve a coluna única centralizada.

## 10. Fluxo do briefing

O projeto reúne a apresentação da Escala, o formulário de briefing elétrico e o painel de administração. O formulário segue cinco etapas: **Obra → Tensão → Unidades → Área Comum → Revisão**.

- **Continuar** é a ação principal do rodapé. Ele rola até o próximo bloco da etapa, posicionando o título abaixo do cabeçalho fixo. A partir do fim da etapa, um clique avança para a seguinte. Na Revisão, o botão leva aos controles de envio. **Enviar Briefing para a Escala** é a ação de conclusão.
- A pessoa mantém o controle da rolagem. Roda, toque, barra de rolagem ou teclas de navegação podem interromper o movimento automático. O menu superior permite saltar diretamente a outra etapa.
- A troca de etapa usa uma transição de opacidade de 420 ms, com um pequeno deslocamento na configuração padrão. Com movimento reduzido, a troca de etapa usa apenas opacidade. A rolagem guiada usa `requestAnimationFrame` e ajusta a duração conforme a distância.
- O **Continuar** sinaliza em vermelho os campos de Obra que faltam, incluindo os arquivos de localização e de arquitetura, e permite seguir pelo formulário. **Área Comum** abre com um cartão para nomear a área principal. O nome é obrigatório para liberar os campos da etapa, identifica a aba e aparece na revisão e na ficha. A conclusão exige a validação de Obra e dos nomes dos anexos cadastrados.

## 11. Decisões definidas por Adriano

### Tensão

- Exibir **Prioridade em 127 V**, **Prioridade em 220 V** e **Misto: Tomadas 220 V + Iluminação 127 V**. O cartão Misto recebe a tag **Recomendação da Escala**.
- Ao selecionar **Prioridade em 220 V**, expandir a confirmação e rolar até ela. O texto explica que a configuração escolhida tem tomadas e iluminação em 220 V e que a Escala recomenda iluminação em 127 V.
- Apresentar **Sim** e **Não** lado a lado e inicialmente desmarcados. **Sim** adota tomadas em 220 V e iluminação em 127 V. **Não** fecha o painel, desmarca a prioridade em 220 V e volta suavemente às opções de tensão.
- Quando a rede da cidade for conhecida, mostrar a tensão identificada. A concessionária sugerida permanece editável.

### Tipo de construção

| Tipo | Dados específicos da obra | Modalidades em Unidades |
| --- | --- | --- |
| Condomínio de casas | Número de condomínios, número de casas construídas, pavimentos por casa e vagas coletivas ou particulares | Casa, com área construída e área do lote |
| Condomínio de prédios | Torres, pavimentos por torre, subsolos e elevadores por torre | Apartamento, com área privativa |
| Misto | Dados de torres, pavimentos, subsolos e elevadores, mais pavimentos comerciais e número de lojas ou salas | Apartamento e Loja / Sala, com catálogos próprios |
| Comercial | Matrícula do terreno, uso comercial, blocos, pavimentos por bloco, subsolos, elevadores por bloco, lojas ou salas e área construída aproximada | Loja / Sala, com área e catálogo comercial |

Os tipos com edifícios podem detalhar o edifício garagem e o zoneamento dos elevadores quando essas características forem aplicáveis. Na Área Comum, o condomínio de casas recebe opções de guarita e portões, o comercial recebe controle de acesso e cancela, e o DAFEE aparece nos tipos com elevadores. Cada anexo tem seus próprios dados, equipamentos e pontos de sistemas.

### Seletores e controles expansíveis

- Usar **Tipo de construção** como referência visual para os seletores do briefing e do painel. Alinhar o texto à esquerda e reservar pelo menos 14 px de margem à direita da seta. A seta muda de direção com a abertura quando o navegador oferece esse recurso.
- As listas abertas usam os mesmos tons do formulário: fundo claro, bordas arredondadas, foco visível e opção selecionada em verde-petróleo, com marca de seleção. Em telas menores, a lista pode rolar por dentro. O status mantém sua cor no seletor fechado.
- O formulário mantém os controles HTML de seleção. Navegadores compatíveis exibem a lista estilizada com `::picker(select)`. Nos demais, a lista segue o padrão do sistema e o controle fechado mantém o espaçamento e a seta do site.
- Em **Clientes**, integrar **Empreendimentos** ao centro de uma única divisória abaixo do cabeçalho, com texto, contador e seta. Manter **Editar cliente** na linha do nome e indicar se a lista está aberta ou recolhida. Ao abrir uma obra, a ficha concentra **Status** e **Copiar link do briefing** no cabeçalho. O conteúdo rola por dentro com uma barra fina.
- Cartões de características, equipamentos e a confirmação de tensão revelam detalhes conforme a escolha. Manter o foco no controle quando o formulário atualiza a seção e preservar o acesso por teclado.

### Avisos e consistência entre páginas

- Usar os diálogos do site para avisos, confirmações e cópia manual de links. Evitar as janelas padrão de `window.alert`, `window.confirm` e `window.prompt`. Reaproveitar [`core/dialogs.js`](core/dialogs.js), com título, consequência da ação e botões no padrão visual da Escala.
- Em ações destrutivas, dar foco inicial a **Cancelar** e identificar o que será removido no botão de confirmação. Fechar ou pressionar `Esc` cancela a operação. Usar o aviso breve do painel para confirmar uma ação concluída.
- Ao alterar um componente, conferir os equivalentes em **Clientes**, **Briefing Elétrico**, na página do **Empreendimento** e na ficha. Reaproveitar os mesmos estilos, ícones, rótulos e ordem de leitura quando a função for equivalente.
- Nas listas de obras, mostrar a **chave do empreendimento** em uma etiqueta antes do **nome**. Usar o mesmo padrão na lista de Clientes e na lista de Briefing Elétrico.

### Cronograma

- O Cronograma e as Atividades pessoais ocupam a largura disponível. No Gantt da equipe, o cabeçalho fixo, o calendário, a grade e a barra horizontal terminam na mesma borda direita, junto à área reservada para a rolagem da página. O cabeçalho do painel e a barra fixa do Gantt usam o vidro único. Quando a barra do Gantt está fixada no topo, os dois viram uma placa só: um único desfoque passa por trás de ambos, sem emenda, e só as linhas de separação marcam as faixas.
- As abas, a busca e os comandos compartilham a tipografia, a altura dos controles, o recuo dos ícones e o contorno de foco verde-petróleo. As abas ativas e os filtros aplicados compartilham o fundo de seleção, com texto verde-petróleo e borda sutil. As setas simples da barra expandem ou recolhem um nível da Árvore, e as duplas fazem a operação completa. **Template**, legenda e contagem de tarefas ficam em **Visualização**.
- Nomes de tarefas e agrupamentos da Árvore usam peso 400. Títulos de seção usam peso 600. As durações ficam nas colunas do Gantt e os nomes aparecem sem o sufixo em dias.
- A rolagem vertical acontece na página. A barra horizontal permanece acessível e acompanha a grade e o calendário. Em listas extensas, a renderização ocorre por blocos, e as medidas dos rótulos do calendário são reaproveitadas durante a rolagem.
- No painel da tarefa, **Localizar** aparece ao lado de **Fechar**, com ícone e texto alinhados. O comando fecha os detalhes, revela a tarefa na Árvore e destaca a linha temporariamente. Se um filtro ocultar a tarefa, o Gantt limpa a filtragem para revelar o caminho.
- O empreendimento herdado aparece como link com chave e nome abaixo do título. As fases seguem a ordem de **TEMPLATE → CLIENTE-PROJETO-CONCESSIONÁRIA**. Ativar uma fase cria suas tarefas de referência. Desativar retira as tarefas do planejamento ativo e preserva as informações para reativação. **+ Fase** e **+ Tarefa** permitem acrescentar itens ao planejamento da obra.
- As subtarefas usam o mesmo indicador circular de conclusão da Árvore. O check de concluída é verde-petróleo, com o visto branco. **Notas da tarefa** usa o campo de texto padrão do site, direto na seção **Detalhes**.
- Os cartões de **Responsável** e **Datas** do painel da tarefa têm altura fixa (`64px`), um ícone redondo de `28px` (as iniciais da pessoa ou o calendário), o rótulo pequeno em cinza e o valor em peso 600 abaixo. O valor ocupa no máximo duas linhas. As datas aparecem no formato curto "16 nov — 2 dez 2026", com o ano uma vez só quando as duas datas são do mesmo ano, e quebram só entre as duas datas. Quando as datas não podem ser editadas, um aviso curto ("Das subtarefas" ou "Travadas") fica no lugar do botão **Editar**. O texto completo aparece ao passar o mouse.
- A **linha de hoje** é uma linha contínua laranja translúcida (`rgba(249, 115, 22, 0.4)`, `2px`). Desce da bolinha do dia no cabeçalho, passa por trás das barras e rótulos e não tem falhas entre as linhas.
- A coluna **Resp.** mostra o nome inteiro quando cabe e, se não couber, o primeiro nome com a inicial do sobrenome ("Adriano O."), pulando "da", "de", "do" e "dos". A coluna não encolhe além do maior nome abreviado da equipe. Isso vale ao arrastar a coluna, para larguras salvas e quando a fonte muda.
- Abrir e fechar itens da Árvore anima as linhas (FLIP) e gira a seta `▸` em 90°.

### Cabeçalho das páginas e equipe

- O cabeçalho de cada página do painel começa pelo título, conforme a regra da seção 5.
- A página inicial do painel cumprimenta pelo nome ("Bom dia, Adriano.") quando a pessoa se identificou em **Configurações → Aparência → Você**. A escolha fica no `localStorage` (`escala_eu`).
- O perfil em **Equipe** mostra indicadores das tarefas de execução atribuídas à pessoa no Gantt. Fases, agrupamentos, modelos, ausências e fases inativas ficam fora da contagem. **Em aberto** inclui **Em atraso**, seguindo a data de referência do cronograma.
- **Tempo médio até concluir** usa os dias corridos entre a data de início do Gantt e a conclusão registrada. Concluir no mesmo dia conta como zero, e a amostra usa somente tarefas concluídas com datas válidas em ordem. Mostrar quantas conclusões entraram na média. Esse intervalo depende das datas do cronograma. A medição de horas trabalhadas depende de apontamento.
- Em **Atribuições no Gantt**, cada tarefa de execução concluída mostra seu tempo até concluir. **Tarefas em paralelo** agrupa as tarefas concluídas por períodos em que suas datas coincidem, incluindo o dia de início e o dia da conclusão. Cada tarefa abre no Gantt.

### Aniversários

- O perfil individual em **Equipe** tem o campo **Aniversário**, com dia e mês (`dd/mm`) e sem ano. Fica salvo como `aniversario: "MM-DD"` na lista da equipe (`escala_equipe_v1`). Quem faz aniversário em 29/02 comemora em 28/02 nos anos não bissextos.
- No dia, o painel abre uma vez por navegador com a celebração (`core/aniversario.js`): o logo da Escala com chapéu de festa, confetes nas cores da marca e um cartão branco. O aniversariante vê "Feliz aniversário, Nome!", e o resto da equipe vê "Hoje é aniversário de Nome!", com o lembrete de dar os parabéns. Depois, só uma frase com 🎂 fica embaixo do cumprimento na página inicial.
- Em **Configurações → Aparência → Você** há o botão **Ver abertura de aniversário**, para pré-visualizar.
- Para as datas chegarem aos outros navegadores, elas precisam entrar no `team` de `core/dados-publicados.js`, que é público. A junção dos dados publicados é campo a campo, para uma data publicada não ser apagada em quem já tinha a pessoa salva.

## 12. Arquivos e publicação

| Arquivo | Responsabilidade |
| --- | --- |
| [`index.html`](index.html) | Página inicial do portal |
| [`briefing/index.html`](briefing/index.html) e [`app.js`](app.js) | Formulário, navegação e validação |
| [`core/store.js`](core/store.js) | Dados locais, tipos de construção e campos condicionais |
| [`core/tensao.js`](core/tensao.js) | Sugestões de rede e concessionária |
| [`styles.css`](styles.css) | Identidade visual, componentes e responsividade |
| [`admin.html`](admin.html) e [`modules/briefings/briefings.js`](modules/briefings/briefings.js) | Painel de acompanhamento |
| [`core/fonte.js`](core/fonte.js) | Fonte escolhida por pessoa (`escala_fonte`) |
| [`core/motion.js`](core/motion.js) | Animações de entrada, preferência de animações e aviso para ativar |
| [`core/aniversario.js`](core/aniversario.js) | Quem é a pessoa do navegador, aniversários e a celebração do dia |
| [`modules/config/config.js`](modules/config/config.js) | Configurações: Aparência (Você, Animações, Fonte) e Dados e backup |

O desenvolvimento acontece no repositório `escala-engenharia/ESCALA-dev`. Para publicar um commit revisado, execute [`publicar-pages.ps1`](publicar-pages.ps1) no PowerShell 7. O script envia os arquivos do site do commit atual para a branch `main` do repositório público `0KYR4/ESCALA`, que aciona o [workflow de GitHub Pages](.github/workflows/deploy-pages.yml).

O painel publicado inclui a base do TIME C – GERAL e a cópia dos cadastros de 11/12/2026. Os cartões **Cronograma** e **Equipe** estão disponíveis na página inicial do painel. A publicação é estática e qualquer pessoa com o endereço pode consultar esses dados.

O formulário grava rascunhos e briefings no navegador com `localStorage`. Para KMZ/KML e arquivos de arquitetura, a versão atual registra nome, tamanho e tipo. Novas edições no painel e no Gantt ficam no navegador. O envio do conteúdo dos arquivos e a sincronização entre navegadores dependem de uma integração de armazenamento.
