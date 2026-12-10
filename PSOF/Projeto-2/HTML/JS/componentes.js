// ============================================
// COMPONENTES.JS - PEÇAS REUTILIZÁVEIS DA TELA
// ============================================
// - aviso(): mensagem rápida no canto da tela
// - abrirFormulario(): janela (modal) com formulário para cadastrar/editar
// - abrirFormularioOrdem(): formulário pronto de ordem de serviço
// Precisa do api.js e do Bootstrap (bootstrap.bundle.min.js) carregados antes.


// ---------- AVISO (TOAST) ----------

function aviso(mensagem, tipo = 'sucesso') {
    let area = document.getElementById('areaAvisos');
    if (!area) {
        area = document.createElement('section');
        area.id = 'areaAvisos';
        document.body.appendChild(area);
    }

    const caixa = document.createElement('p');
    caixa.className = 'aviso aviso-' + tipo;
    caixa.textContent = mensagem;
    area.appendChild(caixa);

    setTimeout(() => caixa.classList.add('sumindo'), 3000);
    setTimeout(() => caixa.remove(), 3500);
}


// ---------- MÁSCARAS DOS CAMPOS ----------

const mascaras = {
    // 12345678901 -> 123.456.789-01
    cpf(valor) {
        return valor.replace(/\D/g, '').slice(0, 11)
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    },
    // 19987651001 -> 19 98765-1001
    telefone(valor) {
        return valor.replace(/\D/g, '').slice(0, 11)
            .replace(/^(\d{2})(\d)/, '$1 $2')
            .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
    },
    // abc-1d23 -> ABC1D23
    placa(valor) {
        return valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
    }
};


// ---------- FORMULÁRIO EM JANELA (MODAL) ----------
//
// Exemplo de uso:
// abrirFormulario({
//     titulo: 'Novo cliente',
//     campos: [
//         { nome: 'NOME', rotulo: 'Nome', obrigatorio: true },
//         { nome: 'CPF',  rotulo: 'CPF',  mascara: 'cpf' }
//     ],
//     valores: { NOME: 'Ana' },                 // (opcional) para editar
//     aoSalvar: async (dados) => { await api.post('/clientes', dados); }
// });

function criarModal() {
    let modal = document.getElementById('modalFormulario');
    if (modal) return modal;

    modal = document.createElement('section');
    modal.className = 'modal fade';
    modal.id = 'modalFormulario';
    modal.tabIndex = -1;
    modal.setAttribute('data-bs-theme', 'dark');
    modal.innerHTML = `
        <section class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <form class="modal-content" novalidate>
                <header class="modal-header">
                    <h2 class="modal-title"></h2>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
                </header>
                <section class="modal-body"></section>
                <footer class="modal-footer">
                    <p class="erro-formulario"></p>
                    <button type="button" class="btn-cancelar" data-bs-dismiss="modal">Cancelar</button>
                    <button type="submit" class="btn-salvar">Salvar</button>
                </footer>
            </form>
        </section>`;
    document.body.appendChild(modal);
    return modal;
}

function montarCampo(campo, valor) {
    const id = 'campo_' + campo.nome;
    const obrigatorio = campo.obrigatorio ? 'required' : '';
    const asterisco = campo.obrigatorio ? ' *' : '';
    const valorSeguro = escaparHTML(valor ?? campo.padrao ?? '');
    let html = '';

    if (campo.tipo === 'select') {
        const opcoes = (campo.opcoes || []).map(op => {
            const marcado = String(op.valor) === String(valor ?? campo.padrao ?? '') ? 'selected' : '';
            return `<option value="${escaparHTML(op.valor)}" ${marcado}>${escaparHTML(op.texto)}</option>`;
        }).join('');
        html = `<select class="form-select" id="${id}" name="${campo.nome}" ${obrigatorio}>
                    <option value="">Selecione...</option>${opcoes}
                </select>`;

    } else if (campo.tipo === 'textarea') {
        html = `<textarea class="form-control" id="${id}" name="${campo.nome}" rows="2"
                    maxlength="${campo.maxlength || ''}" ${obrigatorio}>${valorSeguro}</textarea>`;

    } else if (campo.tipo === 'checkbox') {
        const marcado = (valor ?? campo.padrao ?? true) ? 'checked' : '';
        return `<section class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" id="${id}" name="${campo.nome}" ${marcado}>
                    <label class="form-check-label" for="${id}">${escaparHTML(campo.rotulo)}</label>
                </section>`;

    } else {
        const extras = [
            campo.maxlength ? `maxlength="${campo.maxlength}"` : '',
            campo.min !== undefined ? `min="${campo.min}"` : '',
            campo.max !== undefined ? `max="${campo.max}"` : '',
            campo.passo ? `step="${campo.passo}"` : '',
            campo.placeholder ? `placeholder="${escaparHTML(campo.placeholder)}"` : '',
            campo.mascara ? `data-mascara="${campo.mascara}"` : ''
        ].join(' ');
        html = `<input class="form-control" type="${campo.tipo || 'text'}" id="${id}"
                    name="${campo.nome}" value="${valorSeguro}" ${extras} ${obrigatorio}>`;
    }

    return `<section class="mb-3">
                <label class="form-label" for="${id}">${escaparHTML(campo.rotulo)}${asterisco}</label>
                ${html}
            </section>`;
}

function abrirFormulario({ titulo, campos, valores = {}, textoBotao = 'Salvar', aoSalvar }) {
    const modal = criarModal();
    const form = modal.querySelector('form');
    const corpo = modal.querySelector('.modal-body');
    const erro = modal.querySelector('.erro-formulario');
    const botaoSalvar = modal.querySelector('.btn-salvar');

    modal.querySelector('.modal-title').textContent = titulo;
    botaoSalvar.textContent = textoBotao;
    erro.textContent = '';
    corpo.innerHTML = campos.map(campo => montarCampo(campo, valores[campo.nome])).join('');

    // Liga as máscaras (CPF, telefone, placa)
    corpo.querySelectorAll('[data-mascara]').forEach(input => {
        const aplicar = () => { input.value = mascaras[input.dataset.mascara](input.value); };
        input.addEventListener('input', aplicar);
        aplicar();
    });

    // Troca o "submit" antigo pelo novo (evita salvar duas vezes)
    form.onsubmit = async (evento) => {
        evento.preventDefault();
        erro.textContent = '';

        // Confere os campos obrigatórios
        const vazio = campos.find(c => c.obrigatorio && !String(form.elements[c.nome].value).trim());
        if (vazio) {
            erro.textContent = 'Preencha o campo "' + vazio.rotulo + '".';
            form.elements[vazio.nome].focus();
            return;
        }

        // Junta os dados do formulário em um objeto { NOME: '...', CPF: '...' }
        const dados = {};
        campos.forEach(c => {
            const input = form.elements[c.nome];
            if (c.tipo === 'checkbox') dados[c.nome] = input.checked;
            else if (c.tipo === 'number') dados[c.nome] = input.value === '' ? null : Number(input.value);
            else dados[c.nome] = input.value.trim();
        });

        botaoSalvar.disabled = true;
        botaoSalvar.textContent = 'Salvando...';
        try {
            await aoSalvar(dados);
            bootstrap.Modal.getOrCreateInstance(modal).hide();
        } catch (e) {
            erro.textContent = e.message;
        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = textoBotao;
        }
    };

    bootstrap.Modal.getOrCreateInstance(modal).show();
}


// ---------- FORMULÁRIO DE ORDEM DE SERVIÇO ----------
// Usado na Agenda (corpo.html) e na página de todas as ordens.
// ordem = null  -> cria uma nova ordem
// ordem = {...} -> edita a ordem existente

async function abrirFormularioOrdem(ordem, depoisDeSalvar) {
    let veiculos, servicos, funcionarios;
    try {
        [veiculos, servicos, funcionarios] = await Promise.all([
            api.get('/veiculos'), api.get('/servicos'), api.get('/funcionarios')
        ]);
    } catch (e) {
        aviso(e.message, 'erro');
        return;
    }

    const logado = pegarFuncionario();
    const pagamentos = ['CRÉDITO', 'DÉBITO', 'DINHEIRO', 'PIX'].map(p => ({ valor: p, texto: p }));
    const opcoesFuncionario = funcionarios.map(f => ({ valor: f.ID_FUNCIONARIO, texto: `${f.NOME} (${f.CARGO})` }));

    if (!ordem) {
        // ----- NOVA ORDEM -----
        abrirFormulario({
            titulo: 'Nova ordem de serviço',
            textoBotao: 'Abrir ordem',
            campos: [
                { nome: 'ID_VEICULO', rotulo: 'Veículo', tipo: 'select', obrigatorio: true,
                  opcoes: veiculos.map(v => ({ valor: v.ID_VEICULO, texto: `${v.MARCA} ${v.MODELO} - ${v.PLACA} (${v.CLIENTE})` })) },
                { nome: 'ID_SERVICO', rotulo: 'Serviço', tipo: 'select', obrigatorio: true,
                  opcoes: servicos.map(s => ({ valor: s.ID_SERVICO, texto: `${s.DESCRICAO} - ${formatarMoeda(s.PRECO)}` })) },
                { nome: 'ID_FUNCIONARIO', rotulo: 'Funcionário responsável', tipo: 'select', obrigatorio: true,
                  opcoes: opcoesFuncionario, padrao: logado?.ID_FUNCIONARIO },
                { nome: 'DATA_PREVISTA', rotulo: 'Data prevista', tipo: 'date', obrigatorio: true, padrao: hojeISO() },
                { nome: 'FORMA_PAGAMENTO', rotulo: 'Forma de pagamento', tipo: 'select', obrigatorio: true,
                  opcoes: pagamentos, padrao: 'PIX' }
            ],
            aoSalvar: async (dados) => {
                const r = await api.post('/ordens', dados);
                aviso('Ordem #' + r.ID_ORDEM + ' criada!');
                if (depoisDeSalvar) depoisDeSalvar();
            }
        });
        return;
    }

    // ----- EDITAR ORDEM -----
    // Se o funcionário da ordem estiver inativo, ele não vem na lista; colocamos ele mesmo assim
    if (!funcionarios.some(f => f.ID_FUNCIONARIO === ordem.ID_FUNCIONARIO)) {
        opcoesFuncionario.push({ valor: ordem.ID_FUNCIONARIO, texto: ordem.FUNCIONARIO + ' (inativo)' });
    }

    abrirFormulario({
        titulo: `Ordem #${ordem.ID_ORDEM} - ${ordem.CLIENTE}`,
        valores: ordem,
        campos: [
            { nome: 'STATUS_SERVICO', rotulo: 'Status', tipo: 'select', obrigatorio: true,
              opcoes: [
                  { valor: 'ABERTO', texto: 'Pendente (aberto)' },
                  { valor: 'EM ANDAMENTO', texto: 'Em andamento' },
                  { valor: 'FINALIZADO', texto: 'Concluído (finalizado)' }
              ] },
            { nome: 'ID_FUNCIONARIO', rotulo: 'Funcionário responsável', tipo: 'select', obrigatorio: true,
              opcoes: opcoesFuncionario },
            { nome: 'DATA_PREVISTA', rotulo: 'Data prevista', tipo: 'date', obrigatorio: true },
            { nome: 'FORMA_PAGAMENTO', rotulo: 'Forma de pagamento', tipo: 'select', obrigatorio: true,
              opcoes: pagamentos }
        ],
        aoSalvar: async (dados) => {
            await api.put('/ordens/' + ordem.ID_ORDEM, dados);
            aviso('Ordem #' + ordem.ID_ORDEM + ' atualizada!');
            if (depoisDeSalvar) depoisDeSalvar();
        }
    });
}