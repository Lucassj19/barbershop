# BarberPro — Sistema de Gestão para Barbearia

Sistema completo de gestão para barbearias com autenticação JWT, controle de agendamentos, barbeiros, serviços e financeiro.

## 🚀 Stack Técnica

### Backend
- **Java 21** + **Spring Boot 3.2**
- **Spring Security** + **JWT** (autenticação stateless)
- **JPA/Hibernate** + **PostgreSQL**
- **Swagger/OpenAPI** (documentação automática)
- Clean Architecture, DTO Pattern, Repository Pattern

### Frontend
- **React 18** + **Vite**
- **TailwindCSS** (dark/light theme)
- **React Router 6**
- **Recharts** (gráficos)
- **React Hot Toast** (notificações)

### Infraestrutura
- **Docker** + **Docker Compose**
- **Nginx** (serve o frontend em produção)

---

## ⚡ Quick Start

### Opção 1: Docker Compose (recomendado)

```bash
git clone <repo>
cd barbershop
docker compose up -d
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui.html

### Opção 2: Desenvolvimento Local

**Pré-requisitos:** Java 21, Node 20, PostgreSQL

#### Backend
```bash
cd backend
# Configure o banco no application.yml ou via variáveis de ambiente
mvn spring-boot:run
```

#### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## 🔑 Credenciais de Acesso (seed)

| Perfil | Email | Senha |
|--------|-------|-------|
| Admin | admin@barbershop.com | admin123 |
| Barbeiro | barbeiro@barbershop.com | barber123 |
| Cliente | cliente@barbershop.com | client123 |

---

## 📋 Funcionalidades

### ✅ Autenticação
- Login e cadastro com JWT
- Refresh de sessão automático
- Níveis de acesso: Admin, Barbeiro, Cliente

### ✅ Dashboard (Admin)
- Métricas em tempo real
- Gráficos de receita e agendamentos
- Agenda do dia

### ✅ Agenda
- Navegação por semana
- Criação de agendamentos
- Confirmar / Concluir / Cancelar
- Prevenção de conflito de horários

### ✅ Barbeiros
- CRUD completo
- Perfil com especialidade, bio e comissão
- Avaliações

### ✅ Serviços
- CRUD completo
- Preço e duração por serviço

### ✅ Clientes
- Histórico de visitas
- Busca por nome/email

### ✅ Financeiro
- Registro de pagamentos
- Múltiplos métodos (PIX, Cartão, Dinheiro)
- Receita por período

---

## 🏗️ Estrutura do Projeto

```
barbershop/
├── backend/
│   ├── src/main/java/com/barbershop/
│   │   ├── config/          # SecurityConfig, CorsConfig, OpenApi, DataLoader
│   │   ├── controller/      # REST Controllers
│   │   ├── dto/             # Request e Response DTOs
│   │   │   ├── request/
│   │   │   └── response/
│   │   ├── entity/          # JPA Entities
│   │   ├── enums/           # Role, AppointmentStatus, PaymentStatus, PaymentMethod
│   │   ├── exception/       # GlobalExceptionHandler, Custom Exceptions
│   │   ├── repository/      # Spring Data JPA Repositories
│   │   ├── security/        # JwtService, JwtAuthFilter
│   │   └── service/         # Service interfaces e implementations
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios + serviços de API
│   │   ├── components/
│   │   │   ├── common/      # Modal, Badge, LoadingSpinner, EmptyState, ConfirmDialog
│   │   │   └── layout/      # Sidebar, AppLayout
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── pages/           # LoginPage, RegisterPage, DashboardPage, AgendaPage...
│   │   └── utils/           # statusHelpers, formatters
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.js
│
├── docker-compose.yml
└── README.md
```

---

## 🗄️ Modelo de Banco de Dados

| Tabela | Descrição |
|--------|-----------|
| `users` | Usuários (admin, barbeiro, cliente) |
| `barbers` | Perfil do barbeiro (especialidade, comissão) |
| `clients` | Perfil do cliente (histórico de visitas) |
| `services` | Serviços oferecidos (preço, duração) |
| `appointments` | Agendamentos com status e conflito de horário |
| `payments` | Pagamentos vinculados a agendamentos |
| `barber_schedules` | Horários disponíveis por barbeiro |

---

## 🔒 Segurança

- Autenticação stateless com JWT (sem session)
- Senhas com BCrypt
- Autorização por roles via `@PreAuthorize`
- CORS configurável via environment
- Tratamento global de exceções com respostas padronizadas

---

## 📖 API Docs

Acesse http://localhost:8080/swagger-ui.html para a documentação interativa completa.
