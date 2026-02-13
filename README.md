# Aurora Dashboard

Dashboard de acompanhamento de onboarding de alunos da **Academia Lendaria**. Monitore seus alunos em tempo real com analytics avancados, visualizacao de rede neural e integracoes automatizadas.

![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-2.39-3ECF8E?logo=supabase&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4-FF6384?logo=chartdotjs&logoColor=white)
![Railway](https://img.shields.io/badge/Railway-Deploy-0B0D0E?logo=railway&logoColor=white)

---

## Funcionalidades

- **Dashboard em Tempo Real** - Metricas de alunos, taxa de engajamento, alunos travados/em risco
- **Visualizacao Neural (Aurora)** - Animacao canvas com 80 nos interativos representando conexoes
- **Graficos Analiticos** - Dias de onboarding (barra), distribuicao de status (doughnut)
- **Tabela de Alunos** - CRUD completo com status, follow-ups, score e acoes
- **Relatorios** - Filtros por periodo, grafico de evolucao, funil, exportacao PDF
- **Configuracoes** - Tema claro/escuro, notificacoes, integracoes, idioma
- **Internacionalizacao** - Portugues (BR) e Ingles (US)
- **Integracao n8n** - Webhooks bidirecionais para automacao de workflows
- **Sync em Tempo Real** - Supabase Realtime para atualizacoes instantaneas
- **PWA** - Service worker para funcionamento offline

---

## Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| Build | Vite 5.0 |
| Frontend | Vanilla JavaScript (ES6 Modules) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| Charts | Chart.js 4.4 |
| Visualizacao | Canvas API (rede neural) |
| Automacao | n8n (webhooks) |
| Deploy | Railway |

---

## Inicio Rapido

### Pre-requisitos

- Node.js 16+
- Conta no [Supabase](https://supabase.com) (gratuito)
- Instancia [n8n](https://n8n.io) (opcional, para automacao)

### Instalacao

```bash
git clone https://github.com/vianadanielviana/Dashboard_Aurora.git
cd Dashboard_Aurora
npm install
```

### Configuracao

Copie o arquivo de ambiente e preencha com suas credenciais:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key-aqui
```

> As credenciais estao em **Supabase Dashboard > Settings > API**

### Executar

```bash
npm run dev        # Servidor de desenvolvimento (porta 3000)
npm run build      # Build de producao
npm run preview    # Preview do build
```

---

## Estrutura do Projeto

```
Dashboard_Aurora/
├── index.html              # Dashboard principal
├── login.html              # Pagina de login
├── register.html           # Pagina de registro
├── main.js                 # Entry point (inicializa modulos)
├── vite.config.js          # Configuracao Vite
├── railway.json            # Deploy Railway
├── manifest.json           # PWA manifest
├── sw.js                   # Service worker
│
├── src/                    # Modulos da aplicacao
│   ├── app.js              # Inicializacao e tabela de alunos
│   ├── auth.js             # Autenticacao (Supabase Auth)
│   ├── charts.js           # Graficos Chart.js
│   ├── components.js       # Componentes UI reutilizaveis
│   ├── configuracoes.js    # Logica da pagina de configuracoes
│   ├── digital-brain.js    # Visualizacao rede neural (Canvas)
│   ├── export.js           # Exportacao PDF/CSV
│   ├── i18n.js             # Internacionalizacao (pt-BR / en-US)
│   ├── n8nIntegration.js   # Integracao webhooks n8n
│   ├── relatorios.js       # Pagina de relatorios
│   ├── router.js           # Roteamento hash-based
│   ├── supabase.js         # Cliente Supabase e operacoes CRUD
│   └── syncService.js      # Sync de dados externos
│
├── styles/                 # Design System CSS
│   ├── main.css            # Tokens, layout, componentes
│   ├── components.css      # Cards, botoes, badges
│   ├── auth.css            # Paginas de autenticacao
│   ├── responsive.css      # Breakpoints mobile/tablet/desktop
│   └── accessibility.css   # WCAG 2.1 AA compliance
│
└── icons/                  # Icones PWA (72x72 a 512x512)
```

---

## Database Schema

Tabela principal: `aluno_acompanhamento`

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `id` | UUID | Chave primaria |
| `nome` | TEXT | Nome do aluno |
| `telefone` | TEXT | Telefone ou email de contato |
| `status` | TEXT | `empenhado`, `engajado`, `travado`, `risco`, `concluido` |
| `data_compra` | TIMESTAMP | Data de matricula |
| `resumo` | TEXT | Observacoes sobre o aluno |
| `status_acompanhamento` | TEXT | Etapa atual do onboarding |
| `quantidade_follow_up` | INT | Total de follow-ups realizados |
| `follow_up` | TIMESTAMP | Data do proximo follow-up |
| `created_at` | TIMESTAMP | Criacao do registro |

---

## Integracao n8n

O dashboard envia eventos via webhook para n8n:

| Evento | Trigger |
|--------|---------|
| `aluno.criado` | Novo aluno cadastrado |
| `aluno.status_changed` | Mudanca de status |
| `aluno.travado` | Aluno travado por X dias |
| `aluno.em_risco` | Aluno em situacao de risco |
| `onboarding.completo` | Onboarding finalizado |

Configure o webhook em **Configuracoes > Integracoes** dentro do dashboard.

---

## Design System

**Academia Lendaria v4.1** com suporte a tema claro e escuro.

- **Cores:** Gold (#c9b298) como accent, paleta completa com tokens CSS
- **Tipografia:** Inter (UI) + Source Serif 4 (texto longo)
- **Grid:** Sistema de 8px
- **Acessibilidade:** WCAG 2.1 AA, navegacao por teclado, ARIA labels

---

## Deploy

### Railway

O projeto esta configurado para deploy automatico no Railway:

```json
{
  "build": {
    "buildCommand": "npm install && npm run build"
  },
  "deploy": {
    "startCommand": "npx vite preview --host 0.0.0.0 --port $PORT --open false"
  }
}
```

Configure as variaveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no painel do Railway.

---

## Licenca

Este projeto foi desenvolvido para a **Academia Lendaria**.
