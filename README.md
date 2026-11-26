# Descrição

Responsável pelo desenvolvimento de uma aplicação Back-End utilizando Node.js, com a utilização de banco de dados relacional PostgreSQL e não relacional MongoDB. Implementação do banco de dados PostgreSQL, definindo tabelas elaboradas para produtos, categorias e usuários, e do banco de dados MongoDB para armazenar dados não estruturados, proporcionando facilidade na gestão de informações relacionadas a pedidos. Utilização do Sequelize como ORM, criando migrações, modelos e controladores no PostgreSQL. Utilização do Docker para criar containers virtuais. Implementação de ESLint e Prettier para garantir código limpo e legível. Implementação de JWT (JSON Web Tokens) para criar tokens seguros, garantindo a autenticação e autorização para os usuários. Uso de bcrypt para criptografar senhas, reforçando a segurança dos dados dos usuários.

# Sistema de API de Hamburgueria (Back-End)




## Descrição detalhadas


- Responsável pelo desenvolvimento de aplicação Back-End, utilizando-o Node.js;
- Utilização de banco de dados relacional (PostgreSQL) e não relacional (MongoDB);
- Implementação de banco de dados PostgreSQL, definindo tabelas elaboradas para produtos, categorias e usuários;
- Implementação de banco de dados MongoDB para armazenar dados não estruturados, proporcionando facilidade na gestão de informações relacionadas a pedidos;
- Utilização do Sequelize para ORM, criando migrações, modelos e controladores no PostgreSQL;
- Utilização do Docker para criar containers virtuais;
- Implementação de boas práticas de codificação,incluindo o uso de ESLint e Prettier para garantir código limpo e legível;
- Implementação de JWT (JSON Web Tokens) para criar tokens seguros, garantindo a autenticação e autorização para os usuários;
- Uso de bcrypt para criptografar senhas, reforçando a segurança dos dados dos usuários.


## Tecnologias utilizadas

<p align="center">
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=nodejs,express,sequelize,postgresql,mongodb,docker,linux,git,vscode&perline=14" />
  </a>
</p>

## Como rodar localmente

Pré-requisitos: **Node 18+**, **Yarn** e **Docker**.

```bash
# 1. Variáveis de ambiente
cp .env.example .env        # ajuste os valores se quiser

# 2. Subir Postgres + MongoDB
docker compose up -d

# 3. Dependências
yarn

# 4. Criar as tabelas
yarn sequelize db:migrate

# 5. Rodar a API (http://localhost:3001)
yarn dev
```

> As portas dos bancos ficam no `.env` (Postgres em `5434`, Mongo em `27017`).
> O front (Interface-DevClub) consome `http://localhost:3001` — suba a API antes.

### Variáveis de ambiente (`.env`)

| Variável | Descrição |
|---|---|
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASS` / `DB_NAME` | Conexão Postgres |
| `MONGO_URL` | Conexão MongoDB (pedidos) |
| `JWT_SECRET` | Segredo de assinatura do JWT |
| `JWT_EXPIRES_IN` | Validade do token (ex.: `5d`) |
| `PORT` | Porta da API |
| `CORS_ORIGIN` | Origens permitidas (vírgula-separado); vazio = reflete a origem em dev |

> O primeiro usuário é criado via `POST /users`. Para promovê-lo a admin (necessário para cadastrar produtos/categorias), atualize a coluna `admin` para `true` na tabela `Users`.
