const { carregarDados } = require("./aula01");

function gerarRelatorioStatus(maquinas) { // Nessa função o sistema vai mostrar um relatório das máquinas, que foram filtradas pelo status mostrando as informações: nome e ID
    console.log('\n--- RELATORIO DO SUPERVISOR ---');

    console.log(`Total de maquinas cadastradas: ${maquinas.length}`);
    
    // Aplicação de Filtro por status
    const emManutencao = maquinas.filter((m) => m.status === "manutencao"); // FILTER: filtra as máquinas nas quais o status é igual a "manutenção"
    console.log(`\nMaquinas em manutencao: ${emManutencao.length}`); // Mostra quantas máquinas foram filtradas
    emManutencao.forEach((m) => console.log(` - ID ${m.id}: ${m.nome}`)); // FOR EACH: percorre uma lista de máquinas e mostra todas filtradas

    // Por setor
    const setorUsinagem = maquinas.filter((m) => m.setor === "Usinagem"); // O FILTER funciona do mesmo jeito mas filtrando por setor
    console.log(`\nMaquinas no setor de Usinagem: ${setorUsinagem.length}`);
    setorUsinagem.forEach((m) => console.log(` - ID ${m.id}: ${m.nome}`));
}

// Teste
const lista = carregarDados(); // Armazena os dados da busca
gerarRelatorioStatus(lista); // Mostra os dados