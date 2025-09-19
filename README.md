# Frontend Analytics Next.js App

Um projeto Next.js com TypeScript focado em analytics frontend, com sistema de tracking de eventos, logs estruturados e dashboards no Grafana.

## 🚀 Funcionalidades

- **Next.js 15** com TypeScript e Tailwind CSS
- **Sistema de Analytics Frontend** para tracking de eventos
- **Grafana** para visualização de dashboards
- **Loki** para agregação de logs
- **Logging estruturado** (modo simplificado)
- **Tracking de eventos** (clicks, page views, time on page)
- **Middleware customizado** para logging de requisições
- **API routes** para coleta de eventos de analytics

## 📋 Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- pnpm (recomendado)

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd metrics
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie os serviços de monitoramento:
```bash
docker-compose up -d
```

4. Inicie a aplicação:
```bash
npm run dev
```

## 🔧 Serviços

A aplicação roda na porta **3002** (ou 3000 se disponível).

### Serviços de Monitoramento

- **Grafana**: http://localhost:3001 (admin/admin)
- **Loki**: http://localhost:3100

## 📊 Estrutura do Projeto

```
├── src/
│   ├── app/
│   │   ├── page.tsx                # Página principal
│   │   ├── about/page.tsx          # Página sobre
│   │   └── api/analytics/route.ts  # API para coleta de eventos
│   ├── components/
│   │   └── AnalyticsDemo.tsx       # Componente demo de analytics
│   ├── hooks/
│   │   └── useAnalytics.ts         # Hook React para analytics
│   ├── lib/
│   │   ├── analytics.ts            # Sistema de analytics frontend
│   │   └── logger.ts               # Logger estruturado
│   └── middleware.ts               # Middleware de logging
├── monitoring/
│   └── grafana/                    # Configurações do Grafana
│       ├── dashboards/             # Dashboards customizados
│       └── provisioning/           # Configurações automáticas
└── docker-compose.yml             # Grafana + Loki
```

## 🎯 Analytics Implementado

### Tracking de Eventos
- **Page Views**: Automaticamente rastreados em mudanças de rota
- **Button Clicks**: Rastreamento de interações com elementos
- **Time on Page**: Tempo de permanência nas páginas
- **Route Changes**: Navegação entre páginas

### Logging Estruturado
- Logs em formato JSON com Pino
- Compatível com edge runtime
- Correlação de eventos com session IDs

### Eventos Customizados
- Sistema flexível para eventos personalizados
- Metadata rica (user agent, timestamps, etc.)
- API centralizada para coleta de dados

## 🔍 Testando o Analytics

1. Acesse a aplicação: http://localhost:3002
2. Navegue entre as páginas (Home e About)
3. Use o componente "Analytics Demo" para gerar eventos
4. Clique nos botões para simular interações
5. Gere logs de erro e warning
6. Verifique os dashboards no Grafana: http://localhost:3001

## 📈 Dashboards

O projeto inclui um dashboard pré-configurado no Grafana com:
- **Error Logs**: Visualização de logs de erro
- **Warning Logs**: Visualização de logs de warning
- **Page Views**: Contador de visualizações de página
- **Button Clicks**: Contador de cliques em botões
- **Route Changes**: Contador de mudanças de rota
- **Events Timeline**: Timeline de todos os eventos

## 🐛 Troubleshooting

### Problemas com Edge Runtime
O projeto foi configurado para ser compatível com o edge runtime do Next.js, usando logging simplificado quando necessário.

### Portas em Uso
Se a porta 3000 estiver em uso, a aplicação automaticamente usará a porta 3002.

### Dependências OpenTelemetry
Alguns warnings sobre pacotes externos são normais e não afetam a funcionalidade.

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request


