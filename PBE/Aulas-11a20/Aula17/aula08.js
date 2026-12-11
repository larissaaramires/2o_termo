const fs = require('node:fs');
const path = require('node:path');

const lista = path.join(__dirname, 'maquinas.json');

// Trecho base para carregamento do array json ↓
function carregarDados() {
    if (!fs.existsSync(lista)) return []; // Verifica se o arquivo existe
    const texto = fs.readFileSync(lista, 'utf-8');

    if (!texto.trim()) return[]; // Verifica se está vazio
    return JSON.parse(texto); // Transforma o JSON em dados
}

function salvarMaquinas(maquinas) {
    fs.writeFileSync(lista, JSON.stringify(maquinas, null, 2), 'utf-8');  // Salva os dados no arquivo
}

// Script para exclusão de registros
function removerMaquina(id) { // Essa função serve para remover máquinas do arquivo JSON
    const maquinas = carregarDados();  // Carrega as máquinas
    const indice = maquinas.findIndex((m) => m.id === id); // Compara O ID que queremos alterar com os que já existem para que possa remover

    if (indice === -1) { // Se a lista estiver vazia ou inexistente
        console.warn(`[AVISO] Nenhuma maquina encontrada com ID ${id}. Nada a ser removido.`); // Exibe um aviso
        return false; // Retorna como falso, ou seja, não realizou a remoção
    }
    
    // Remove 1 item a partir do índice encontrado
    const [maquinaRemovida] = maquinas.splice(indice, 1); // Remove a máquina encontrada

    salvarMaquinas(maquinas); // Salva a lista atualizada
    console.log(`[SUCESSO] Maquina '${maquinaRemovida.nome}' (ID:${maquinaRemovida.id}) foi excluida.`); // Exibe uma mensagem de sucesso
    return true; // Confirma a exclusão

}

// Testes
console.log('Teste - Remover Maquina');
removerMaquina(4); // Remove a máquina com ID 4
removerMaquina(999); // Tenta remover uma máquina com ID inexistente