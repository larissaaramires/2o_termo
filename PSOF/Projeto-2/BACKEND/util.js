

// Envolve uma rota "async" para que qualquer erro vá direto
// para o tratador de erros do server.js (sem precisar de try/catch em toda rota)
function rota(funcao) {
    return (req, res, next) => {
        Promise.resolve(funcao(req, res, next)).catch(next);
    };
}

// Confere se os campos obrigatórios vieram preenchidos.
// Retorna a lista dos que estão faltando (vazia se estiver tudo certo).
function faltando(corpo, campos) {
    return campos.filter(campo => {
        const valor = corpo[campo];
        return valor === undefined || valor === null || String(valor).trim() === '';
    });
}

// Responde 400 se faltar algum campo. Retorna true se respondeu.
function validar(req, res, campos) {
    const vazios = faltando(req.body, campos);
    if (vazios.length > 0) {
        res.status(400).json({ erro: 'Preencha os campos: ' + vazios.join(', ') });
        return true;
    }
    return false;
}

// Deixa só os números (ex.: "123.456.789-01" -> "12345678901")
function soNumeros(texto) {
    return String(texto || '').replace(/\D/g, '');
}

module.exports = { rota, validar, soNumeros };