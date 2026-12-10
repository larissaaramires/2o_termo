
const router = require('express').Router();
const db = require('../db');
const { rota, validar } = require('../util');

const CAMPOS = ['ID_CLIENTE', 'MODELO', 'MARCA', 'PLACA', 'ANO_LANCAMENTO'];

// Placa sempre maiúscula e sem traço/espaço (ex.: "abc-1d23" -> "ABC1D23")
function arrumarPlaca(placa) {
    return String(placa).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// GET /api/veiculos?busca=civic
// Busca por modelo, marca, placa ou nome do proprietário
router.get('/', rota(async (req, res) => {
    let sql = `SELECT V.*, C.NOME AS CLIENTE
               FROM VEICULO AS V
               INNER JOIN CLIENTE AS C ON V.ID_CLIENTE = C.ID_CLIENTE`;
    const valores = [];

    if (req.query.busca) {
        const texto = '%' + req.query.busca.trim() + '%';
        sql += ' WHERE V.MODELO LIKE ? OR V.MARCA LIKE ? OR V.PLACA LIKE ? OR C.NOME LIKE ?';
        valores.push(texto, texto, texto, texto);
    }

    sql += ' ORDER BY V.MODELO';
    const [linhas] = await db.query(sql, valores);
    res.json(linhas);
}));

// POST /api/veiculos
router.post('/', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `INSERT INTO VEICULO (ID_CLIENTE, MODELO, MARCA, PLACA, ANO_LANCAMENTO)
         VALUES (?, ?, ?, ?, ?)`,
        [b.ID_CLIENTE, b.MODELO, b.MARCA, arrumarPlaca(b.PLACA), b.ANO_LANCAMENTO]
    );

    res.status(201).json({ ID_VEICULO: resultado.insertId, mensagem: 'Veículo cadastrado!' });
}));

// PUT /api/veiculos/4
router.put('/:id', rota(async (req, res) => {
    if (validar(req, res, CAMPOS)) return;
    const b = req.body;

    const [resultado] = await db.query(
        `UPDATE VEICULO
            SET ID_CLIENTE = ?, MODELO = ?, MARCA = ?, PLACA = ?, ANO_LANCAMENTO = ?
          WHERE ID_VEICULO = ?`,
        [b.ID_CLIENTE, b.MODELO, b.MARCA, arrumarPlaca(b.PLACA), b.ANO_LANCAMENTO, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Veículo não encontrado.' });
    res.json({ mensagem: 'Veículo atualizado!' });
}));

// DELETE /api/veiculos/4
router.delete('/:id', rota(async (req, res) => {
    const [resultado] = await db.query('DELETE FROM VEICULO WHERE ID_VEICULO = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Veículo não encontrado.' });
    res.json({ mensagem: 'Veículo excluído!' });
}));

module.exports = router;