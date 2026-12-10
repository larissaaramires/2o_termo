// ============================================
// TODASORDENS.JS - LISTA COMPLETA DE ORDENS DE SERVIÇO
// ============================================
// - Carrega todas as ordens do banco
// - Filtra por status (botões) e por texto (pesquisa)
// - Permite trocar o status, editar, excluir e criar ordens

exigirLogin();

const listaOrdens = document.getElementById('listaOrdens');
const pesquisaPedido = document.getElementById('pesquisaPedido');
let ordens = [];        // ordens carregadas do banco
let filtroStatus = '';  // '' = todas


async function carregarOrdens() {
    try {
        const rota = filtroStatus ? '/ordens?status=' + encodeURIComponent(filtroStatus) : '/ordens';
        ordens = await api.get(rota);
        desenharOrdens();
    } catch (erro) {
        listaOrdens.innerHTML = `<p class="vazio">${escaparHTML(erro.message)}</p>`;
    }
}


function desenharOrdens() {
    // Pesquisa por texto (número, cliente, serviço, placa...) sem ir ao banco de novo
    const texto = pesquisaPedido.value.toLowerCase().trim();
    const visiveis = ordens.filter(o => {
        const conteudo = [
            '#' + o.ID_ORDEM, 'pedido #' + o.ID_ORDEM, o.CLIENTE, o.SERVICOS,
            o.MARCA, o.MODELO, o.PLACA, o.FUNCIONARIO, infoStatus(o.STATUS_SERVICO).texto
        ].join(' ').toLowerCase();
        return conteudo.includes(texto);
    });

    if (visiveis.length === 0) {
        listaOrdens.innerHTML = '<p class="vazio">Nenhuma ordem encontrada.</p>';
        return;
    }

    listaOrdens.innerHTML = visiveis.map(o => {
        const s = infoStatus(o.STATUS_SERVICO);
        return `
            <article class="pedido">
                <h2>Pedido #${doisDigitos(o.ID_ORDEM)}</h2>
                <p>
                    <span>${escaparHTML(o.SERVICOS || 'Sem serviço')}</span>
                    <span class="${s.classe}">${s.texto}</span>
                </p>
                <section class="detalhes-ordem">
                    <span>Cliente: ${escaparHTML(o.CLIENTE)}</span>
                    <span>Veículo: ${escaparHTML(o.MARCA)} ${escaparHTML(o.MODELO)} (${escaparHTML(o.PLACA)})</span>
                    <span>Responsável: ${escaparHTML(o.FUNCIONARIO)}</span>
                    <span>Previsão: ${formatarData(o.DATA_PREVISTA)}</span>
                    <span>Pagamento: ${escaparHTML(o.FORMA_PAGAMENTO)}</span>
                    <strong>${formatarMoeda(o.VALOR_TOTAL)}</strong>
                </section>
                <section class="acoes">
                    <select class="trocar-status" data-id="${o.ID_ORDEM}" aria-label="Trocar status">
                        <option value="ABERTO" ${o.STATUS_SERVICO === 'ABERTO' ? 'selected' : ''}>Pendente</option>
                        <option value="EM ANDAMENTO" ${o.STATUS_SERVICO === 'EM ANDAMENTO' ? 'selected' : ''}>Em andamento</option>
                        <option value="FINALIZADO" ${o.STATUS_SERVICO === 'FINALIZADO' ? 'selected' : ''}>Concluído</option>
                    </select>
                    <button type="button" class="btn-editar" data-id="${o.ID_ORDEM}">Editar</button>
                    <button type="button" class="btn-excluir" data-id="${o.ID_ORDEM}">Excluir</button>
                </section>
            </article>`;
    }).join('');
}


// ---------- EVENTOS ----------

// Pesquisa enquanto digita
pesquisaPedido.addEventListener('input', desenharOrdens);

// Botões de filtro por status
document.querySelectorAll('.filtro[data-status]').forEach(botao => {
    botao.addEventListener('click', () => {
        document.querySelectorAll('.filtro[data-status]').forEach(b => b.classList.remove('ativo'));
        botao.classList.add('ativo');
        filtroStatus = botao.dataset.status;
        carregarOrdens();
    });
});

// Nova ordem
document.getElementById('btnNovaOrdem').addEventListener('click', () => {
    abrirFormularioOrdem(null, carregarOrdens);
});

// Trocar status direto na lista
listaOrdens.addEventListener('change', async (evento) => {
    const select = evento.target.closest('.trocar-status');
    if (!select) return;

    try {
        await api.patch('/ordens/' + select.dataset.id + '/status', { STATUS_SERVICO: select.value });
        aviso('Status do pedido #' + select.dataset.id + ' atualizado!');
        carregarOrdens();
    } catch (erro) {
        aviso(erro.message, 'erro');
        carregarOrdens();
    }
});

// Editar e excluir
listaOrdens.addEventListener('click', async (evento) => {
    const botao = evento.target.closest('button[data-id]');
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const ordem = ordens.find(o => o.ID_ORDEM === id);

    if (botao.classList.contains('btn-editar')) {
        abrirFormularioOrdem(ordem, carregarOrdens);
    }

    if (botao.classList.contains('btn-excluir')) {
        if (!confirm(`Excluir o pedido #${id}? Os itens dessa ordem também serão apagados.`)) return;
        try {
            await api.delete('/ordens/' + id);
            aviso('Pedido #' + id + ' excluído!');
            carregarOrdens();
        } catch (erro) {
            aviso(erro.message, 'erro');
        }
    }
});

carregarOrdens();