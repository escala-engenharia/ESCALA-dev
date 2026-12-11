---
version: "1.1"
name: "Escala Engenharia · Apple-Minimal Briefing Configurator"
description: "Design system para o Portal de Briefing Elétrico da Escala Engenharia — minimalismo editorial estilo Apple Store Configurator com a paleta institucional oficial da Escala."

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
- **Anti-Dashboard Rule:** Zero barra lateral fixa, zero widgets de KPI, zero caixas aninhadas sem necessidade.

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
- **Headlines:** Títulos de etapa grandes (`34px–42px`), `font-weight: 700`, `letter-spacing: -0.028em`, em `{colors.ink}` com eyebrow acima em `{colors.brandTeal}` (`12px`, uppercase, `letter-spacing: 0.08em`).
- **Technical Numerals:** Todo valor técnico (`127 V`, `220 V`, `5.500 W`, `18.000 BTU/h`, `m²`, CEP, quantidades) deve usar `font-variant-numeric: tabular-nums` para alinhamento limpo.

## 4. Component Stylings
- **Sticky Frosted-Glass Header:** Fixo no topo com `background: rgba(255, 255, 255, 0.84)`, `backdrop-filter: saturate(180%) blur(20px)`, borda inferior `1px solid rgba(0, 0, 0, 0.08)`, logo oficial da Escala (`assets/escala-logo.png`, `28px` de altura) à esquerda e indicador discreto `Etapa X de 5` à direita. Acima de tudo, a linha de progresso de `3px` com `{colors.brandGradient}`.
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
- **iOS Toggle Switches (Equipamentos):** Trilha `46px × 28px`, inativa `#D2D2D7`, ativa `{colors.brandGreen}` (`#328E59`), pino branco `24px`. Ao ativar, revela suavemente Quantidade, Modelo/Potência, Tensão e Observação abaixo da linha.
- **KMZ Dropzone:** Área tracejada minimalista (`1px dashed #B8C2CC`, fundo `#FAFAFC`, `border-radius: 16px`); ao receber arquivo `.kmz` / `.kml`, exibe nome, tamanho e botão de remover com ícone verde `#328E59`.
- **Editorial Callout (Recomendação de tensão):** Bloco de apoio para explicar a configuração mista quando o cliente seleciona prioridade em 220 V.
- **Opening Splash & Project Key Confirmation:** Tela inicial branca `#FFFFFF` com a animação SVG oficial do logo da Escala (~3s, com botão discreto `Pular →`), seguida por boas-vindas editorial explicando as 3 frentes do preenchimento e cartão de confirmação de chave/empreendimento (`?k=...` ou chave digitada) antes de iniciar a Etapa 1.

## 5. Layout Principles
- **Single Centered Column:** Largura máxima de `720px` (até `760px` nas listas de equipamentos), centralizada com `padding: 40px 24px 96px`.
- **Progressive Disclosure:** O formulário revela os detalhes de faseamento, equipamento, gerador, CFTV e pontos de sistemas quando a resposta correspondente torna esses campos aplicáveis.
- **Breathing Room:** `40px–56px` entre blocos temáticos e divisórias sutis (`1px solid rgba(0, 0, 0, 0.08)`).

## 6. Depth & Elevation
- **Flat & Tactile:** A hierarquia vem de contraste entre `#FFFFFF` e `#F5F5F7`, espessura de borda (`1px` → `2px` no item selecionado) e espaçamento generoso.
- **Shadows:** Evitar sombras pesadas em cards estáticos; usar apenas `0 1px 3px rgba(0,0,0,0.08)` na pílula do segmented control e no pino do switch iOS.

## 7. Do's and Don'ts
- **DO:** Manter exatamente um objetivo claro por etapa e usar as cores da Escala (`#0F235E`, `#176766`, `#328E59`, `#48AE46`) de forma cirúrgica sobre fundo branco/cinza Apple.
- **DON'T:** Nunca adicionar barra lateral de dashboard, contadores de métricas no topo, alertas vermelhos/amarelos berrantes ou tabelas estilo Excel com dezenas de colunas visíveis ao mesmo tempo.

## 8. Responsive Behavior
- **Breakpoint principal:** `680px`.
- **Mobile Adaptation:** As grades se reorganizam em uma coluna. Os cartões **Sim** e **Não** da confirmação de tensão ficam lado a lado, com quebra de linha no texto.

## 9. Agent Prompt Guide
- Referencie sempre as CSS custom properties em `:root` mapeadas diretamente do YAML (`--canvas`, `--surface-soft`, `--surface-selected`, `--ink`, `--brand-navy`, `--brand-teal`, `--brand-green`, `--brand-gradient`).
- Ao expandir novos campos da `FichaBriefing-EL`, mantenha a regra de revelação progressiva (toggle iOS → detalhes) e preserve a coluna única centralizada.

## 10. Fluxo do briefing

O projeto reúne a apresentação da Escala, o formulário de briefing elétrico e o painel de administração. O formulário segue cinco etapas: **Obra → Tensão → Unidades → Área Comum → Revisão**.

- **Continuar** é a ação principal do rodapé. Ele rola até o próximo bloco da etapa, posicionando o título abaixo do cabeçalho fixo. A partir do fim da etapa, um clique avança para a seguinte. Na Revisão, o botão leva aos controles de envio. **Enviar Briefing para a Escala** é a ação de conclusão.
- A pessoa mantém o controle da rolagem. Roda, toque, barra de rolagem ou teclas de navegação podem interromper o movimento automático. O menu superior permite saltar diretamente a outra etapa.
- A troca de etapa usa uma transição de opacidade de cerca de 340 ms, com um pequeno deslocamento na configuração padrão. Com movimento reduzido, a troca de etapa usa apenas opacidade. A rolagem guiada usa `requestAnimationFrame` e ajusta a duração conforme a distância.
- O **Continuar** sinaliza em vermelho os campos de Obra que faltam, incluindo os arquivos de localização e de arquitetura, e permite seguir pelo formulário. A conclusão exige a validação de Obra e dos nomes de anexos cadastrados em Área Comum.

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

## 12. Arquivos e publicação

| Arquivo | Responsabilidade |
| --- | --- |
| [`index.html`](index.html) | Página inicial do portal |
| [`briefing/index.html`](briefing/index.html) e [`app.js`](app.js) | Formulário, navegação e validação |
| [`core/store.js`](core/store.js) | Dados locais, tipos de construção e campos condicionais |
| [`core/tensao.js`](core/tensao.js) | Sugestões de rede e concessionária |
| [`styles.css`](styles.css) | Identidade visual, componentes e responsividade |
| [`admin.html`](admin.html) e [`modules/briefings/briefings.js`](modules/briefings/briefings.js) | Painel de acompanhamento |

O desenvolvimento acontece no repositório `escala-engenharia/ESCALA-dev`. Para publicar um commit revisado, execute [`publicar-pages.ps1`](publicar-pages.ps1) no PowerShell 7. O script envia os arquivos do site do commit atual para a branch `main` do repositório público `0KYR4/ESCALA`, que aciona o [workflow de GitHub Pages](.github/workflows/deploy-pages.yml).

O painel publicado inclui a base do TIME C – GERAL e a cópia dos cadastros de 11/12/2026. Os cartões **Cronograma** e **Equipe** estão disponíveis na página inicial do painel. A publicação é estática e qualquer pessoa com o endereço pode consultar esses dados.

O formulário grava rascunhos e briefings no navegador com `localStorage`. Para KMZ/KML e arquivos de arquitetura, a versão atual registra nome, tamanho e tipo. Novas edições no painel e no Gantt ficam no navegador. O envio do conteúdo dos arquivos e a sincronização entre navegadores dependem de uma integração de armazenamento.
