
const router = require('express').Router();
const db = require('../db');
const { rota } = require('../util');

// GET /api/funcionarios  (só os ativos)
router.get('/funcionarios', rota(async (req, res) => {
    const [linhas] = await db.query(
        `SELECT ID_FUNCIONARIO, NOME, CARGO
         FROM FUNCIONARIO
         WHERE STATUS_FUNCIONARIO = TRUE
         ORDER BY NOME`
    );
    res.json(linhas);
}));

// GET /api/fornecedores
router.get('/fornecedores', rota(async (req, res) => {
    const [linhas] = await db.query('SELECT * FROM FORNECEDOR ORDER BY NOME');
    res.json(linhas);
}));

// GET /api/categorias
router.get('/categorias', rota(async (req, res) => {
    const [linhas] = await db.query('SELECT * FROM CATEGORIA_SERVICO ORDER BY NOME');
    res.json(linhas);
}));

module.exports = router;