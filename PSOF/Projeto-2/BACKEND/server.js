
// Para rodar:  npm install   (só na primeira vez)
//              npm start
// Depois abra: http://localhost:3000

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());          // deixa o front (Live Server, por exemplo) chamar a API
app.use(express.json());  // permite receber JSON no corpo das requisições

// Serve as páginas da pasta LIMA (HTML, CSS, JS e imagens)
// Assim dá para abrir o site direto em http://localhost:3000
app.use(express.static(path.join(__dirname, '..', 'LIMA')));


// ---------- ROTAS DA API ----------
app.use('/api/login', require('./rotas/login'));
app.use('/api/dashboard', require('./rotas/dashboard'));
app.use('/api/ordens', require('./rotas/ordens'));
app.use('/api/clientes', require('./rotas/clientes'));
app.use('/api/veiculos', require('./rotas/veiculos'));
app.use('/api/pecas', require('./rotas/pecas'));
app.use('/api/servicos', require('./rotas/servicos'));
app.use('/api', require('./rotas/apoio')); // funcionarios, fornecedores, categorias

// Teste rápido: http://localhost:3000/api/status
app.get('/api/status', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ api: 'ok', banco: 'conectado' });
    } catch (erro) {
        res.status(500).json({ api: 'ok', banco: 'ERRO: ' + erro.message });
    }
});

// Rota da API que não existe
app.use('/api', (req, res) => {
    res.status(404).json({ erro: 'Rota não encontrada: ' + req.method + ' ' + req.originalUrl });
});


// ---------- TRATAMENTO DE ERROS ----------
// Transforma os erros do MySQL em mensagens fáceis de entender
app.use((erro, req, res, next) => {
    console.error('[ERRO]', erro.code || '', erro.message);

    const mensagens = {
        ER_DUP_ENTRY: [409, 'Já existe um cadastro com esse dado (CPF, placa ou nome repetido).'],
        ER_ROW_IS_REFERENCED_2: [409, 'Não é possível excluir: este registro está ligado a outro cadastro (ex.: cliente com veículo, veículo com ordem).'],
        ER_NO_REFERENCED_ROW_2: [400, 'O registro escolhido (cliente, veículo, fornecedor...) não existe.'],
        ER_CHECK_CONSTRAINT_VIOLATED: [400, 'Algum valor está fora do permitido (ex.: preço ou estoque negativo).'],
        ER_DATA_TOO_LONG: [400, 'Algum campo passou do tamanho máximo permitido.'],
        ER_TRUNCATED_WRONG_VALUE: [400, 'Algum campo está com o formato errado (data ou número).'],
        ECONNREFUSED: [500, 'Não foi possível conectar ao MySQL. Ele está ligado? Confira o arquivo .env.'],
        ER_ACCESS_DENIED_ERROR: [500, 'Usuário ou senha do MySQL incorretos. Confira o arquivo .env.'],
        ER_BAD_DB_ERROR: [500, 'O banco GARAGE_PRIME não existe. Rode o arquivo BCD/oficina.sql no MySQL.']
    };

    const [status, mensagem] = mensagens[erro.code] || [500, 'Erro no servidor: ' + erro.message];
    res.status(status).json({ erro: mensagem });
});


const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
    console.log('==========================================');
    console.log(' Garage Prime rodando em http://localhost:' + PORTA);
    console.log(' Teste do banco:  http://localhost:' + PORTA + '/api/status');
    console.log('==========================================');
});