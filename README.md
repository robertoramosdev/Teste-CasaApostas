# 🚀 Desafio Fullstack — Cadastro de Clientes e Contatos

Sistema Fullstack desenvolvido para o desafio técnico de vaga **Fullstack Júnior/Pleno**.

A aplicação permite:

- Cadastro de clientes
- Cadastro de contatos
- Relacionamento entre clientes e múltiplos contatos
- Operações completas de CRUD
- Visualização de relatório em tela
- Interface moderna e responsiva

---

# 🛠 Tecnologias Utilizadas

## Frontend
- React
- Vite
- TanStack Router
- TanStack Start (SSR)
- TailwindCSS

## Backend
- Node.js
- Express
- Prisma ORM
- Swagger

## Banco de Dados
- PostgreSQL

---

# 📋 Funcionalidades

## 👤 Clientes
- Criar cliente
- Editar cliente
- Visualizar cliente
- Excluir cliente

Campos:
- Nome completo
- E-mail
- Telefone
- Data de registro

---

## 📞 Contatos
- Criar contato
- Editar contato
- Visualizar contato
- Excluir contato

Campos:
- Nome completo
- E-mail
- Telefone

---

## 🔗 Relacionamento
- Um cliente pode possuir múltiplos contatos vinculados

---

## 📊 Relatório
- Visualização em tela contendo:
  - Dados do cliente
  - Lista de contatos vinculados

---

# ⚙️ Pré-requisitos

Antes de iniciar, certifique-se de possuir instalado:

- Node.js 18+
- npm
- PostgreSQL

---

# 🔧 Configuração do Backend

Acesse a pasta do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

---

## 🔐 Configuração do `.env`

Crie um arquivo `.env` na raiz do backend:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/database"
PORT=3000
```

---

# 🗄 Configuração do Prisma

Execute o comando abaixo para criar a estrutura do banco de dados:

```bash
npx prisma migrate dev --name init
```

Depois gere o Prisma Client:

```bash
npx prisma generate
```

---

## ▶️ Executando o Backend

```bash
npm run dev
```

Servidor disponível em:

```text
http://localhost:3000
```

---

## 📄 Documentação da API

A documentação Swagger ficará disponível em:

```text
http://localhost:3000/docs
```

A API utiliza:

- Express
- Prisma ORM
- Swagger
- Helmet
- CORS
- Middleware global de tratamento de erros

---

# 💻 Configuração do Frontend

Acesse a pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

---

## ▶️ Executando o Frontend

```bash
npm run dev
```

Aplicação disponível em:

```text
http://localhost:5173
```

---

# ✨ Frontend

O frontend utiliza:

- SSR com TanStack Start
- React Hydration
- TailwindCSS
- Componentização moderna
- TanStack Router

---

# 📦 Scripts Disponíveis

## Backend

```bash
npm run dev
npm run build
npm run start
```

## Frontend

```bash
npm run dev
npm run build
npm run preview
```

---

# 🛠 Troubleshooting

## 1. Erros de Hydration no Console

Mensagens como:

```text
data-gr-ext-installed
data-new-gr-c-s-check-loaded
```

são causadas por extensões do navegador como:

- Grammarly
- LanguageTool

Esses avisos:

- NÃO são erros do projeto
- NÃO impactam o funcionamento
- já estão tratados com `suppressHydrationWarning`

Podem ser ignorados.

---

## 2. Erro `403 get_template_list`

Esse erro normalmente é causado por extensões externas do navegador.

Ele:

- NÃO vem da API do projeto
- NÃO afeta a aplicação
- pode ser ignorado

---



# ✅ Requisitos Atendidos

- CRUD de clientes
- CRUD de contatos
- Relacionamento cliente → contatos
- Relatório em tela
- API documentada com Swagger
- Estrutura Fullstack moderna
- Documentação completa de instalação e execução

---

# 📄 Licença

Projeto desenvolvido exclusivamente para fins de avaliação técnica.
