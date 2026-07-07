# Finanças Edi — Dashboard Financeiro PWA

Aplicação web desenvolvida com **HTML, CSS e JavaScript modular**, com foco em controle financeiro pessoal, responsividade, acessibilidade e experiência de uso semelhante a um aplicativo moderno.

O projeto permite cadastrar receitas, despesas, investimentos e metas financeiras, além de visualizar gráficos, projeções futuras, alertas de saldo negativo e exportar relatórios em PDF.

## Projeto publicado

Acesse o projeto online:

https://projeto-controle-financeiro-five.vercel.app/

## Repositório

https://github.com/edivandroreis4-netizen/projeto-controle-financeiro

---

## Funcionalidades

- Cadastro de receitas;
- cadastro de despesas;
- controle de investimentos;
- cadastro de metas financeiras;
- filtro mensal;
- histórico de transações;
- gráficos interativos;
- projeções futuras;
- alertas de saldo negativo;
- indicador de renda comprometida;
- visão rápida do mês;
- tema claro e escuro;
- perfil editável com nome e foto;
- exportação de relatório em PDF;
- instalação como aplicativo PWA;
- funcionamento básico offline;
- dados salvos localmente no navegador.

---

## Tecnologias utilizadas

- HTML5;
- CSS3;
- JavaScript modular;
- Chart.js;
- SweetAlert2;
- Day.js;
- Zod;
- jsPDF;
- Phosphor Icons;
- localStorage;
- PWA;
- GitHub;
- Vercel.

---

## Arquitetura do projeto

```text
projeto-controle-financeiro/
├── assets/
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
├── style.css
├── manifest.json
├── service-worker.js
└── README.md