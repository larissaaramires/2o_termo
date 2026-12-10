
const router = require('express').Router();
const db = require('../db');
const { rota, validar } = require('../util');

const STATUS_VALIDOS = ['ABERTO', 'EM ANDAMENTO', 'FINALIZADO'];
const PAGAMENTOS_VALIDOS = ['CRÉDITO', 'DÉBITO', 'DINHEIRO', 'PIX'];

// Consulta base: junta ordem + veículo + cliente + funcionário,
// lista os serviços da ordem e soma o valor total (serviços + peças)
const SELECT_ORDENS = `
    SELECT OS.ID_ORDEM,
           OS.ID_VEICULO,
           OS.ID_FUNCIONARIO,
           OS.DATA_INICIO,
           OS.DATA_PREVISTA,
           OS.DATA_TERMINO,
           OS.STATUS_SERVICO,
           OS.FORMA_PAGAMENTO,
           C.NOME  AS CLIENTE,
           V.MODELO,
           V.MARCA,
           V.PLACA,
           V.ANO_LANCAMENTO,
           F.NOME  AS FUNCIONARIO,
           (SELECT GROUP_CONCAT(S.DESCRICAO SEPARATOR ', ')
              FROM ITEM_ORDEM_SERVICO AS IOS
              INNER JOIN SERVICOS AS S ON IOS.ID_SERVICO = S.ID_SERVICO
             WHERE IOS.ID_ORDEM = OS.ID_ORDEM) AS SERVICOS,
           (SELECT MIN(IOS.ID_SERVICO)
              FROM ITEM_ORDEM_SERVICO AS IOS
             WHERE IOS.ID_ORDEM = OS.ID_ORDEM) AS ID_SERVICO,
           COALESCE((SELECT SUM(IOS.QUANTIDADE * IOS.PRECO_UNITARIO)
                       FROM ITEM_ORDEM_SERVICO AS IOS
                      WHERE IOS.ID_ORDEM = OS.ID_ORDEM), 0)
         + COALESCE((SELECT SUM(IOP.QUANTIDADE * IOP.PRECO_UNITARIO)
                       FROM ITEM_ORDEM_PECA AS IOP
                      WHERE IOP.ID_ORDEM = OS.ID_ORDEM), 0) AS VALOR_TOTAL
    FROM ORDEM_SERVICO AS OS
    INNER JOIN VEICULO     AS V ON OS.ID_VEICULO = V.ID_VEICULO
    INNER JOIN CLIENTE     AS C ON V.ID_CLIENTE = C.ID_CLIENTE
    INNER JOIN FUNCIONARIO AS F ON OS.ID_FUNCIONARIO = F.ID_FUNCIONARIO
`;


// GET /api/ordens
// Filtros opcionais na URL:
//   ?status=FINALIZADO   ?hoje=1   ?busca=texto   ?limite=3
router.get('/', rota(async (req, res) => {
    const condicoes = [];
    const valores = [];

    if (req.query.status) {
        condicoes.push('OS.STATUS_SERVICO = ?');
        valores.push(req.query.status);
    }

    if (req.query.hoje) {
        condicoes.push('OS.DATA_PREVISTA = CURDATE()');
    }

    // Agenda: ordens de hoje em diante que ainda não foram finalizadas
    if (req.query.agenda) {
        condicoes.push("OS.DATA_PREVISTA >= CURDATE() AND OS.STATUS_SERVICO <> 'FINALIZADO'");
    }

    if (req.query.busca) {
        const texto = '%' + req.query.busca.trim() + '%';
        condicoes.push(`(C.NOME LIKE ? OR V.MODELO LIKE ? OR V.PLACA LIKE ?
                         OR CAST(OS.ID_ORDEM AS CHAR) = ?
                         OR EXISTS (SELECT 1 FROM ITEM_ORDEM_SERVICO IOS
                                    INNER JOIN SERVICOS S ON IOS.ID_SERVICO = S.ID_SERVICO
                                    WHERE IOS.ID_ORDEM = OS.ID_ORDEM AND S.DESCRICAO LIKE ?))`);
        valores.push(texto, texto, texto, req.query.busca.replace('#', '').trim(), texto);
    }

    let sql = SELECT_ORDENS;
    if (condicoes.length > 0) sql += ' WHERE ' + condicoes.join(' AND ');
    sql += req.query.agenda
        ? ' ORDER BY OS.DATA_PREVISTA ASC, OS.ID_ORDEM ASC'   // agenda: mais próximas primeiro
        : ' ORDER BY OS.ID_ORDEM DESC';                         // resto: mais recentes primeiro

    const limite = parseInt(req.query.limite, 10);
    if (limite > 0) {
        sql += ' LIMIT ?';
        valores.push(limite);
    }

    const [linhas] = await db.query(sql, valores);
    res.json(linhas);
}));


// GET /api/ordens/5
router.get('/:id', rota(async (req, res) => {
    const [linhas] = await db.query(SELECT_ORDENS + ' WHERE OS.ID_ORDEM = ?', [req.params.id]);
    if (linhas.length === 0) return res.status(404).json({ erro: 'Ordem não encontrada.' });
    res.json(linhas[0]);
}));


// POST /api/ordens  -> abre uma nova ordem com um serviço
// corpo: { ID_VEICULO, ID_FUNCIONARIO, ID_SERVICO, DATA_PREVISTA, FORMA_PAGAMENTO, QUANTIDADE? }
router.post('/', rota(async (req, res) => {
    if (validar(req, res, ['ID_VEICULO', 'ID_FUNCIONARIO', 'ID_SERVICO', 'DATA_PREVISTA'])) return;

    const pagamento = req.body.FORMA_PAGAMENTO || 'CRÉDITO';
    if (!PAGAMENTOS_VALIDOS.includes(pagamento)) {
        return res.status(400).json({ erro: 'Forma de pagamento inválida.' });
    }

    const quantidade = parseInt(req.body.QUANTIDADE, 10) || 1;

    // Transação: ou grava a ordem E o item, ou não grava nada
    const conexao = await db.getConnection();
    try {
        await conexao.beginTransaction();

        const [servico] = await conexao.query(
            'SELECT PRECO FROM SERVICOS WHERE ID_SERVICO = ?', [req.body.ID_SERVICO]
        );
        if (servico.length === 0) {
            await conexao.rollback();
            return res.status(400).json({ erro: 'Serviço não encontrado.' });
        }

        const [resultado] = await conexao.query(
            `INSERT INTO ORDEM_SERVICO (ID_VEICULO, ID_FUNCIONARIO, DATA_PREVISTA, FORMA_PAGAMENTO)
             VALUES (?, ?, ?, ?)`,
            [req.body.ID_VEICULO, req.body.ID_FUNCIONARIO, req.body.DATA_PREVISTA, pagamento]
        );

        await conexao.query(
            `INSERT INTO ITEM_ORDEM_SERVICO (ID_ORDEM, ID_SERVICO, QUANTIDADE, PRECO_UNITARIO)
             VALUES (?, ?, ?, ?)`,
            [resultado.insertId, req.body.ID_SERVICO, quantidade, servico[0].PRECO]
        );

        await conexao.commit();
        res.status(201).json({ ID_ORDEM: resultado.insertId, mensagem: 'Ordem criada com sucesso!' });

    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}));


// PUT /api/ordens/5  -> edita status, pagamento, data prevista e funcionário
router.put('/:id', rota(async (req, res) => {
    if (validar(req, res, ['STATUS_SERVICO', 'FORMA_PAGAMENTO', 'DATA_PREVISTA', 'ID_FUNCIONARIO'])) return;

    if (!STATUS_VALIDOS.includes(req.body.STATUS_SERVICO)) {
        return res.status(400).json({ erro: 'Status inválido.' });
    }
    if (!PAGAMENTOS_VALIDOS.includes(req.body.FORMA_PAGAMENTO)) {
        return res.status(400).json({ erro: 'Forma de pagamento inválida.' });
    }

    const [resultado] = await db.query(
        `UPDATE ORDEM_SERVICO
            SET STATUS_SERVICO = ?,
                FORMA_PAGAMENTO = ?,
                DATA_PREVISTA = ?,
                ID_FUNCIONARIO = ?,
                DATA_TERMINO = IF(? = 'FINALIZADO', COALESCE(DATA_TERMINO, CURDATE()), NULL)
          WHERE ID_ORDEM = ?`,
        [req.body.STATUS_SERVICO, req.body.FORMA_PAGAMENTO, req.body.DATA_PREVISTA,
         req.body.ID_FUNCIONARIO, req.body.STATUS_SERVICO, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Ordem não encontrada.' });
    res.json({ mensagem: 'Ordem atualizada!' });
}));


// PATCH /api/ordens/5/status  -> só troca o status   corpo: { STATUS_SERVICO }
router.patch('/:id/status', rota(async (req, res) => {
    const status = req.body.STATUS_SERVICO;
    if (!STATUS_VALIDOS.includes(status)) {
        return res.status(400).json({ erro: 'Status inválido. Use: ' + STATUS_VALIDOS.join(', ') });
    }

    const [resultado] = await db.query(
        `UPDATE ORDEM_SERVICO
            SET STATUS_SERVICO = ?,
                DATA_TERMINO = IF(? = 'FINALIZADO', COALESCE(DATA_TERMINO, CURDATE()), NULL)
          WHERE ID_ORDEM = ?`,
        [status, status, req.params.id]
    );

    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Ordem não encontrada.' });
    res.json({ mensagem: 'Status atualizado!' });
}));


// DELETE /api/ordens/5  -> apaga os itens e depois a ordem
router.delete('/:id', rota(async (req, res) => {
    const conexao = await db.getConnection();
    try {
        await conexao.beginTransaction();
        await conexao.query('DELETE FROM ITEM_ORDEM_SERVICO WHERE ID_ORDEM = ?', [req.params.id]);
        await conexao.query('DELETE FROM ITEM_ORDEM_PECA WHERE ID_ORDEM = ?', [req.params.id]);
        const [resultado] = await conexao.query('DELETE FROM ORDEM_SERVICO WHERE ID_ORDEM = ?', [req.params.id]);
        await conexao.commit();

        if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Ordem não encontrada.' });
        res.json({ mensagem: 'Ordem excluída!' });

    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}));

module.exports = router;