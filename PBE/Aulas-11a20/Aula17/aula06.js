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

// Trecho de atualização (update) ↓
function atualizarStatus (id, novoStatus) { // Essa função serve para alterar o status de uma máquina que já está cadastrada no sistema
    const maquinas = carregarDados();

    const maquina = maquinas.find((m) => m.id === id); // Compara O ID que queremos alterar com os que já existem para que possa alterar

    if (!maquina) { // Verifica se a máquina foi encontrada
        console.warn(`[AVISO] Maquina com ID ${id}, nao foi encontrada.`);
        return false; // Não realizou a operação, pois não encoontrou o ID
    }

    // Se encontrar o ID ↓
    const statusAnterior = maquina.status;
    maquina.status = novoStatus; // Faz a alteração em memória

    salvarMaquinas(maquinas); // Grava no disco
    console.log(`[SUCESSO] Maquina com ID ${id} alterada: '${statusAnterior}' -> '${novoStatus}'`); // Mostra a alteração feita
    return true; // Realizou a operação, pois emcontrou o ID
}

// Teste
console.log('--- Teste exercicio 6: Atualizar Status ---');
atualizarStatus(2, "operacional"); // Atualiza a máquina com ID 2
atualizarStatus(999, "operacional"); // Testa um ID que não existe