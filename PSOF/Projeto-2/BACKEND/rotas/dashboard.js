
const router = require('express').Router();
const db = require('../db');
const { rota } = require('../util');

// Peças com estoque igual ou menor que isso entram em "Atenção ao estoque"
const ESTOQUE_MINIMO = 7;

// GET /api/dashboard
router.get('/', rota(async (req, res) => {

    const [[ordens]] = await db.query(
        `SELECT
            COUNT(*)                                        AS TOTAL,
            COALESCE(SUM(DATA_PREVISTA = CURDATE()), 0)        AS DO_DIA,
            COALESCE(SUM(STATUS_SERVICO = 'FINALIZADO'), 0)    AS CONCLUIDAS,
            COALESCE(SUM(STATUS_SERVICO = 'ABERTO'), 0)        AS PENDENTES,
            COALESCE(SUM(STATUS_SERVICO = 'EM ANDAMENTO'), 0)  AS EM_ANDAMENTO
         FROM ORDEM_SERVICO`
    );

    const [[pecas]] = await db.query(
        `SELECT
            COUNT(*)                                   AS TIPOS,
            COALESCE(SUM(QTD_ESTOQUE), 0)              AS UNIDADES,
            COALESCE(SUM(QTD_ESTOQUE <= ?), 0)         AS ESTOQUE_BAIXO
         FROM PECAS`,
        [ESTOQUE_MINIMO]
    );

    const [[servicos]] = await db.query('SELECT COUNT(*) AS TOTAL FROM SERVICOS');

    res.json({
        ordens: {
            total: Number(ordens.TOTAL),
            doDia: Number(ordens.DO_DIA),
            concluidas: Number(ordens.CONCLUIDAS),
            pendentes: Number(ordens.PENDENTES),
            emAndamento: Number(ordens.EM_ANDAMENTO)
        },
        pecas: {
            tipos: Number(pecas.TIPOS),
            unidades: Number(pecas.UNIDADES),
            estoqueBaixo: Number(pecas.ESTOQUE_BAIXO),
            estoqueMinimo: ESTOQUE_MINIMO
        },
        servicos: {
            total: Number(servicos.TOTAL)
        }
    });
}));

module.exports = router;