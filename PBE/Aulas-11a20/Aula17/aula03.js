const { carregarDados } = require("./aula01");

function gerarRelatorioStatus(maquinas) {
    console.log('\n--- RELATORIO DO SUPERVISOR ---');

    console.log(`Total de maquinas cadastradas: ${maquinas.length}`);
    
    // Aplicação de Filtro por status
    const emManutencao = maquinas.filter((m) => m.status === "em manutencao");
    console.log(`\nMaquinas em manutencao: ${emManutencao.length}`);
    emManutencao.forEach((m) => console.log(` - ID ${m.id}: ${m.nome}`));

    // Por setor
    const setorUsinagem = maquinas.filter((m) => m.setor === "Usinagem");
    console.log(`\nMaquinas no setor de Usinagem: ${setorUsinagem.length}`);
    setorUsinagem.forEach((m) => console.log(` - ID ${m.id}: ${m.nome}`));
}

// Teste
const lista = carregarDados();
gerarRelatorioStatus(lista);