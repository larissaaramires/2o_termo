
const router = require('express').Router();
const db = require('../db');
const { rota, validar } = require('../util');

const CAMPOS = ['ID_FORNECEDOR', 'NOME', 'DESCRICAO', 'QTD_ESTOQUE'];

// GET /api/pecas?busca=filtro
// Busca pelo nome, descrição ou código (ID) da peça
router.get('/', rota(async (req, res) => {
    let sql = `SELECT P.*, F.NOME AS FORNECEDOR
               FROM PECAS AS P
               INNER JOIN FORNECEDOR AS F ON P.ID_FORNECEDOR = F.ID_FORNECEDOR`;
    const valores = [];

    if (req.query.busca) {
        const busca = req.query.busca.trim();
        const texto = '%' + busca + '%';
        sql += ' WHERE P.NOME LIKE ? OR P.DESCRICAO LIKE ? OR CAST(P.ID_PECA AS CHAR) = ?';
        valores.push(texto, texto, busca.replace('#', ''));
    }

    sql += ' ORDER BY P.NOME';
    const [linhas] = await db.query(sql, valores);
    res.json(linhas);
}));

// POST /api/pecas
router.post('/', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `INSERT INTO PECAS (ID_FORNECEDOR, NOME, DESCRICAO, QTD_ESTOQUE)
         VALUES (?, ?, ?, ?)`,
        [b.ID_FORNECEDOR, b.NOME, b.DESCRICAO, b.QTD_ESTOQUE]
    );

    res.status(201).json({ ID_PECA: resultado.insertId, mensagem: 'Peça cadastrada!' });
}));

// PUT /api/pecas/2
router.put('/:id', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `UPDATE PECAS
            SET ID_FORNECEDOR = ?, NOME = ?, DESCRICAO = ?, QTD_ESTOQUE = ?
          WHERE ID_PECA = ?`,
        [b.ID_FORNECEDOR, b.NOME, b.DESCRICAO, b.QTD_ESTOQUE, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Peça não encontrada.' });
    res.json({ mensagem: 'Peça atualizada!' });
}));

// DELETE /api/pecas/2
router.delete('/:id', rota(async (req, res) => {
    const [resultado] = await db.query('DELETE FROM PECAS WHERE ID_PECA = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Peça não encontrada.' });
    res.json({ mensagem: 'Peça excluída!' });
}));

module.exports = router;