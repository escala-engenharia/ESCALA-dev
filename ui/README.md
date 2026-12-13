# Controles do portal Escala

O site continua estático. Para abrir o portal, sirva a raiz do repositório por HTTP e acesse `index.html`, `briefing/` ou `admin.html`. Os arquivos de execução em `assets/controles` já estão compilados.

## Integração

`controles.jsx` monta os componentes do Vítrea 1.1 em pequenos pontos da página. A Escala mantém as rotas, os dados, as ações e a validação.

- `Button` e `Card` atendem às ações e aos cartões do painel. Os links preservam seus destinos.
- `Segments` atende às escolhas curtas e aos filtros de status com contagem. `Switch` controla os equipamentos e `Select` a identificação em Configurações.
- `Glass` compõe as barras de navegação, as etapas do Briefing, a entrada da chave, os controles de importação e a superfície das buscas. Cada busca mantém o próprio campo de edição porque a tela filtra os registros durante a digitação e restaura o cursor.
- As buscas, as opções descritivas, os campos de arquivo e as células editáveis do cronograma conservam os comportamentos próprios.
- `core/controles.css` adapta as medidas ao portal. `core/superficies.css` mantém as cores, os estados e o acabamento consistentes. A barra do Gantt vive em uma árvore DOM isolada, por isso importa esse arquivo também, após `modules/privado/gantt-semanal.css`.

Monte os controles antes de registrar eventos em uma tela nova. O elemento `escala-ui` desmonta o componente quando sai do documento. Se o pacote não carregar, a marcação base continua disponível.

## Recompilar

Use Node.js e npm. A partir da raiz do projeto, com a skill global `vitrea` instalada e acesso ao pacote privado, execute no PowerShell

```powershell
node "$HOME/.codex/skills/vitrea/scripts/prepare.mjs" ui
Set-Location -LiteralPath ui
npm ci --ignore-scripts
npm run build
```

O pacote original fica em `ui/vendor/vitrea-glass-1.1.0.tgz` e é ignorado pelo Git. Versione o código da integração, o lockfile e os três arquivos de execução e licenças em `assets/controles`. Atualize as referências de cache ao alterar os arquivos publicados.

## Conferência visual

1. Abra `admin.html#/gantt` em 390 × 844 e confira também 360 e 430 px de largura, uma tela horizontal e um desktop. A data de referência deve aparecer no calendário inicial. Somente a linha do tempo deve rolar horizontalmente.
2. Alterne entre Árvore, Por pessoa e Workload. Abra Filtros, Colunas e Visualização. Confira a rolagem dos menus e o fechamento com Esc. Abra uma tarefa e verifique se é possível ler o nome completo e fechar o painel.
3. Confira Nova obra, Novo cliente, a ficha do empreendimento e o painel individual da equipe. Em Configurações, teste a preferência de movimento e o seletor de nome.
4. No preenchimento livre do Briefing, alterne o padrão, selecione um equipamento e filtre os marcados. Visite as cinco etapas, confira a revisão e volte para validar o estado salvo. Use dados fictícios e evite envios reais nos testes.
