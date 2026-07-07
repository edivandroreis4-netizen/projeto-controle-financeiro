# Finanças Edi

Dashboard financeiro responsivo desenvolvido com HTML, CSS e JavaScript modular.

## Funcionalidades

- Cadastro de receitas, despesas e investimentos
- Metas financeiras com progresso
- Alertas de saldo negativo e orçamento comprometido
- Filtro mensal e histórico de transações
- Gráficos interativos com Chart.js
- Projeções futuras
- Tema claro e escuro
- Exportação de relatório em PDF
- PWA instalável com funcionamento básico offline
- Persistência local com `localStorage`
- Menu lateral no desktop e navegação inferior no celular

## Bibliotecas

- Chart.js
- SweetAlert2
- Day.js
- Zod
- jsPDF

## Estrutura

```text
controle-financeiro/
├── assets/
│   ├── edivandro-lima.jpg
│   └── icons/
├── js/
│   ├── app.js
│   └── modules/
│       ├── charts.js
│       ├── reports.js
│       ├── storage.js
│       ├── utils.js
│       └── validators.js
├── index.html
├── manifest.json
├── service-worker.js
├── style.css
└── README.md
```

## Execução

Use o Live Server no VS Code ou publique em um servidor HTTPS. O modo PWA e o service worker não funcionam corretamente ao abrir o HTML diretamente pelo sistema de arquivos.

## Autor

Desenvolvido por Edivandro Lima.

## Correção mobile v5
- Eliminado o deslocamento horizontal da página.
- Cabeçalho reorganizado em blocos no celular.
- Filtro mensal e botão de nova transação agora ocupam a largura disponível.
- Cards, gráficos, rodapé e navegação inferior ajustados para telas estreitas.
- Cache PWA atualizado para `financas-edi-v5`.

## Atualização visual v7

- menu lateral mais compacto;
- estados vazios nos gráficos;
- barra de comprometimento da renda;
- visão rápida do mês;
- ícones Lucide padronizados;
- hierarquia visual refinada nos controles;
- melhorias de foco e acessibilidade.


## Versão 8 — Phosphor Duotone

- Substituição dos ícones Lucide por **Phosphor Icons Duotone**.
- Ícones padronizados no menu lateral, navegação inferior, cards, ações e estados vazios.
- Navegação mobile com ícones maiores e estado ativo mais legível.
- Cache PWA atualizado para `financas-edi-v8-phosphor`.
