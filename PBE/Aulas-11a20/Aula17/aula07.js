const fs = require('node:fs');
const path = require('node:path');

const lista = path.join(__dirname, 'maquinas.json');

// Trecho base para carregamento do array json ↓
function carregarDados() {
    if (!fs.existsSync(lista)) return [];
    const texto = fs.readFileSync(lista, 'utf-8');

    if (!texto.trim()) return[];
    return JSON.parse(texto); 
}

function salvarMaquinas(maquinas) {
    fs.writeFileSync(lista, JSON.stringify(maquinas, null, 2), 'utf-8');
}

// Ativar a trava de segurança do ID
function atualizarMaquina(id, dadosAtualizados) { // Essa função serve para atualizar informações no array
    const maquinas = carregarDados();
    const indice = maquinas.findIndex((m) => m.id === id); // Compara O ID que queremos alterar com os que já existem para que possa alterar

    if (indice === -1) { // Se a lista estiver vazia ou inexistente
        console.warn(`[AVISO] Maquina com ID ${id}, nao foi encontrada.`); // Mostra um aviso
        return false; // Retorna como falso, ou seja, não realizou a atualização
    }

    // Trava:
    if ('id' in dadosAtualizados && dadosAtualizados.id !== id) { // Aqui o código impede que o id seja alterado
        console.warn('[SEGURANCA] Tentativa de alterar o ID bloqueada. O ID original foi mantido.'); // Mostra uma mensagem
        delete dadosAtualizados.id; // Aqui o sistema exclui o comando que ele não pode concluir
    }

    // Mesclar dados atualizados com antigos
    maquinas[indice] = {
        ...maquinas[indice],
        ...dadosAtualizados  // ... é o if, pra não ter que ficar escrevendo
    };

    salvarMaquinas(maquinas); // Salvando
    console.log(`[SUCESSO] Maquina com ID ${id}, atualizada com sucesso!`), maquinas[indice];
    return true; // Retorna como verdadeiro, realizando a atualização
}

// Testando
console.log('--- Teste de atualizacao seguro ---')
atualizarMaquina(3, {
    setor: "Estamparia",
    status: "manutencao",
    id: 888
});