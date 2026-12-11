const busca = require('./aula01') // Importa as informações ou funções de outro arquivo Java

function buscarPorId(maquinas, id) { // Essa função serve para buscar um id dentro de array
    const encontrada = maquinas.find((m) => m.id === id); // Ele compara o ID da máquina com o ID que digitamos para que ela possa ser encontrada
    return encontrada ?? null; // Ele retorna a máquina ou se não encontrar o ID retorna NULO
}

const lista = busca.carregarDados(); // Armazena em uma variável

// Testes ↓
const busca1 = buscarPorId(lista, 2);
console.log("Busca ID 2:", busca1 ? busca1.nome : "Maquina nao encontrada."); // Este exmplo é para dar certo, antes do ? (ou) é o resultado caso de certo, mostrando o nome da máquina e depois dele é caso de errado, mostrando uma mensagem de "Maquina nao encontrada."

const busca2 = buscarPorId(lista, 99);
console.log("Busca ID 99:", busca2 ? busca2.nome : "Maquina nao encontrada."); // Esse exemplo é para dar errado e mostrar 'maquina não encontrada', (mesma estrutura do exemplo anterior)