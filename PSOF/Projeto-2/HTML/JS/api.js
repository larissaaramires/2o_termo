// ============================================
// API.JS - LIGAÇÃO ENTRE O SITE E O BACKEND
// ============================================
// Todas as páginas usam este arquivo para conversar com o servidor
// (pasta BACKEND), que por sua vez conversa com o banco MySQL.

// Se o site foi aberto pelo próprio servidor (http://localhost:3000),
// usamos "/api". Se foi aberto pelo Live Server ou direto do arquivo,
// apontamos para http://localhost:3000/api.
const API_URL = (location.port === '3000') ? '/api' : 'http://localhost:3000/api';


// ---------- REQUISIÇÕES ----------

async function requisicao(metodo, caminho, dados) {
    const opcoes = {
        method: metodo,
        headers: { 'Content-Type': 'application/json' }
    };

    if (dados !== undefined) {
        opcoes.body = JSON.stringify(dados);
    }

    let resposta;
    try {
        resposta = await fetch(API_URL + caminho, opcoes);
    } catch (erro) {
        throw new Error('Não foi possível falar com o servidor. Ele está rodando? (npm start na pasta BACKEND)');
    }

    const corpo = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(corpo.erro || 'Erro ' + resposta.status);
    }

    return corpo;
}

const api = {
    get:    (caminho)        => requisicao('GET', caminho),
    post:   (caminho, dados) => requisicao('POST', caminho, dados),
    put:    (caminho, dados) => requisicao('PUT', caminho, dados),
    patch:  (caminho, dados) => requisicao('PATCH', caminho, dados),
    delete: (caminho)        => requisicao('DELETE', caminho)
};


// ---------- SESSÃO DO FUNCIONÁRIO ----------
// Depois do login, guardamos o funcionário no sessionStorage
// (some quando o navegador é fechado).

function salvarFuncionario(funcionario) {
    sessionStorage.setItem('funcionario', JSON.stringify(funcionario));
}

function pegarFuncionario() {
    try {
        return JSON.parse(sessionStorage.getItem('funcionario'));
    } catch (erro) {
        return null;
    }
}

// Coloque no começo das páginas internas: se não fez login, volta para o login
function exigirLogin() {
    const funcionario = pegarFuncionario();
    if (!funcionario) {
        location.href = 'login.html';
    }
    return funcionario;
}

function sair() {
    sessionStorage.removeItem('funcionario');
    location.href = 'login.html';
}


// ---------- FORMATAÇÃO ----------

// 250 -> "R$ 250,00"
function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// "2026-12-08" ou "2026-12-08 10:30:00" -> "08/12/2026"
function formatarData(texto) {
    if (!texto) return '-';
    const [ano, mes, dia] = String(texto).slice(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
}

// "2026-12-08 10:30:00" -> "10:30"
function formatarHora(texto) {
    if (!texto || String(texto).length < 16) return '--:--';
    return String(texto).slice(11, 16);
}

// Data de hoje no formato do <input type="date"> -> "2026-12-08"
function hojeISO() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
}

// Número com 2 dígitos nos cards: 4 -> "04"
function doisDigitos(numero) {
    return String(numero).padStart(2, '0');
}

// Traduz o status do banco para o texto e a cor que aparecem na tela
function infoStatus(status) {
    const mapa = {
        'ABERTO':       { texto: 'Pendente',     bootstrap: 'text-bg-danger',  classe: 'pendente' },
        'EM ANDAMENTO': { texto: 'Em andamento', bootstrap: 'text-bg-warning', classe: 'andamento' },
        'FINALIZADO':   { texto: 'Concluído',    bootstrap: 'text-bg-success', classe: 'entregue' }
    };
    return mapa[status] || { texto: status, bootstrap: 'text-bg-secondary', classe: '' };
}

// Evita que um texto do banco vire HTML na página (proteção contra XSS)
function escaparHTML(texto) {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Espera o usuário parar de digitar antes de pesquisar
function esperarDigitacao(funcao, tempo = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => funcao(...args), tempo);
    };
}