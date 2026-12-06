-- Active: 1788519236873@@127.0.0.1@3308@garage_prime
-- =========================================================
-- BANCO DE DADOS: GARAGE_PRIME

DROP DATABASE IF EXISTS GARAGE_PRIME;

CREATE DATABASE GARAGE_PRIME;

USE GARAGE_PRIME;


-- CLIENTE
CREATE TABLE IF NOT EXISTS CLIENTE (
    ID_CLIENTE INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(60) NOT NULL,
    CPF CHAR(14) NOT NULL UNIQUE,
    EMAIL VARCHAR(60) NOT NULL,
    TELEFONE VARCHAR(13) NOT NULL,
    ENDERECO VARCHAR(80) NOT NULL,
    STATUS_CLIENTE BOOLEAN DEFAULT TRUE
);


-- FUNCIONARIO
CREATE TABLE IF NOT EXISTS FUNCIONARIO (
    ID_FUNCIONARIO INT AUTO_INCREMENT PRIMARY KEY,
    NOME VARCHAR(60) NOT NULL,
    CPF CHAR(14) NOT NULL UNIQUE,
    EMAIL VARCHAR(120) NOT NULL,
    TELEFONE VARCHAR(13) NOT NULL,
    ENDERECO VARCHAR(80) NOT NULL,
    CARGO VARCHAR(60) NOT NULL,
    SALARIO DECIMAL(8,2) NOT NULL,
    STATUS_FUNCIONARIO BOOLEAN DEFAULT TRUE
);


-- VEICULO
CREATE TABLE IF NOT EXISTS VEICULO (
    ID_VEICULO INT AUTO_INCREMENT PRIMARY KEY,
    ID_CLIENTE INT NOT NULL,
    MODELO VARCHAR(60) NOT NULL,
    MARCA VARCHAR(60) NOT NULL,
    PLACA CHAR(7) NOT NULL UNIQUE,
    ANO_LANCAMENTO YEAR NOT NULL,
    CONSTRAINT FK_VEICULO_CLIENTE FOREIGN KEY (ID_CLIENTE) REFERENCES CLIENTE(ID_CLIENTE)
);


-- FORNECEDOR
CREATE TABLE IF NOT EXISTS FORNECEDOR (
    ID_FORNECEDOR INT AUTO_INCREMENT,
    NOME VARCHAR(100) NOT NULL,
    TELEFONE VARCHAR(20),
    CONSTRAINT PK_FORNECEDOR PRIMARY KEY (ID_FORNECEDOR),
    CONSTRAINT UK_FORNECEDOR_NOME UNIQUE (NOME)
);


-- PECAS
CREATE TABLE IF NOT EXISTS PECAS (
    ID_PECA INT AUTO_INCREMENT,
    ID_FORNECEDOR INT NOT NULL,
    NOME VARCHAR(60) NOT NULL,
    DESCRICAO VARCHAR(120) NOT NULL,
    QTD_ESTOQUE INT NOT NULL,
    CONSTRAINT PK_PECAS PRIMARY KEY (ID_PECA),
    CONSTRAINT FK_PECAS_FORNECEDOR FOREIGN KEY (ID_FORNECEDOR) REFERENCES FORNECEDOR(ID_FORNECEDOR), CHECK (QTD_ESTOQUE >= 0)
);


-- CATEGORIA_SERVICO
CREATE TABLE IF NOT EXISTS CATEGORIA_SERVICO (
    ID_CATEGORIA INT AUTO_INCREMENT,
    NOME VARCHAR(60) NOT NULL,
    CONSTRAINT PK_CATEGORIA_SERVICO PRIMARY KEY (ID_CATEGORIA),
    CONSTRAINT UK_CATEGORIA_SERVICO UNIQUE (NOME)
);


-- SERVICOS
CREATE TABLE IF NOT EXISTS SERVICOS (
    ID_SERVICO INT AUTO_INCREMENT,
    ID_CATEGORIA INT NOT NULL,
    PRECO DECIMAL(10,2) NOT NULL,
    DESCRICAO VARCHAR(120) NOT NULL,
    OBSERVACAO VARCHAR(120),
    CONSTRAINT PK_SERVICOS PRIMARY KEY (ID_SERVICO),
    CONSTRAINT FK_SERVICOS_CATEGORIA FOREIGN KEY (ID_CATEGORIA) REFERENCES CATEGORIA_SERVICO(ID_CATEGORIA), CHECK (PRECO >= 0)
);


-- ORDEM_SERVICO
CREATE TABLE IF NOT EXISTS ORDEM_SERVICO (
    ID_ORDEM INT AUTO_INCREMENT,
    ID_VEICULO INT NOT NULL,
    ID_FUNCIONARIO INT NOT NULL,
    DATA_INICIO DATETIME DEFAULT CURRENT_TIMESTAMP,
    DATA_PREVISTA DATE NOT NULL,
    DATA_TERMINO DATE,
    STATUS_SERVICO VARCHAR(20) DEFAULT 'ABERTO',
    FORMA_PAGAMENTO VARCHAR(20) DEFAULT 'CRÉDITO',
    CONSTRAINT PK_ORDEM_SERVICO PRIMARY KEY (ID_ORDEM),
    CONSTRAINT FK_ORDEM_VEICULO FOREIGN KEY (ID_VEICULO) REFERENCES VEICULO(ID_VEICULO),
    CONSTRAINT FK_ORDEM_FUNCIONARIO FOREIGN KEY (ID_FUNCIONARIO) REFERENCES FUNCIONARIO(ID_FUNCIONARIO),
    CHECK (STATUS_SERVICO IN
    ('ABERTO', 'EM ANDAMENTO', 'FINALIZADO')),
    CHECK (FORMA_PAGAMENTO IN
    ('CRÉDITO', 'DÉBITO', 'DINHEIRO', 'PIX'))
);


-- ITEM_ORDEM_SERVICO
CREATE TABLE IF NOT EXISTS ITEM_ORDEM_SERVICO (
    ID_ITEM INT AUTO_INCREMENT,
    ID_ORDEM INT NOT NULL,
    ID_SERVICO INT NOT NULL,
    QUANTIDADE INT NOT NULL DEFAULT 1,
    PRECO_UNITARIO DECIMAL(10,2) NOT NULL,
    CONSTRAINT PK_ITEM_ORDEM_SERVICO PRIMARY KEY (ID_ITEM),
    CONSTRAINT FK_ITEM_ORDEM FOREIGN KEY (ID_ORDEM) REFERENCES ORDEM_SERVICO(ID_ORDEM),
    CONSTRAINT FK_ITEM_SERVICO FOREIGN KEY (ID_SERVICO) REFERENCES SERVICOS(ID_SERVICO),
    CHECK (QUANTIDADE > 0),
    CHECK (PRECO_UNITARIO >= 0)
);


-- ITEM_ORDEM_PECA
CREATE TABLE IF NOT EXISTS ITEM_ORDEM_PECA (
    ID_ITEM INT AUTO_INCREMENT,
    ID_ORDEM INT NOT NULL,
    ID_PECA INT NOT NULL,
    QUANTIDADE INT NOT NULL,
    PRECO_UNITARIO DECIMAL(10,2) NOT NULL,
    CONSTRAINT PK_ITEM_ORDEM_PECA PRIMARY KEY (ID_ITEM),
    CONSTRAINT FK_ITEM_PECA_ORDEM FOREIGN KEY (ID_ORDEM) REFERENCES ORDEM_SERVICO(ID_ORDEM),
    CONSTRAINT FK_ITEM_PECA FOREIGN KEY (ID_PECA) REFERENCES PECAS(ID_PECA),
    CHECK (QUANTIDADE > 0),
    CHECK (PRECO_UNITARIO >= 0)
);



-- CLIENTES
INSERT INTO CLIENTE
(NOME, CPF, EMAIL, TELEFONE, ENDERECO, STATUS_CLIENTE)
VALUES
('Ana Silva', '123.456.789-01', 'ana.silva@email.com', '19 98765-1001', 'Rua das Flores, 100', TRUE),
('Bruno Santos', '234.567.890-12', 'bruno.santos@email.com', '19 98765-1002', 'Rua das Palmeiras, 200', TRUE),
('Carla Oliveira', '345.678.901-23', 'carla.oliveira@email.com', '19 98765-1003', 'Av. Central, 300', TRUE),
('Daniel Costa', '456.789.012-34', 'daniel.costa@email.com', '19 98765-1004', 'Rua do Comércio, 400', TRUE),
('Eduarda Souza', '567.890.123-45', 'eduarda.souza@email.com', '19 98765-1005', 'Rua Primavera, 500', TRUE),
('Felipe Almeida', '678.901.234-56', 'felipe.almeida@email.com', '19 98765-1006', 'Rua São Paulo, 600', TRUE),
('Gabriela Lima', '789.012.345-67', 'gabriela.lima@email.com', '19 98765-1007', 'Av. Brasil, 700', TRUE),
('Henrique Martins', '890.123.456-78', 'henrique.martins@email.com', '19 98765-1008', 'Rua das Acácias, 800', TRUE),
('Isabela Rodrigues', '901.234.567-89', 'isabela.rodrigues@email.com', '19 98765-1009', 'Rua das Orquídeas, 900', TRUE),
('João Ferreira', '112.345.678-90', 'joao.ferreira@email.com', '19 98765-1010', 'Rua do Sol, 1000', TRUE),
('Karen Barbosa', '223.456.789-01', 'karen.barbosa@email.com', '19 98765-1011', 'Rua Azul, 1100', TRUE),
('Lucas Ribeiro', '334.567.890-12', 'lucas.ribeiro@email.com', '19 98765-1012', 'Rua Verde, 1200', TRUE),
('Mariana Gomes', '445.678.901-23', 'mariana.gomes@email.com', '19 98765-1013', 'Av. Paulista, 1300', TRUE),
('Nicolas Teixeira', '556.789.012-34', 'nicolas.teixeira@email.com', '19 98765-1014', 'Rua das Rosas, 1400', TRUE),
('Olivia Mendes', '667.890.123-45', 'olivia.mendes@email.com', '19 98765-1015', 'Rua das Margaridas, 1500', FALSE),
('Paulo Carvalho', '778.901.234-56', 'paulo.carvalho@email.com', '19 98765-1016', 'Rua da Liberdade, 1600', TRUE),
('Queila Nunes', '889.012.345-67', 'queila.nunes@email.com', '19 98765-1017', 'Rua dos Ipês, 1700', TRUE),
('Rafael Moreira', '990.123.456-78', 'rafael.moreira@email.com', '19 98765-1018', 'Av. Independência, 1800', FALSE),
('Sabrina Castro', '101.234.567-89', 'sabrina.castro@email.com', '19 98765-1019', 'Rua dos Lírios, 1900', TRUE),
('Thiago Lopes', '212.345.678-90', 'thiago.lopes@email.com', '19 98765-1020', 'Rua das Violetas, 2000', TRUE);


-- FUNCIONARIOS
INSERT INTO FUNCIONARIO
(NOME, CPF, EMAIL, TELEFONE, ENDERECO, CARGO, SALARIO, STATUS_FUNCIONARIO)
VALUES
('Alexandre Vieira', '123.456.789-01', 'alexandre.vieira@oficina.com', '19 98765-3001', 'Rua do Lago, 101', 'Mecânico Automotivo', 3800.00, TRUE),
('Beatriz Ramos', '234.567.890-12', 'beatriz.ramos@oficina.com', '19 98765-3002', 'Rua das Palmeiras, 202', 'Recepcionista', 2100.00, TRUE),
('Caio Monteiro', '345.678.901-23', 'caio.monteiro@oficina.com', '19 98765-3003', 'Rua das Árvores, 303', 'Eletricista Automotivo', 3500.00, TRUE),
('Denise Freitas', '456.789.012-34', 'denise.freitas@oficina.com', '19 98765-3004', 'Av. das Nações, 404', 'Auxiliar de Mecânico', 1900.00, TRUE),
('Emanuel Cardoso', '567.890.123-45', 'emanuel.cardoso@oficina.com', '19 98765-3005', 'Rua do Bosque, 505', 'Mecânico de Motores', 4000.00, TRUE),
('Fernanda Azevedo', '678.901.234-56', 'fernanda.azevedo@oficina.com', '19 98765-3006', 'Rua das Palmeiras, 606', 'Consultora Técnica', 2800.00, TRUE),
('Gustavo Neves', '789.012.345-67', 'gustavo.neves@oficina.com', '19 98765-3007', 'Rua da Paz, 707', 'Mecânico de Freios', 3200.00, TRUE),
('Helena Duarte', '890.123.456-78', 'helena.duarte@oficina.com', '19 98765-3008', 'Av. Principal, 808', 'Atendente', 2100.00, TRUE),
('Igor Batista', '901.234.567-89', 'igor.batista@oficina.com', '19 98765-3009', 'Rua do Parque, 909', 'Técnico em Injeção Eletrônica', 3700.00, TRUE),
('Juliana Moraes', '112.345.678-90', 'juliana.moraes@oficina.com', '19 98765-3010', 'Rua das Acácias, 1010', 'Gerente da Oficina', 5000.00, TRUE),
('Leandro Pires', '223.456.789-01', 'leandro.pires@oficina.com', '19 98765-3011', 'Rua do Mercado, 1111', 'Alinhador e Balanceador', 3000.00, TRUE),
('Manuela Farias', '334.567.890-12', 'manuela.farias@oficina.com', '19 98765-3012', 'Av. das Flores, 1212', 'Auxiliar de Mecânico', 1900.00, TRUE),
('Nelson Correia', '445.678.901-23', 'nelson.correia@oficina.com', '19 98765-3013', 'Rua do Jardim, 1313', 'Mecânico de Suspensão', 3400.00, TRUE),
('Patrícia Tavares', '556.789.012-34', 'patricia.tavares@oficina.com', '19 98765-3014', 'Rua dos Lírios, 1414', 'Administradora', 3200.00, TRUE),
('Renato Coelho', '667.890.123-45', 'renato.coelho@oficina.com', '19 98765-3015', 'Av. Central, 1515', 'Funileiro', 3500.00, FALSE),
('Simone Rocha', '778.901.234-56', 'simone.rocha@oficina.com', '19 98765-3016', 'Rua das Palmeiras, 1616', 'Pintora Automotiva', 3300.00, TRUE),
('Vinícius Nascimento', '889.012.345-67', 'vinicius.nascimento@oficina.com', '19 98765-3017', 'Rua do Comércio, 1717', 'Mecânico Automotivo', 3800.00, TRUE),
('Wellington Moraes', '990.123.456-78', 'wellington.moraes@oficina.com', '19 98765-3018', 'Rua da Estação, 1818', 'Estoquista', 2300.00, FALSE),
('Yasmin Correia', '101.234.567-89', 'yasmin.correia@oficina.com', '19 98765-3019', 'Av. Independência, 1919', 'Mecânico Automotivo', 3600.00, TRUE),
('Zeca Fernandes', '212.345.678-90', 'zeca.fernandes@oficina.com', '19 98765-3020', 'Rua das Flores, 2020', 'Supervisor de Oficina', 4300.00, TRUE);


-- VEICULOS
INSERT INTO VEICULO
(ID_CLIENTE, MODELO, MARCA, PLACA, ANO_LANCAMENTO)
VALUES
(7, 'Civic', 'Honda', 'ABC1D23', '2020'),
(15, 'Corolla', 'Toyota', 'DEF2E34', '2021'),
(3, 'Onix', 'Chevrolet', 'GHI3F45', '2019'),
(19, 'HB20', 'Hyundai', 'JKL4G56', '2022'),
(11, 'Gol', 'Volkswagen', 'MNO5H67', '2018'),
(2, 'Argo', 'Fiat', 'PQR6I78', '2020'),
(18, 'Ka', 'Ford', 'STU7J89', '2019'),
(5, 'T-Cross', 'Volkswagen', 'VWX8K90', '2021'),
(13, 'Compass', 'Jeep', 'YZA9L01', '2022'),
(1, 'Creta', 'Hyundai', 'BCD0M12', '2020'),
(20, 'Kwid', 'Renault', 'EFG1N23', '2019'),
(9, 'Virtus', 'Volkswagen', 'HIJ2O34', '2021'),
(16, 'Tracker', 'Chevrolet', 'KLM3P45', '2022'),
(4, 'City', 'Honda', 'NOP4Q56', '2020'),
(12, 'Renegade', 'Jeep', 'QRS5R67', '2018'),
(8, 'Pulse', 'Fiat', 'TUV6S78', '2022'),
(17, 'Ranger', 'Ford', 'WXY7T89', '2019'),
(6, 'S10', 'Chevrolet', 'ZAB8U90', '2021'),
(14, 'HR-V', 'Honda', 'CDE9V01', '2020'),
(10, 'Taos', 'Volkswagen', 'FGH0W12', '2022');


-- FORNECEDORES
INSERT INTO FORNECEDOR (NOME) VALUES
('Auto Peças Brasil'),
('Distribuidora MotorMais'),
('Peças Nacional'),
('Freios Express'),
('Auto Center Peças'),
('NGK Distribuidora'),
('Contitech Brasil'),
('Gates Distribuidora'),
('Baterias Moura'),
('Monroe Distribuidora'),
('Cofap Distribuidora'),
('TRW Auto Peças'),
('Bosch Auto Peças'),
('SKF Distribuidora'),
('Visconde Auto Peças'),
('SKF Auto Peças'),
('Sabó Distribuidora'),
('Osram Distribuidora'),
('Dyna Auto Peças'),
('Bosch Distribuidora');


-- PECAS
INSERT INTO PECAS
(ID_FORNECEDOR, NOME, DESCRICAO, QTD_ESTOQUE)
VALUES
(1, 'Filtro de Óleo', 'Filtro para sistema de lubrificação do motor', 25),
(2, 'Filtro de Ar', 'Filtro responsável pela limpeza do ar do motor', 30),
(3, 'Filtro de Combustível', 'Filtro para retenção de impurezas do combustível', 18),
(4, 'Pastilha de Freio', 'Pastilha para sistema de freio dianteiro', 20),
(5, 'Disco de Freio', 'Disco de freio ventilado para veículos', 15),
(6, 'Vela de Ignição', 'Vela utilizada no sistema de ignição do motor', 40),
(7, 'Correia Dentada', 'Correia para sincronização do motor', 12),
(8, 'Correia Alternador', 'Correia para acionamento do alternador', 16),
(9, 'Bateria Automotiva', 'Bateria de 60Ah para veículos leves', 10),
(10, 'Amortecedor Dianteiro', 'Amortecedor para suspensão dianteira', 8),
(11, 'Amortecedor Traseiro', 'Amortecedor para suspensão traseira', 10),
(12, 'Terminal de Direção', 'Peça para ligação entre direção e roda', 14),
(13, 'Bomba de Combustível', 'Bomba elétrica para alimentação do motor', 7),
(14, 'Bomba de Água', 'Bomba responsável pela circulação do líquido de arrefecimento', 9),
(15, 'Radiador', 'Radiador para sistema de arrefecimento do motor', 6),
(16, 'Rolamento de Roda', 'Rolamento para conjunto de roda automotiva', 13),
(17, 'Junta do Motor', 'Junta para vedação do conjunto do motor', 11),
(18, 'Lâmpada Automotiva', 'Lâmpada para iluminação externa do veículo', 35),
(19, 'Palheta Limpador', 'Palheta para limpeza do para-brisa', 22),
(20, 'Sensor de Temperatura', 'Sensor para monitoramento da temperatura do motor', 17);


-- CATEGORIAS DE SERVICO
INSERT INTO CATEGORIA_SERVICO (NOME) VALUES
('Manutenção'),
('Freios'),
('Suspensão'),
('Alinhamento'),
('Balanceamento'),
('Motor'),
('Elétrica'),
('Injeção'),
('Ar Condicionado'),
('Arrefecimento'),
('Diagnóstico');


-- SERVICOS
INSERT INTO SERVICOS
(ID_CATEGORIA, PRECO, DESCRICAO, OBSERVACAO)
VALUES
(1, 120.00, 'Troca de óleo e filtro do motor', 'Utilizar óleo conforme especificação do veículo'),
(2, 180.00, 'Troca de pastilhas de freio dianteiras', 'Verificar estado dos discos'),
(2, 250.00, 'Troca de discos e pastilhas dianteiras', 'Inclui mão de obra'),
(3, 150.00, 'Troca de amortecedores dianteiros', 'Verificar componentes da suspensão'),
(3, 130.00, 'Troca de amortecedores traseiros', 'Verificar estado das molas'),
(4, 90.00, 'Alinhamento das rodas dianteiras', 'Recomendado após troca de pneus'),
(5, 70.00, 'Balanceamento das quatro rodas', 'Verificar pressão dos pneus'),
(6, 220.00, 'Troca da correia dentada', 'Verificar tensionador e rolamentos'),
(6, 160.00, 'Troca das velas de ignição', 'Verificar cabos e bobinas'),
(7, 200.00, 'Diagnóstico do sistema elétrico', 'Utilizar equipamento de diagnóstico'),
(7, 180.00, 'Troca da bateria automotiva', 'Verificar sistema de carga'),
(8, 300.00, 'Limpeza dos bicos injetores', 'Realizar teste após a limpeza'),
(8, 250.00, 'Diagnóstico da injeção eletrônica', 'Utilizar scanner automotivo'),
(9, 140.00, 'Higienização do ar-condicionado', 'Verificar filtro de cabine'),
(9, 200.00, 'Recarga do gás do ar-condicionado', 'Verificar possíveis vazamentos'),
(10, 100.00, 'Troca do líquido de arrefecimento', 'Verificar nível e possíveis vazamentos'),
(6, 350.00, 'Troca da bomba de água', 'Verificar correia e sistema de arrefecimento'),
(1, 80.00, 'Troca do filtro de ar do motor', 'Verificar caixa do filtro'),
(1, 60.00, 'Troca do filtro de combustível', 'Verificar conexões do sistema'),
(11, 450.00, 'Revisão completa do veículo', 'Inclui inspeção dos principais sistemas');


-- ORDENS DE SERVICO
INSERT INTO ORDEM_SERVICO
(ID_VEICULO, ID_FUNCIONARIO, DATA_PREVISTA, DATA_TERMINO, STATUS_SERVICO, FORMA_PAGAMENTO)
VALUES
(1, 12, '2026-11-20', '2026-11-20', 'FINALIZADO', 'PIX'),
(2, 4, '2026-11-21', '2026-11-21', 'FINALIZADO', 'CRÉDITO'),
(3, 17, '2026-11-22', '2026-11-22', 'FINALIZADO', 'DÉBITO'),
(4, 9, '2026-11-23', NULL, 'EM ANDAMENTO', 'DINHEIRO'),
(5, 2, '2026-11-24', NULL, 'ABERTO', 'PIX'),
(6, 14, '2026-11-25', '2026-11-25', 'FINALIZADO', 'CRÉDITO'),
(7, 6, '2026-11-26', NULL, 'EM ANDAMENTO', 'DÉBITO'),
(8, 19, '2026-11-27', NULL, 'ABERTO', 'PIX'),
(9, 8, '2026-11-28', NULL, 'ABERTO', 'CRÉDITO'),
(10, 15, '2026-11-29', '2026-11-29', 'FINALIZADO', 'DINHEIRO'),
(11, 3, '2026-11-30', NULL, 'EM ANDAMENTO', 'PIX'),
(12, 11, '2026-12-01', NULL, 'ABERTO', 'DÉBITO'),
(13, 20, '2026-12-02', '2026-12-02', 'FINALIZADO', 'CRÉDITO'),
(14, 7, '2026-12-03', NULL, 'ABERTO', 'PIX'),
(15, 16, '2026-12-04', NULL, 'EM ANDAMENTO', 'DINHEIRO'),
(16, 1, '2026-12-05', '2026-12-05', 'FINALIZADO', 'DÉBITO'),
(17, 13, '2026-12-06', NULL, 'ABERTO', 'CRÉDITO'),
(18, 18, '2026-12-07', NULL, 'EM ANDAMENTO', 'PIX'),
(19, 5, '2026-12-08', '2026-12-08', 'FINALIZADO', 'DINHEIRO'),
(20, 10, '2026-12-09', NULL, 'ABERTO', 'DÉBITO');


-- ITENS DE SERVICO DAS ORDENS
INSERT INTO ITEM_ORDEM_SERVICO
(ID_ORDEM, ID_SERVICO, QUANTIDADE, PRECO_UNITARIO)
VALUES
(1, 3, 1, 250.00),
(2, 8, 1, 220.00),
(3, 1, 1, 120.00),
(4, 5, 1, 130.00),
(5, 12, 1, 250.00),
(6, 7, 1, 70.00),
(7, 10, 1, 200.00),
(8, 15, 1, 200.00),
(9, 20, 1, 450.00),
(10, 4, 1, 150.00),
(11, 6, 1, 90.00),
(12, 13, 1, 250.00),
(13, 18, 1, 80.00),
(14, 2, 1, 180.00),
(15, 17, 1, 350.00),
(16, 9, 1, 160.00),
(17, 14, 1, 140.00),
(18, 11, 1, 130.00),
(19, 16, 1, 100.00),
(20, 19, 1, 60.00);


-- INDEX

-- BUSCAR CLIENTES PELO NOME
CREATE INDEX IDX_CLIENTE_NOME
ON CLIENTE(NOME);

-- BUSCAR FUNCIONARIOS PELO CARGO
CREATE INDEX IDX_FUNCIONARIO_CARGO
ON FUNCIONARIO(CARGO);

-- BUSCAR VEICULOS PELA MARCA
CREATE INDEX IDX_VEICULO_MARCA
ON VEICULO(MARCA);

-- BUSCAR PECAS PELO NOME
CREATE INDEX IDX_PECAS_NOME
ON PECAS(NOME);

-- BUSCAR SERVICOS PELO PRECO
CREATE INDEX IDX_SERVICOS_PRECO
ON SERVICOS(PRECO);

-- BUSCAR ORDENS PELO STATUS
CREATE INDEX IDX_ORDEM_STATUS
ON ORDEM_SERVICO(STATUS_SERVICO);

-- BUSCAR ORDENS PELA DATA PREVISTA
CREATE INDEX IDX_ORDEM_DATA_PREVISTA
ON ORDEM_SERVICO(DATA_PREVISTA);

-- BUSCAR ITENS PELO ID DA ORDEM
CREATE INDEX IDX_ITEM_ORDEM
ON ITEM_ORDEM_SERVICO(ID_ORDEM);

-- BUSCAR PECAS UTILIZADAS NAS ORDENS
CREATE INDEX IDX_ITEM_PECA_ORDEM
ON ITEM_ORDEM_PECA(ID_ORDEM);


-- CONSULTAR OS INDICES
SHOW INDEX FROM CLIENTE;
SHOW INDEX FROM ORDEM_SERVICO;
SHOW INDEX FROM SERVICOS;


-- TESTE
EXPLAIN
SELECT NOME
FROM CLIENTE
WHERE NOME = 'Gabriela Lima'


-- 3. DQL E TCL

-- SELECT
SELECT NOME, ENDERECO, STATUS_CLIENTE
FROM CLIENTE;

SELECT NOME, CARGO, SALARIO
FROM FUNCIONARIO;

SELECT MODELO, MARCA, PLACA
FROM VEICULO;

SELECT NOME, QTD_ESTOQUE
FROM PECAS;

SELECT CS.NOME AS TIPO, S.DESCRICAO
FROM SERVICOS AS S
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA;

SELECT OS.ID_ORDEM, C.ID_CLIENTE, C.NOME,
       OS.STATUS_SERVICO,
       (SELECT SUM(IOS.QUANTIDADE * IOS.PRECO_UNITARIO)
        FROM ITEM_ORDEM_SERVICO AS IOS
        WHERE IOS.ID_ORDEM = OS.ID_ORDEM)
       AS VALOR_TOTAL
FROM ORDEM_SERVICO AS OS
INNER JOIN VEICULO AS V
ON OS.ID_VEICULO = V.ID_VEICULO
INNER JOIN CLIENTE AS C
ON V.ID_CLIENTE = C.ID_CLIENTE;


SELECT NOME AS CLIENTE,
       ENDERECO AS LOCAL_ENTREGA
FROM CLIENTE;


-- DISTINCT
SELECT DISTINCT CS.NOME AS TIPO
FROM SERVICOS AS S
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA;

SELECT DISTINCT MARCA
FROM VEICULO;


-- WHERE
SELECT NOME, TELEFONE
FROM CLIENTE
WHERE STATUS_CLIENTE = FALSE;

SELECT CS.NOME AS TIPO, S.PRECO
FROM SERVICOS AS S
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA
WHERE S.PRECO >= 250;


-- AND, OR, NOT
SELECT MODELO, MARCA, PLACA
FROM VEICULO
WHERE NOT MARCA = 'Jeep';

SELECT CS.NOME AS TIPO, S.PRECO
FROM SERVICOS AS S
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA
WHERE S.PRECO >= 100 AND S.PRECO <= 200;

SELECT NOME, TELEFONE, SALARIO
FROM FUNCIONARIO
WHERE SALARIO = 3200 OR SALARIO = 4000;


-- BETWEEN
SELECT NOME, QTD_ESTOQUE
FROM PECAS
WHERE QTD_ESTOQUE BETWEEN 20 AND 40;


-- IN
SELECT MODELO, MARCA, PLACA
FROM VEICULO
WHERE MARCA IN ('Honda', 'Jeep', 'Fiat');

SELECT MODELO, MARCA, PLACA
FROM VEICULO
WHERE MARCA NOT IN ('Honda', 'Jeep', 'Fiat');


-- LIKE
SELECT NOME, ENDERECO
FROM CLIENTE
WHERE ENDERECO LIKE '%Rua%';


-- NULL
SELECT NOME, EMAIL, TELEFONE
FROM CLIENTE
WHERE EMAIL IS NULL;


-- ORDER BY
SELECT NOME, TELEFONE
FROM CLIENTE
ORDER BY NOME ASC;

SELECT S.PRECO, CS.NOME AS TIPO, S.DESCRICAO
FROM SERVICOS AS S
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA
ORDER BY S.PRECO DESC;


-- LIMIT
SELECT MODELO, MARCA, PLACA
FROM VEICULO
ORDER BY MODELO DESC
LIMIT 7;

SELECT MODELO, MARCA, PLACA
FROM VEICULO
ORDER BY MODELO DESC
LIMIT 5 OFFSET 3;


-- UPPER E LOWER
SELECT UPPER(MODELO) AS MODELO_MAIUSCULO,
       LOWER(MARCA) AS MARCA_MINUSCULA
FROM VEICULO;


-- CONCAT
SELECT CONCAT(NOME, ' --- ', ENDERECO)
AS CLIENTE_E_ENDERECO
FROM CLIENTE;


-- COALESCE
SELECT NOME,
       COALESCE(EMAIL, 'Não Informado') AS EMAIL
FROM CLIENTE;


-- COUNT
SELECT COUNT(*) AS TOTAL_CLIENTE
FROM CLIENTE;


-- MIN, MAX E AVG
SELECT MIN(PRECO) AS SERVICO_MAIS_BARATO,
       MAX(PRECO) AS SERVICO_MAIS_CARO,
       ROUND(AVG(PRECO), 2) AS MEDIA_PRECOS_SERVICOS
FROM SERVICOS;


-- INNER JOIN
SELECT C.NOME, C.CPF,
       V.MODELO, V.PLACA,
       CS.NOME AS TIPO_SERVICO,
       S.DESCRICAO AS SERVICO_ESCOLHIDO,
       OS.STATUS_SERVICO,
       IOS.QUANTIDADE,
       IOS.PRECO_UNITARIO,
       (IOS.QUANTIDADE * IOS.PRECO_UNITARIO) AS VALOR_SERVICO,
       OS.FORMA_PAGAMENTO
FROM CLIENTE AS C
INNER JOIN VEICULO AS V
ON C.ID_CLIENTE = V.ID_CLIENTE
INNER JOIN ORDEM_SERVICO AS OS
ON V.ID_VEICULO = OS.ID_VEICULO
INNER JOIN ITEM_ORDEM_SERVICO AS IOS
ON OS.ID_ORDEM = IOS.ID_ORDEM
INNER JOIN SERVICOS AS S
ON IOS.ID_SERVICO = S.ID_SERVICO
INNER JOIN CATEGORIA_SERVICO AS CS
ON S.ID_CATEGORIA = CS.ID_CATEGORIA;


-- ORDEM, CLIENTE E VEICULO
SELECT OS.ID_ORDEM,
       C.NOME AS CLIENTE,
       V.MODELO,
       V.PLACA,
       OS.STATUS_SERVICO,
       OS.DATA_PREVISTA,
       OS.DATA_TERMINO
FROM ORDEM_SERVICO AS OS
INNER JOIN VEICULO AS V
ON OS.ID_VEICULO = V.ID_VEICULO
INNER JOIN CLIENTE AS C
ON V.ID_CLIENTE = C.ID_CLIENTE;



-- TRANSACTION, SAVEPOINT E ROLLBACK

START TRANSACTION;

UPDATE SERVICOS
SET PRECO = PRECO * 1.10
WHERE ID_CATEGORIA = 1;

SELECT * FROM SERVICOS;

SAVEPOINT AUMENTO_MANUTENCAO;

UPDATE PECAS
SET QTD_ESTOQUE = QTD_ESTOQUE + 10
WHERE QTD_ESTOQUE <= 15;

SELECT * FROM PECAS;

ROLLBACK TO SAVEPOINT AUMENTO_MANUTENCAO;

ROLLBACK;


-- COMMIT

START TRANSACTION;

UPDATE PECAS
SET QTD_ESTOQUE = QTD_ESTOQUE + 5
WHERE ID_PECA = 1;

COMMIT;


-------------------------------------------------------------------------------
SHOW TABLES;

SELECT * FROM CLIENTE;
SELECT * FROM FUNCIONARIO;
SELECT * FROM VEICULO;
SELECT * FROM FORNECEDOR;
SELECT * FROM PECAS;
SELECT * FROM CATEGORIA_SERVICO;
SELECT * FROM SERVICOS;
SELECT * FROM ORDEM_SERVICO;
SELECT * FROM ITEM_ORDEM_SERVICO;
SELECT * FROM ITEM_ORDEM_PECA;