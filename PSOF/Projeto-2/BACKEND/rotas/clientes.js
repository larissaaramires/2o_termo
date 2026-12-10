
const router = require('express').Router();
const db = require('../db');
const { rota, validar } = require('../util');

const CAMPOS = ['NOME', 'CPF', 'EMAIL', 'TELEFONE', 'ENDERECO'];

// GET /api/clientes?busca=ana
// Busca pelo nome ou CPF e mostra quantos veículos o cliente tem
router.get('/', rota(async (req, res) => {
    let sql = `SELECT C.*,
                      (SELECT COUNT(*) FROM VEICULO V WHERE V.ID_CLIENTE = C.ID_CLIENTE) AS QTD_VEICULOS
               FROM CLIENTE AS C`;
    const valores = [];

    if (req.query.busca) {
        const texto = '%' + req.query.busca.trim() + '%';
        sql += ' WHERE C.NOME LIKE ? OR C.CPF LIKE ?';
        valores.push(texto, texto);
    }

    sql += ' ORDER BY C.NOME';
    const [linhas] = await db.query(sql, valores);
    res.json(linhas);
}));

// GET /api/clientes/3
router.get('/:id', rota(async (req, res) => {
    const [linhas] = await db.query('SELECT * FROM CLIENTE WHERE ID_CLIENTE = ?', [req.params.id]);
    if (linhas.length === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    res.json(linhas[0]);
}));

// POST /api/clientes
router.post('/', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `INSERT INTO CLIENTE (NOME, CPF, EMAIL, TELEFONE, ENDERECO, STATUS_CLIENTE)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [b.NOME, b.CPF, b.EMAIL, b.TELEFONE, b.ENDERECO, b.STATUS_CLIENTE ?? true]
    );

    res.status(201).json({ ID_CLIENTE: resultado.insertId, mensagem: 'Cliente cadastrado!' });
}));

// PUT /api/clientes/3
router.put('/:id', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `UPDATE CLIENTE
            SET NOME = ?, CPF = ?, EMAIL = ?, TELEFONE = ?, ENDERECO = ?, STATUS_CLIENTE = ?
          WHERE ID_CLIENTE = ?`,
        [b.NOME, b.CPF, b.EMAIL, b.TELEFONE, b.ENDERECO, b.STATUS_CLIENTE ?? true, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    res.json({ mensagem: 'Cliente atualizado!' });
}));

// DELETE /api/clientes/3
// (se o cliente tiver veículo, o MySQL bloqueia por causa da chave estrangeira)
router.delete('/:id', rota(async (req, res) => {
    const [resultado] = await db.query('DELETE FROM CLIENTE WHERE ID_CLIENTE = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    res.json({ mensagem: 'Cliente excluído!' });
}));

module.exports = router;