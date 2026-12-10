
const router = require('express').Router();
const db = require('../db');
const { rota, validar, soNumeros } = require('../util');

// POST /api/login   corpo: { EMAIL, SENHA }
router.post('/', rota(async (req, res) => {
    if (validar(req, res, ['EMAIL', 'SENHA'])) return;

    const [linhas] = await db.query(
        `SELECT ID_FUNCIONARIO, NOME, EMAIL, CARGO, STATUS_FUNCIONARIO
         FROM FUNCIONARIO
         WHERE EMAIL = ?
           AND REPLACE(REPLACE(CPF, '.', ''), '-', '') = ?`,
        [req.body.EMAIL.trim(), soNumeros(req.body.SENHA)]
    );

    if (linhas.length === 0) {
        return res.status(401).json({ erro: 'E-mail ou senha (CPF) incorretos.' });
    }

    const funcionario = linhas[0];

    if (!funcionario.STATUS_FUNCIONARIO) {
        return res.status(403).json({ erro: 'Funcionário inativo. Procure a gerência.' });
    }

    delete funcionario.STATUS_FUNCIONARIO;
    res.json(funcionario);
}));

module.exports = router;