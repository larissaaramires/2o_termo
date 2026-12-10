// ============================================
// LOGIN.JS - TELA DE LOGIN
// Usuário: e-mail do funcionário | Senha: CPF dele
// ============================================

const formLogin = document.getElementById('formLogin');
const mensagemLogin = document.getElementById('mensagemLogin');
const botaoLogin = document.getElementById('botaoLogin');

// Se já estiver logado, vai direto para a área do funcionário
if (pegarFuncionario()) {
    location.href = 'corpo.html';
}

formLogin.addEventListener('submit', async (evento) => {
    evento.preventDefault(); // não deixa a página recarregar

    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('senha').value.trim();

    if (!email || !senha) {
        mostrarMensagem('Preencha o e-mail e a senha.');
        return;
    }

    botaoLogin.disabled = true;
    mostrarMensagem('Entrando...', 'info');

    try {
        const funcionario = await api.post('/login', { EMAIL: email, SENHA: senha });
        salvarFuncionario(funcionario);
        location.href = 'corpo.html';
    } catch (erro) {
        mostrarMensagem(erro.message);
        botaoLogin.disabled = false;
    }
});

function mostrarMensagem(texto, tipo = 'erro') {
    mensagemLogin.textContent = texto;
    mensagemLogin.className = 'mensagem-login ' + tipo;
}