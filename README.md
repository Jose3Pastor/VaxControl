# VaxControl

Sistema web de gerenciamento de vacinas e pacientes: cadastro de vacinas, pacientes e seus históricos de aplicação, controle de acesso por perfil (administrador/funcionário) e um painel de relatórios analíticos.

> Projeto acadêmico da disciplina de Desenvolvimento de Plataformas Web (UNIFOR), desenvolvido em equipe. Este repositório é uma versão reorganizada para portfólio — ver [Equipe e contexto acadêmico](#equipe-e-contexto-acadêmico) e [Evoluções pós-entrega](#evoluções-pós-entrega).

## Screenshots

<!-- Substitua os caminhos abaixo pelas imagens reais (ex.: docs/img/login.png) -->

| Tela | Imagem |
|------|--------|
| Login | _(adicionar screenshot)_ |
| Dashboard | _(adicionar screenshot)_ |
| Gestão de vacinas | _(adicionar screenshot)_ |
| Pacientes | _(adicionar screenshot)_ |
| Relatórios | _(adicionar screenshot)_ |

## Stack e arquitetura

- **Frontend:** React 19 + Vite, React Router, Tailwind CSS, PrimeReact, Chart.js, Axios
- **Backend:** Node.js + Express 5, arquitetura em camadas (rotas → controllers → models)
- **Banco de dados:** MongoDB + Mongoose
- **Autenticação:** login com bcrypt e emissão de **JWT**; middleware de autorização no backend (ver [Evoluções pós-entrega](#evoluções-pós-entrega))

Organização do repositório (monorepo):

```
.
├── backend/            API Express + Mongoose
│   ├── src/
│   │   ├── config/     conexão com o MongoDB
│   │   ├── models/     schemas Mongoose (User, Vacina, Paciente)
│   │   ├── controllers/
│   │   ├── middleware/  requireAuth / requireAdmin (JWT)
│   │   ├── routes/
│   │   ├── seed.js     popula o banco com dados de exemplo
│   │   └── server.js
│   └── .env.example
├── frontend/           aplicação React + Vite
├── docker-compose.yml  MongoDB local
└── README.md
```

## Executando localmente

Pré-requisitos: **Node.js 18+** e **Docker** (para subir o MongoDB).

### 1. Clonar e configurar variáveis de ambiente

```bash
git clone <url-do-repositorio>
cd DevWeb

# copie o exemplo e ajuste se necessário
cp backend/.env.example backend/.env
# gere um segredo para o JWT e cole em JWT_SECRET dentro de backend/.env
openssl rand -hex 32
```

### 2. Subir o MongoDB

**Docker (recomendado):**

```bash
docker compose up -d
```

**macOS sem Docker Desktop — alternativa com Colima:**

```bash
brew install colima docker docker-compose
colima start
docker-compose up -d      # usa o mesmo docker-compose.yml
```

### 3. Backend

```bash
cd backend
npm install
npm run seed     # popula vacinas, pacientes e usuários de teste
npm run dev      # sobe a API em http://localhost:3001
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev      # sobe o app em http://localhost:5173
```

### Credenciais de acesso (criadas pelo seed)

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Administrador | `admin@vaxcontrol.com` | `admin123` |
| Funcionário | `maria@vaxcontrol.com` | `func123` |

> O cadastro de novos usuários é restrito a administradores; por isso o primeiro administrador é criado pelo `npm run seed`. As senhas são armazenadas com hash bcrypt.

## Funcionalidades

### Implementadas

- Autenticação por e-mail/senha (bcrypt) com emissão de JWT
- Controle de acesso por perfil (admin/funcionário), no frontend e no backend
- CRUD de vacinas (incluindo cadastro em lote)
- CRUD de pacientes e registro do histórico de aplicações
- Gestão de usuários/funcionários (restrita a admin)
- Painel de relatórios analíticos (aplicações por mês, por tipo, por fabricante, faixa etária, doses, vencimentos, ativas × vencidas, entre outros)

### Escopo especificado ainda não implementado

Registrado honestamente como trabalho futuro (não presente no código atual):

- Controle de **estoque e lotes** de vacinas (hoje existe apenas o campo `lotePadrao` na vacina; não há entidade de estoque nem movimentações)
- Vínculo entre a **aplicação e o funcionário** que a realizou (o relatório "aplicações por funcionário" é, por isso, um placeholder)
- **QR Code** para pacientes/vacinas
- **Recuperação de senha** (a tela "Esqueci minha senha" existe, mas não há endpoint correspondente no backend)

## Evoluções pós-entrega

A versão entregue na disciplina autenticava o usuário comparando a senha com bcrypt, **mas não emitia token de sessão e as rotas da API não possuíam middleware de autorização** — qualquer requisição direta à API era aceita sem autenticação. A proteção de acesso existia apenas no frontend.

Ao preparar este repositório, **implementei (José Pastor)** a camada de autenticação por token:

- Emissão de JWT no login (payload com `id` e `tipo`, expiração de 1 dia)
- Middleware `requireAuth` protegendo as rotas de vacinas, pacientes, relatórios e a gestão de usuários
- Guarda `requireAdmin` restringindo **toda a gestão de usuários** (listar, criar, editar e excluir) a administradores
- Envio automático do token pelo frontend (interceptor Axios) e logout automático ao receber `401`

## Limitações conhecidas

- **Token no `localStorage`:** o JWT é guardado no `localStorage`, o que o expõe a ataques de XSS. Uma alternativa mais segura seria armazená-lo em um cookie `httpOnly`. A escolha atual foi consciente, dado o escopo acadêmico do projeto e para manter a compatibilidade com a estrutura existente do frontend.
- **Sem refresh token:** ao expirar (1 dia), o usuário precisa efetuar login novamente.
- **Autorização por perfil no backend:** o backend hoje aplica dois níveis — "autenticado" (vacinas, pacientes, relatórios) e "admin" (toda a gestão de usuários). Regras mais finas por perfil em outras rotas (ex.: restringir exclusões a admin) permanecem como evolução futura.

## Equipe e contexto acadêmico

Projeto desenvolvido em equipe na disciplina de Desenvolvimento de Plataformas Web (UNIFOR):

- **Tiago Paik Monteiro** — gestão de projeto e documentação técnica
- **João Victor Feijó Vasconcelos** — back-end (Node.js, MongoDB)
- **José Pastor** — front-end em React e integração com a API _(e a camada de autenticação JWT descrita em [Evoluções pós-entrega](#evoluções-pós-entrega))_
- **Paulo Shizuo** — design de interface (Figma)
