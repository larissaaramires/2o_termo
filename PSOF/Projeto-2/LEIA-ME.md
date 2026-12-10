# Garage Prime: integração do site com o banco de dados

## Como ficou a estrutura

```
SENAI/
├── BCD/
│   └── oficina.sql          → script do banco (MySQL)
├── BACKEND/                 → API em Node.js (pasta NOVA)
│   ├── server.js            → liga o servidor e serve o site
│   ├── db.js                → conexão com o MySQL
│   ├── util.js              → funções de apoio
│   ├── .env.example         → modelo das configurações do banco
│   ├── package.json
│   └── rotas/               → uma rota para cada parte do sistema
│       ├── login.js
│       ├── dashboard.js     → números dos cards
│       ├── ordens.js
│       ├── clientes.js
│       ├── veiculos.js
│       ├── pecas.js
│       ├── servicos.js
│       └── apoio.js         → funcionários, fornecedores e categorias
└── LIMA/                    → site (front-end)
    ├── index.html, login.html, corpo.html, todasOrdens.html
    ├── CSS/                 → integracao.css é NOVO (estilo das listas e formulários)
    ├── IMG/
    └── JS/                  → pasta NOVA
        ├── api.js           → conversa com o backend (fetch)
        ├── componentes.js   → formulário em janela, avisos e máscaras
        ├── login.js
        ├── corpo.js
        └── todasOrdens.js
```

## Como funciona

```
 Navegador (HTML + JS)  ──fetch──►  BACKEND (Node/Express)  ──SQL──►  MySQL (GARAGE_PRIME)
        ◄────────── JSON ──────────          ◄────── linhas ──────
```

O HTML **não fala direto com o banco** (isso seria inseguro e não é possível no navegador).
O JavaScript do site chama a API (`/api/clientes`, `/api/ordens`...), e a API faz o SQL no MySQL.

## Passo a passo para rodar

### 1. Banco de dados
Abra o **MySQL Workbench** e execute o arquivo `BCD/oficina.sql` inteiro (ícone do raio ⚡).
Isso cria o banco `GARAGE_PRIME` com todos os dados de teste.

### 2. Instalar o Node.js
Se ainda não tiver, baixe em https://nodejs.org (versão LTS).

### 3. Configurar a senha do MySQL
Na pasta `BACKEND`, faça uma cópia do arquivo `.env.example` com o nome **`.env`**
e coloque a senha do seu MySQL:

```
DB_USER=root
DB_PASSWORD=sua_senha_aqui
```

### 4. Instalar e ligar o servidor
Abra o terminal **dentro da pasta BACKEND** (no VS Code: botão direito na pasta → *Open in Integrated Terminal*):

```bash
npm install     # só na primeira vez (baixa express, mysql2, cors e dotenv)
npm start
```

Vai aparecer: `Garage Prime rodando em http://localhost:3000`

### 5. Abrir o site
Acesse **http://localhost:3000** no navegador.

> Também funciona pelo **Live Server**, desde que o `npm start` esteja rodando.

Para testar se o banco conectou: http://localhost:3000/api/status

## Login de teste
- **Usuário:** e-mail de um funcionário ativo, ex.: `alexandre.vieira@oficina.com`
- **Senha:** CPF desse funcionário, ex.: `123.456.789-01` (com ou sem pontos e traço)

Funcionários inativos (Renato Coelho e Wellington Moraes) não conseguem entrar.

## O que cada botão faz agora

| Página / seção | O que faz |
|---|---|
| Login | Confere e-mail + CPF na tabela FUNCIONARIO |
| Início (cards) | Conta ordens do dia, concluídas, pendentes e em andamento |
| Ordens de Serviço | Mostra as 3 ordens mais recentes (clique para editar) |
| Agenda | Próximas ordens não finalizadas; **+ Adicionar compromisso** abre uma nova ordem |
| Clientes / Veículos / Peças / Serviços | Pesquisa ao digitar, **Cadastrar**, **Editar** e **Excluir** |
| Peças (cards) | Total de peças e quantas estão com estoque baixo (≤ 7) |
| Histórico | Ordens FINALIZADAS com valor total |
| Todas as ordens | Filtros por status, pesquisa, trocar status, editar, excluir e nova ordem |
| Sair | Encerra a sessão e volta para o login |

Páginas internas sem login redirecionam para o login.

## Rotas da API (para a apresentação)

| Método | Rota | Função |
|---|---|---|
| POST | /api/login | Login do funcionário |
| GET | /api/dashboard | Números dos cards |
| GET | /api/ordens?status=&busca=&agenda=1&limite= | Lista ordens |
| POST | /api/ordens | Nova ordem (com transação: ordem + item) |
| PUT | /api/ordens/:id | Edita ordem |
| PATCH | /api/ordens/:id/status | Troca só o status |
| DELETE | /api/ordens/:id | Exclui ordem e seus itens |
| GET/POST | /api/clientes | Lista (com ?busca=) / cadastra |
| PUT/DELETE | /api/clientes/:id | Edita / exclui |
| GET/POST/PUT/DELETE | /api/veiculos, /api/pecas, /api/servicos | Mesmo padrão |
| GET | /api/funcionarios, /api/fornecedores, /api/categorias | Listas para os selects |

## Problemas comuns

- **"Não foi possível falar com o servidor"**: o `npm start` não está rodando.
- **"Usuário ou senha do MySQL incorretos"**: confira o arquivo `.env`.
- **"O banco GARAGE_PRIME não existe"**: rode o `oficina.sql`.
- **"Não é possível excluir: este registro está ligado..."**: é a chave estrangeira funcionando
  (ex.: cliente que tem veículo). Exclua primeiro o que depende dele.