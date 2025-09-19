# 🔧 Guia de Instalação das Dependências

## ❌ Problema Atual
A aplicação está rodando em **modo simplificado** porque as dependências do Grafana Faro e OpenTelemetry não foram instaladas corretamente.

## ✅ Solução

### 1. **Instalar Dependências Manualmente**

```bash
# Limpar cache e dependências
rm -rf node_modules package-lock.json pnpm-lock.yaml

# Instalar dependências principais
npm install

# Instalar dependências de observabilidade
npm install @grafana/faro-web-sdk@^1.7.4
npm install @opentelemetry/api@^1.9.0
npm install @opentelemetry/auto-instrumentations-web@^0.41.0
npm install @opentelemetry/exporter-trace-otlp-http@^0.205.0
npm install @opentelemetry/instrumentation@^0.205.0
npm install @opentelemetry/resources@^2.1.0
npm install @opentelemetry/sdk-trace-web@^2.1.0
npm install @opentelemetry/semantic-conventions@^1.37.0
```

### 2. **Verificar Instalação**

```bash
# Verificar se as dependências foram instaladas
npm list | grep -E "(faro|opentelemetry)"

# Deve mostrar algo como:
# ├── @grafana/faro-web-sdk@1.7.4
# ├── @opentelemetry/api@1.9.0
# ├── @opentelemetry/auto-instrumentations-web@0.41.0
# └── ...
```

### 3. **Reativar Stack Completa**

Após instalar as dependências, descomente as linhas em:

#### `src/lib/observability.ts`:
```typescript
// Descomentar estas linhas:
import { initFaro, useFaro } from './faro';
import { initTelemetry, useTelemetry } from './telemetry';

// E dentro da classe:
this.faro = initFaro();
this.telemetry = initTelemetry();
```

#### `src/components/AnalyticsDemo.tsx`:
```typescript
// Restaurar funcionalidades completas do Faro e OpenTelemetry
```

### 4. **Reiniciar Aplicação**

```bash
# Parar aplicação atual (Ctrl+C)
# Reiniciar
npm run dev
```

## 🎯 **Stack Completa Após Instalação**

### **Funcionalidades Ativadas:**
- ✅ **Grafana Faro** - RUM, Performance, Core Web Vitals
- ✅ **OpenTelemetry** - Distributed Tracing
- ✅ **Analytics Customizado** - Eventos de negócio
- ✅ **Correlação Automática** - Entre todos os sistemas

### **URLs de Acesso:**
- **Aplicação**: http://localhost:3002
- **Grafana**: http://localhost:3001 (admin/admin)
- **Jaeger**: http://localhost:16686

### **Dashboards Disponíveis:**
1. **🚀 Unified Frontend Observability** - Visão geral completa
2. **🔗 Faro + OpenTelemetry Correlation** - Correlação entre sistemas

## 🚨 **Status Atual**

### **✅ Funcionando:**
- Analytics customizado
- Logs estruturados
- Event tracking básico
- API de coleta de eventos
- Dashboards do Grafana

### **⏳ Aguardando Instalação:**
- Grafana Faro (RUM + Performance)
- OpenTelemetry (Distributed Tracing)
- Correlação automática entre sistemas
- Instrumentação avançada

## 🔄 **Próximos Passos**

1. **Instalar dependências** seguindo o guia acima
2. **Reativar código** comentado
3. **Testar stack completa** 
4. **Explorar dashboards** unificados
5. **Customizar conforme necessário**

---

**Nota**: A aplicação está funcionando perfeitamente em modo simplificado. As dependências são necessárias apenas para ativar as funcionalidades avançadas de RUM e distributed tracing.
