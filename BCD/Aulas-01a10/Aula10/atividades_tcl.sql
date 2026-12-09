-- ATIVIDADE PRATICA - AULA 10
-- Aluno(a): Larissa Ramires de Souza
-- Regra: valide sempre antes de COMMIT.

USE smartcoffee_dml_larissa;

-- 01. Consulte produto 15 e seu preço.
SELECT id_produto, nome, preco
FROM produto
WHERE id_produto = 15;

-- 02. START TRANSACTION e aumente produto 15 em R$3,00.
START TRANSACTION;

UPDATE produto
SET preco = preco + 3.00
WHERE id_produto = 15;

-- 03. Consulte dentro da transação.
SELECT id_produto, nome, preco
FROM produto
WHERE id_produto = 15;

-- 04. ROLLBACK.
ROLLBACK;

-- 05. Consulte e comprove retorno.
SELECT id_produto, nome, preco
FROM produto
WHERE id_produto = 15;

-- 06. Repita a alteração e finalize com COMMIT.
START TRANSACTION;

UPDATE produto
SET preco = preco + 3.00
WHERE id_produto = 15;

-- Validando a alteração antes de confirmar
SELECT id_produto, nome, preco
FROM produto
WHERE id_produto = 15;

COMMIT;

-- 07. START TRANSACTION e aumente produto 10 em 10%.
START TRANSACTION;

UPDATE produto
SET preco = preco * 1.10
WHERE id_produto = 10;

-- 08. SAVEPOINT ajuste_produto10.
SAVEPOINT ajuste_produto10;

-- 09. Aumente produto 11 em 50%.
UPDATE produto
SET preco = preco * 1.50
WHERE id_produto = 11;

-- 10. Consulte os dois.
SELECT id_produto, nome, preco
FROM produto
WHERE id_produto IN (10, 11);

-- 11. ROLLBACK TO SAVEPOINT ajuste_produto10.
ROLLBACK TO SAVEPOINT ajuste_produto10;

-- 12. COMMIT e explique em comentário qual alteração permaneceu.
COMMIT;
-- A alteração do produto 10 permaneceu, pois foi realizada antes do SAVEPOINT.
-- A alteração do produto 11 foi desfeita pelo ROLLBACK TO SAVEPOINT.

-- 13. START TRANSACTION.
START TRANSACTION;


-- 14. Crie pedido para cliente 1 e salve o id em @novo_pedido.
INSERT INTO pedido (data_pedido, status_pedido, valor_total, id_cliente) VALUES 
(NOW(), 'ABERTO', 39.00, 1);

SET @novo_pedido = LAST_INSERT_ID();

-- 15. Insira dois itens válidos.
SELECT * FROM produto;
INSERT INTO item_pedido (id_pedido, id_produto, quantidade, preco_unitario) VALUES
(@novo_pedido, 10, 1, 6.60),
(@novo_pedido, 16, 2, 16.20);

-- 16. Registre pagamento válido.
SELECT * FROM forma_pagamento;
INSERT INTO pagamento (id_pedido, id_forma_pagamento, valor, data_pagamento) VALUES 
(@novo_pedido, 4, 39.00, NOW());

-- 17. Consulte pedido, itens e pagamento.
-- Consulta do pedido e cliente
SELECT
    P.id_pedido,
    C.nome AS cliente,
    P.data_pedido,
    P.status_pedido,
    P.valor_total
FROM pedido AS P
INNER JOIN cliente AS C
    ON P.id_cliente = C.id_cliente
WHERE P.id_pedido = @novo_pedido;

-- Consulta dos itens
SELECT
    IP.id_pedido,
    PR.nome AS produto,
    IP.quantidade,
    IP.preco_unitario,
    IP.quantidade * IP.preco_unitario AS subtotal
FROM item_pedido AS IP
INNER JOIN produto AS PR
    ON IP.id_produto = PR.id_produto
WHERE IP.id_pedido = @novo_pedido;

-- Consulta do pagamento
SELECT * FROM pagamento
WHERE id_pedido = @novo_pedido;

-- 18. COMMIT.
COMMIT;

-- 19. START TRANSACTION e crie pedido para cliente 2.
START TRANSACTION;

INSERT INTO pedido (data_pedido, status_pedido, valor_total, id_cliente)
VALUES (NOW(), 'ABERTO', 20.00, 2);

-- 20. Salve o id em @pedido_com_erro.
SET @pedido_com_erro = LAST_INSERT_ID();

-- 21. Tente inserir item com id_produto inexistente.
INSERT INTO item_pedido
(id_pedido, id_produto, quantidade, preco_unitario)
VALUES
(@pedido_com_erro, 9999, 1, 20.00);


-- 22. Após observar a FK, ROLLBACK.
ROLLBACK;

-- 23. Consulte @pedido_com_erro e comprove que não permaneceu.
SELECT * FROM pedido
WHERE id_pedido = @pedido_com_erro;

-- 24. Tente excluir uma categoria que possui produtos.
-- Explique em comentário por que foi bloqueado.

-- Primeiro, consulte a categoria e seus produtos.
SELECT
    C.id_categoria,
    C.nome AS categoria,
    P.nome AS produto
FROM categoria AS C
INNER JOIN produto AS P
    ON C.id_categoria = P.id_categoria
WHERE C.id_categoria = 1;

-- Tentativa de exclusão:
DELETE FROM categoria
WHERE id_categoria = 1;

-- Explicação:
-- A exclusão é bloqueada pela chave estrangeira (FK), pois existem produtos relacionados a essa categoria.
-- A restrição ON DELETE RESTRICT impede a exclusão enquanto existirem registros dependentes.

-- 25. Crie em uma transação um pedido temporário com dois itens,
-- exclua o pedido e observe ON DELETE CASCADE.
-- Finalize com ROLLBACK para preservar a base.
START TRANSACTION;

-- Criando pedido temporário
INSERT INTO pedido (data_pedido, status_pedido, valor_total, id_cliente) VALUES 
(NOW(), 'ABERTO', 33.00, 1);

SET @pedido_temporario = LAST_INSERT_ID();

-- Inserindo dois itens
SELECT * FROM produto;
INSERT INTO item_pedido (id_pedido, id_produto, quantidade, preco_unitario) VALUES
(@pedido_temporario, 11, 2, 8.00),
(@pedido_temporario, 12, 1, 18.00);

-- Consultando o pedido e seus itens
SELECT * FROM pedido
WHERE id_pedido = @pedido_temporario;

SELECT * FROM item_pedido
WHERE id_pedido = @pedido_temporario;

-- Excluindo o pedido
DELETE FROM pedido
WHERE id_pedido = @pedido_temporario;

-- Verificando se os itens também foram excluídos
SELECT * FROM item_pedido
WHERE id_pedido = @pedido_temporario;

-- Verificando se o pedido foi excluído
SELECT * FROM pedido
WHERE id_pedido = @pedido_temporario;

-- Desfazendo tudo para preservar a base
ROLLBACK;

-- DESAFIO EXTRA - CAIXA DO SMARTCOFFEE
-- Em UMA transação:
-- a) pedido; b) 3 itens; c) baixa de estoque;
-- d) SAVEPOINT; e) pagamento; f) status FINALIZADO;
-- g) consultas; h) COMMIT.
