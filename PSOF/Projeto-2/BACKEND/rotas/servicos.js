
const router = require('express').Router();
const db = require('../db');
const { rota, validar } = require('../util');

const CAMPOS = ['ID_CATEGORIA', 'PRECO', 'DESCRICAO'];

// GET /api/servicos?busca=freio
// Busca pela descrição, categoria ou ID do serviço
router.get('/', rota(async (req, res) => {
    let sql = `SELECT S.*, CS.NOME AS CATEGORIA
               FROM SERVICOS AS S
               INNER JOIN CATEGORIA_SERVICO AS CS ON S.ID_CATEGORIA = CS.ID_CATEGORIA`;
    const valores = [];

    if (req.query.busca) {
        const busca = req.query.busca.trim();
        const texto = '%' + busca + '%';
        sql += ' WHERE S.DESCRICAO LIKE ? OR CS.NOME LIKE ? OR CAST(S.ID_SERVICO AS CHAR) = ?';
        valores.push(texto, texto, busca.replace('#', ''));
    }

    sql += ' ORDER BY CS.NOME, S.DESCRICAO';
    const [linhas] = await db.query(sql, valores);
    res.json(linhas);
}));

// POST /api/servicos
router.post('/', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `INSERT INTO SERVICOS (ID_CATEGORIA, PRECO, DESCRICAO, OBSERVACAO)
         VALUES (?, ?, ?, ?)`,
        [b.ID_CATEGORIA, b.PRECO, b.DESCRICAO, b.OBSERVACAO || null]
    );

    res.status(201).json({ ID_SERVICO: resultado.insertId, mensagem: 'Serviço cadastrado!' });
}));

// PUT /api/servicos/7
router.put('/:id', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `UPDATE SERVICOS
            SET ID_CATEGORIA = ?, PRECO = ?, DESCRICAO = ?, OBSERVACAO = ?
          WHERE ID_SERVICO = ?`,
        [b.ID_CATEGORIA, b.PRECO, b.DESCRICAO, b.OBSERVACAO || null, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    res.json({ mensagem: 'Serviço atualizado!' });
}));

// DELETE /api/servicos/7
router.delete('/:id', rota(async (req, res) => {
    const [resultado] = await db.query('DELETE FROM SERVICOS WHERE ID_SERVICO = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    res.json({ mensagem: 'Serviço excluído!' });
}));

module.exports = router;