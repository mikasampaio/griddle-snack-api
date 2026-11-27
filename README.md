# 🍔 Griddle Snack — API

API REST da hamburgueria Griddle Snack: catálogo, autenticação, pedidos e um painel administrativo.

Construída em **Node.js + Express**, com **persistência poliglota** — **PostgreSQL** (via Sequelize) para o domínio relacional (usuários, produtos, categorias, páginas, avaliações, configurações) e **MongoDB** (via Mongoose) para os **pedidos**, que têm estrutura flexível e alto volume de escrita.

> Frontend: [Griddle Snack — Frontend](../codeburger-frontend).

---

## ✨ Funcionalidades
- **Autenticação JWT** com senhas em hash (bcrypt) e middleware de autorização.
- **Catálogo**: produtos (com upload de imagem, ofertas/descontos, ingredientes, descrição) e categorias.
- **Pedidos**:
  - Checkout de **convidado ou usuário logado** (autenticação opcional) — convidado gera uma **conta prévia**.
  - Dados de entrega (endereço, contato, forma de pagamento, troco).
  - **Acompanhamento público por ID** e **listagem dos pedidos do usuário** logado.
  - Atualização de status restrita a administradores.
- **CMS leve**: páginas legais, avaliações de produtos e configurações da loja.
- **CORS configurável** por ambiente e **migrations/seeds** versionadas.

---

## 🛠️ Stack

| Área | Tecnologias |
|------|-------------|
| Runtime | **Node.js**, **Express** |
| Banco relacional | **PostgreSQL** + **Sequelize** |
| Banco de documentos | **MongoDB** + **Mongoose** |
| Auth | **JWT** (jsonwebtoken), **bcrypt** |
| Validação | **Yup** |
| Upload | **Multer** |
| Infra | **Docker Compose**, dotenv, **Sucrase** (ESM) |

---

## 🏛️ Arquitetura

Padrão em camadas sobre o Express:

```
src/
├── app/
│   ├── controllers/   # regras de entrada/saída por recurso
│   ├── models/        # modelos Sequelize (PostgreSQL)
│   ├── schemas/       # schemas Mongoose (MongoDB — Order)
│   └── middlewares/   # auth, optionalAuth
├── config/            # database, auth, multer
├── database/
│   ├── index.js       # conexões Postgres + Mongo
│   └── migrations/    # migrations e seeds (sequelize-cli)
├── routes.js          # rotas (públicas → autenticadas)
└── server.js
```

**Por que dois bancos?** Produtos, usuários e categorias são relacionais e se beneficiam de integridade e _joins_ (PostgreSQL). Pedidos guardam um _snapshot_ dos itens e dados do cliente no momento da compra — um documento auto-contido que evolui de forma independente, caso de uso ideal para MongoDB.

---

## 🚀 Começando

### Pré-requisitos
- Node.js 18+
- Docker (para subir PostgreSQL e MongoDB) ou instâncias locais dos dois.

### 1. Subir os bancos
```bash
docker compose up -d
```

### 2. Configurar e instalar
```bash
cp .env.example .env
npm install
```

### 3. Migrations e seeds
```bash
npx sequelize-cli db:migrate
```
Os _seeds_ criam categorias iniciais e os usuários:

| Papel | E-mail | Senha |
|-------|--------|-------|
| Admin | `admin@griddle.com` | `admin123` |
| Cliente | `cliente@griddle.com` | `cliente123` |

### 4. Rodar
```bash
npm run dev     # nodemon
```
API em `http://localhost:3001`.

### Variáveis de ambiente
| Variável | Descrição |
|----------|-----------|
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASS` / `DB_NAME` | PostgreSQL |
| `MONGO_URL` | String de conexão do MongoDB |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Assinatura e validade do token |
| `PORT` | Porta HTTP (padrão 3001) |
| `CORS_ORIGIN` | Origens permitidas (vírgula-separado); vazio reflete a origem em dev |

---

## 📡 Endpoints principais

### Públicos
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/users` | Cadastro |
| `POST` | `/sessions` | Login (retorna JWT) |
| `GET` | `/products` · `/products/:id` | Catálogo |
| `GET` | `/categories` | Categorias |
| `GET` | `/products/:productId/reviews` | Avaliações |
| `GET` | `/pages` · `/pages/:slug` | Páginas legais |
| `GET` | `/settings` | Configurações da loja |
| `POST` | `/orders` | Criar pedido (convidado ou logado) |
| `GET` | `/orders/:id` | Acompanhar pedido |

### Autenticados
| Método | Rota | Acesso |
|--------|------|--------|
| `GET` | `/orders/mine` | Usuário logado |
| `GET` | `/orders` | Admin (todos os pedidos) |
| `PUT` | `/orders/:id` | Admin (status) |
| `POST/PUT/DELETE` | `/products`, `/categories` | Admin (com upload) |
| `POST/PUT/DELETE` | `/products/:productId/reviews` | Usuário logado |
| `POST/PUT` | `/pages`, `/settings` | Admin |

Imagens servidas em `/product-file` e `/category-file`.

---

## 🔗 Projetos relacionados
- [Griddle Snack — Frontend](../codeburger-frontend) — SPA em React + TypeScript.
