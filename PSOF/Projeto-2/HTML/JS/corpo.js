// ============================================
// CORPO.JS - ÁREA DO FUNCIONÁRIO
// ============================================
// Busca os dados no banco (através da API) e preenche a página:
// cards, pedidos, agenda, clientes, veículos, peças, serviços e histórico.
// Também liga os botões de cadastrar, editar e excluir.

const funcionario = exigirLogin();

// Guardamos as últimas listas carregadas para usar ao clicar em "Editar"
const dados = { clientes: [], veiculos: [], pecas: [], servicos: [], ordens: [] };


// ============================================
// 1. INÍCIO (saudação e cards)
// ============================================

function mostrarSaudacao() {
    if (!funcionario) return;
    const primeiroNome = funcionario.NOME.split(' ')[0];
    document.getElementById('saudacao').textContent = `Olá, ${primeiroNome}!`;
    document.getElementById('cargoFuncionario').textContent =
        `${funcionario.CARGO} • Resumo das atividades da oficina`;
}

async function carregarCards() {
    try {
        const d = await api.get('/dashboard');

        document.getElementById('cardDoDia').textContent = doisDigitos(d.ordens.doDia);
        document.getElementById('cardConcluidos').textContent = doisDigitos(d.ordens.concluidas);
        document.getElementById('cardPendentes').textContent = doisDigitos(d.ordens.pendentes);
        document.getElementById('cardAndamento').textContent = doisDigitos(d.ordens.emAndamento);

        document.getElementById('cardPecasEstoque').textContent = doisDigitos(d.pecas.tipos);
        document.getElementById('cardEstoqueBaixo').textContent = doisDigitos(d.pecas.estoqueBaixo);

        document.getElementById('cardServicosCadastrados').textContent = doisDigitos(d.servicos.total);
        document.getElementById('cardServicosAndamento').textContent = doisDigitos(d.ordens.emAndamento);
    } catch (erro) {
        aviso(erro.message, 'erro');
    }
}


// ============================================
// 2. ORDENS DE SERVIÇO (pedidos recentes)
// ============================================

async function carregarPedidosRecentes() {
    const lista = document.getElementById('listaPedidos');
    try {
        const ordens = await api.get('/ordens?limite=3');
        guardarOrdens(ordens);

        if (ordens.length === 0) {
            lista.innerHTML = '<p class="vazio">Nenhuma ordem cadastrada.</p>';
            return;
        }

        lista.innerHTML = ordens.map(o => {
            const s = infoStatus(o.STATUS_SERVICO);
            return `
                <article class="pedido clicavel" data-ordem="${o.ID_ORDEM}" title="Clique para editar">
                    <h3>Pedido #${o.ID_ORDEM}</h3>
                    <p>
                        ${escaparHTML(o.SERVICOS || 'Sem serviço')}
                        <span class="badge ${s.bootstrap}">${s.texto}</span>
                    </p>
                </article>`;
        }).join('');
    } catch (erro) {
        lista.innerHTML = `<p class="vazio">${escaparHTML(erro.message)}</p>`;
    }
}


// ============================================
// 3. AGENDA (próximas ordens que ainda não terminaram)
// ============================================

async function carregarAgenda() {
    const lista = document.getElementById('listaAgenda');
    try {
        const ordens = await api.get('/ordens?agenda=1&limite=5');
        guardarOrdens(ordens);

        if (ordens.length === 0) {
            lista.innerHTML = '<p class="vazio">Nenhum compromisso pendente a partir de hoje.</p>';
            return;
        }

        lista.innerHTML = ordens.map(o => {
            const s = infoStatus(o.STATUS_SERVICO);
            const ehHoje = o.DATA_PREVISTA === hojeISO();
            return `
                <article class="horario clicavel" data-ordem="${o.ID_ORDEM}" title="Clique para editar">
                    <h3>${ehHoje ? 'Hoje' : formatarData(o.DATA_PREVISTA).slice(0, 5)}</h3>
                    <h4>${escaparHTML(o.SERVICOS || 'Sem serviço')}</h4>
                    <p>
                        Cliente: ${escaparHTML(o.CLIENTE)} • ${escaparHTML(o.MARCA)} ${escaparHTML(o.MODELO)}
                        <span class="badge ${s.bootstrap}">${s.texto}</span>
                    </p>
                </article>`;
        }).join('');
    } catch (erro) {
        lista.innerHTML = `<p class="vazio">${escaparHTML(erro.message)}</p>`;
    }
}

function guardarOrdens(ordens) {
    ordens.forEach(o => {
        const i = dados.ordens.findIndex(x => x.ID_ORDEM === o.ID_ORDEM);
        if (i >= 0) dados.ordens[i] = o; else dados.ordens.push(o);
    });
}

// Clicar em um pedido ou compromisso abre o formulário para editar a ordem
function ligarCliqueOrdens(idContainer) {
    document.getElementById(idContainer).addEventListener('click', (evento) => {
        const item = evento.target.closest('[data-ordem]');
        if (!item) return;
        const ordem = dados.ordens.find(o => o.ID_ORDEM === Number(item.dataset.ordem));
        if (ordem) abrirFormularioOrdem(ordem, atualizarTudo);
    });
}


// ============================================
// 4. LISTAS COM PESQUISA (clientes, veículos, peças, serviços)
// ============================================
// Cada lista tem: um campo de pesquisa, uma área de resultados
// e um botão de cadastrar. A função abaixo faz isso para qualquer uma.

function criarLista({ chave, rota, idPesquisa, idResultados, idCampoId, montarItem, abrirForm }) {
    const pesquisa = document.getElementById(idPesquisa);
    const resultados = document.getElementById(idResultados);

    async function carregar() {
        const busca = pesquisa.value.trim();
        try {
            const linhas = await api.get(rota + (busca ? '?busca=' + encodeURIComponent(busca) : ''));
            dados[chave] = linhas;

            if (linhas.length === 0) {
                resultados.innerHTML = '<p class="vazio">Nada encontrado.</p>';
                return;
            }

            resultados.innerHTML = linhas.map(item => `
                <article class="item-resultado">
                    <section class="info">${montarItem(item)}</section>
                    <section class="acoes">
                        <button type="button" class="btn-editar" data-id="${item[idCampoId]}">Editar</button>
                        <button type="button" class="btn-excluir" data-id="${item[idCampoId]}">Excluir</button>
                    </section>
                </article>`).join('');
        } catch (erro) {
            resultados.innerHTML = `<p class="vazio">${escaparHTML(erro.message)}</p>`;
        }
    }

    // Pesquisa enquanto digita
    pesquisa.addEventListener('input', esperarDigitacao(carregar));

    // Botões Editar e Excluir (um único "ouvinte" para a lista toda)
    resultados.addEventListener('click', async (evento) => {
        const botao = evento.target.closest('button[data-id]');
        if (!botao) return;

        const id = Number(botao.dataset.id);
        const item = dados[chave].find(x => x[idCampoId] === id);

        if (botao.classList.contains('btn-editar')) {
            abrirForm(item);
        }

        if (botao.classList.contains('btn-excluir')) {
            if (!confirm('Tem certeza que deseja excluir este registro?')) return;
            try {
                await api.delete(rota + '/' + id);
                aviso('Excluído com sucesso!');
                atualizarTudo();
            } catch (erro) {
                aviso(erro.message, 'erro');
            }
        }
    });

    return carregar;
}


// ----- CLIENTES -----

const carregarClientes = criarLista({
    chave: 'clientes',
    rota: '/clientes',
    idPesquisa: 'pesquisaCliente',
    idResultados: 'resultadosClientes',
    idCampoId: 'ID_CLIENTE',
    montarItem: (c) => `
        <h3>${escaparHTML(c.NOME)}
            ${c.STATUS_CLIENTE ? '' : '<span class="badge text-bg-secondary">Inativo</span>'}</h3>
        <p>CPF: ${escaparHTML(c.CPF)} • Tel: ${escaparHTML(c.TELEFONE)}</p>
        <p>${escaparHTML(c.EMAIL)} • ${escaparHTML(c.ENDERECO)}</p>
        <p>Veículos: ${c.QTD_VEICULOS}</p>`,
    abrirForm: formularioCliente
});

function formularioCliente(cliente) {
    abrirFormulario({
        titulo: cliente ? 'Editar cliente' : 'Novo cliente',
        valores: cliente || {},
        campos: [
            { nome: 'NOME', rotulo: 'Nome', obrigatorio: true, maxlength: 60 },
            { nome: 'CPF', rotulo: 'CPF', obrigatorio: true, mascara: 'cpf', placeholder: '000.000.000-00' },
            { nome: 'EMAIL', rotulo: 'E-mail', tipo: 'email', obrigatorio: true, maxlength: 60 },
            { nome: 'TELEFONE', rotulo: 'Telefone', obrigatorio: true, mascara: 'telefone', placeholder: '19 98765-4321' },
            { nome: 'ENDERECO', rotulo: 'Endereço', obrigatorio: true, maxlength: 80 },
            { nome: 'STATUS_CLIENTE', rotulo: 'Cliente ativo', tipo: 'checkbox' }
        ],
        aoSalvar: async (d) => {
            if (cliente) await api.put('/clientes/' + cliente.ID_CLIENTE, d);
            else await api.post('/clientes', d);
            aviso(cliente ? 'Cliente atualizado!' : 'Cliente cadastrado!');
            atualizarTudo();
        }
    });
}


// ----- VEÍCULOS -----

const carregarVeiculos = criarLista({
    chave: 'veiculos',
    rota: '/veiculos',
    idPesquisa: 'pesquisaVeiculo',
    idResultados: 'resultadosVeiculos',
    idCampoId: 'ID_VEICULO',
    montarItem: (v) => `
        <h3>${escaparHTML(v.MARCA)} ${escaparHTML(v.MODELO)} — ${v.ANO_LANCAMENTO}</h3>
        <p>Placa: ${escaparHTML(v.PLACA)}</p>
        <p>Proprietário: ${escaparHTML(v.CLIENTE)}</p>`,
    abrirForm: formularioVeiculo
});

async function formularioVeiculo(veiculo) {
    let clientes;
    try {
        clientes = await api.get('/clientes');
    } catch (erro) {
        aviso(erro.message, 'erro');
        return;
    }

    abrirFormulario({
        titulo: veiculo ? 'Editar veículo' : 'Novo veículo',
        valores: veiculo || {},
        campos: [
            { nome: 'ID_CLIENTE', rotulo: 'Proprietário', tipo: 'select', obrigatorio: true,
              opcoes: clientes.map(c => ({ valor: c.ID_CLIENTE, texto: `${c.NOME} (${c.CPF})` })) },
            { nome: 'MARCA', rotulo: 'Marca', obrigatorio: true, maxlength: 60 },
            { nome: 'MODELO', rotulo: 'Modelo', obrigatorio: true, maxlength: 60 },
            { nome: 'PLACA', rotulo: 'Placa', obrigatorio: true, mascara: 'placa', placeholder: 'ABC1D23' },
            { nome: 'ANO_LANCAMENTO', rotulo: 'Ano', tipo: 'number', obrigatorio: true,
              min: 1901, max: new Date().getFullYear() + 1 }
        ],
        aoSalvar: async (d) => {
            if (veiculo) await api.put('/veiculos/' + veiculo.ID_VEICULO, d);
            else await api.post('/veiculos', d);
            aviso(veiculo ? 'Veículo atualizado!' : 'Veículo cadastrado!');
            atualizarTudo();
        }
    });
}


// ----- PEÇAS -----

const carregarPecas = criarLista({
    chave: 'pecas',
    rota: '/pecas',
    idPesquisa: 'pesquisaPeca',
    idResultados: 'resultadosPecas',
    idCampoId: 'ID_PECA',
    montarItem: (p) => `
        <h3>#${p.ID_PECA} • ${escaparHTML(p.NOME)}
            <span class="badge ${p.QTD_ESTOQUE <= 7 ? 'text-bg-danger' : 'text-bg-success'}">
                ${p.QTD_ESTOQUE} em estoque</span></h3>
        <p>${escaparHTML(p.DESCRICAO)}</p>
        <p>Fornecedor: ${escaparHTML(p.FORNECEDOR)}</p>`,
    abrirForm: formularioPeca
});

async function formularioPeca(peca) {
    let fornecedores;
    try {
        fornecedores = await api.get('/fornecedores');
    } catch (erro) {
        aviso(erro.message, 'erro');
        return;
    }

    abrirFormulario({
        titulo: peca ? 'Editar peça' : 'Nova peça',
        valores: peca || {},
        campos: [
            { nome: 'NOME', rotulo: 'Nome da peça', obrigatorio: true, maxlength: 60 },
            { nome: 'DESCRICAO', rotulo: 'Descrição', tipo: 'textarea', obrigatorio: true, maxlength: 120 },
            { nome: 'ID_FORNECEDOR', rotulo: 'Fornecedor', tipo: 'select', obrigatorio: true,
              opcoes: fornecedores.map(f => ({ valor: f.ID_FORNECEDOR, texto: f.NOME })) },
            { nome: 'QTD_ESTOQUE', rotulo: 'Quantidade em estoque', tipo: 'number', obrigatorio: true, min: 0, padrao: 0 }
        ],
        aoSalvar: async (d) => {
            if (peca) await api.put('/pecas/' + peca.ID_PECA, d);
            else await api.post('/pecas', d);
            aviso(peca ? 'Peça atualizada!' : 'Peça cadastrada!');
            atualizarTudo();
        }
    });
}


// ----- SERVIÇOS -----

const carregarServicos = criarLista({
    chave: 'servicos',
    rota: '/servicos',
    idPesquisa: 'pesquisaServico',
    idResultados: 'resultadosServicos',
    idCampoId: 'ID_SERVICO',
    montarItem: (s) => `
        <h3>#${s.ID_SERVICO} • ${escaparHTML(s.DESCRICAO)}</h3>
        <p>Categoria: ${escaparHTML(s.CATEGORIA)} • <strong>${formatarMoeda(s.PRECO)}</strong></p>
        ${s.OBSERVACAO ? `<p>Obs.: ${escaparHTML(s.OBSERVACAO)}</p>` : ''}`,
    abrirForm: formularioServico
});

async function formularioServico(servico) {
    let categorias;
    try {
        categorias = await api.get('/categorias');
    } catch (erro) {
        aviso(erro.message, 'erro');
        return;
    }

    abrirFormulario({
        titulo: servico ? 'Editar serviço' : 'Novo serviço',
        valores: servico || {},
        campos: [
            { nome: 'DESCRICAO', rotulo: 'Descrição do serviço', obrigatorio: true, maxlength: 120 },
            { nome: 'ID_CATEGORIA', rotulo: 'Categoria', tipo: 'select', obrigatorio: true,
              opcoes: categorias.map(c => ({ valor: c.ID_CATEGORIA, texto: c.NOME })) },
            { nome: 'PRECO', rotulo: 'Preço (R$)', tipo: 'number', obrigatorio: true, min: 0, passo: '0.01' },
            { nome: 'OBSERVACAO', rotulo: 'Observação', tipo: 'textarea', maxlength: 120 }
        ],
        aoSalvar: async (d) => {
            if (servico) await api.put('/servicos/' + servico.ID_SERVICO, d);
            else await api.post('/servicos', d);
            aviso(servico ? 'Serviço atualizado!' : 'Serviço cadastrado!');
            atualizarTudo();
        }
    });
}


// ============================================
// 5. HISTÓRICO (ordens finalizadas)
// ============================================

async function carregarHistorico() {
    const lista = document.getElementById('listaHistorico');
    try {
        const ordens = await api.get('/ordens?status=FINALIZADO');

        if (ordens.length === 0) {
            lista.innerHTML = '<p class="vazio">Nenhum serviço finalizado ainda.</p>';
            return;
        }

        lista.innerHTML = ordens.map(o => `
            <article class="historico">
                <section class="informacoes-historico">
                    <h3>Ordem de serviço #${o.ID_ORDEM}</h3>
                    <p>Cliente: ${escaparHTML(o.CLIENTE)}</p>
                    <p>Veículo: ${escaparHTML(o.MARCA)} ${escaparHTML(o.MODELO)} — ${o.ANO_LANCAMENTO}</p>
                    <p>Serviço: ${escaparHTML(o.SERVICOS || '-')}</p>
                    <p>Finalizado em: ${formatarData(o.DATA_TERMINO)} • ${escaparHTML(o.FORMA_PAGAMENTO)}</p>
                </section>
                <section class="detalhes-historico">
                    <p>
                        <strong>${formatarMoeda(o.VALOR_TOTAL)}</strong>
                        <span class="badge text-bg-success">Concluído</span>
                    </p>
                </section>
            </article>`).join('');
    } catch (erro) {
        lista.innerHTML = `<p class="vazio">${escaparHTML(erro.message)}</p>`;
    }
}


// ============================================
// 6. LIGANDO TUDO
// ============================================

// Recarrega todas as partes da página (usado depois de salvar/excluir)
function atualizarTudo() {
    dados.ordens = [];
    carregarCards();
    carregarPedidosRecentes();
    carregarAgenda();
    carregarClientes();
    carregarVeiculos();
    carregarPecas();
    carregarServicos();
    carregarHistorico();
}

// Botões de cadastrar
document.getElementById('btnNovaOrdem').addEventListener('click', () => abrirFormularioOrdem(null, atualizarTudo));
document.getElementById('btnNovoCliente').addEventListener('click', () => formularioCliente(null));
document.getElementById('btnNovoVeiculo').addEventListener('click', () => formularioVeiculo(null));
document.getElementById('btnNovaPeca').addEventListener('click', () => formularioPeca(null));
document.getElementById('btnNovoServico').addEventListener('click', () => formularioServico(null));

// Botão sair
document.getElementById('btnSair').addEventListener('click', (evento) => {
    evento.preventDefault();
    sair();
});

// Clique nos pedidos e na agenda
ligarCliqueOrdens('listaPedidos');
ligarCliqueOrdens('listaAgenda');

// Começa!
if (funcionario) {
    mostrarSaudacao();
    atualizarTudo();
}