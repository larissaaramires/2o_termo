const fs = require('node:fs');
const path = require('node:path');
const { salvarMaquinas } = require('./aula04');

const lista = path.join(__dirname, 'maquinas.json');

function carregarDados() { // Essa função busca e carrega as informações que estão salvas em um arquivo
    if (!fs.existsSync(lista)) { // Verifica se o arquivo existe
        return [];
    }
    const texto = fs.readFileSync(lista, 'utf-8');
    if (!texto.trim()) {
        return [];
    }
    return JSON.parse(texto);

}

function adicionarMaquinasComValidacao(novaMaquina) {
    const maquinas = carregarDados ();

    // Verificar se existe o mesmo ID
    const idJaExiste = maquinas.some((m) => m.id === novaMaquina.id); // Verifica se o ID que estamos tentado cadastrar já exite, se sim, ele da erro

    if (idJaExiste) {
        console.error(`[Erro] Operacao cancelada: Ja existe uma maquina com o ID ${novaMaquina.id}`)
        return false;
    }

    maquinas.push(novaMaquina); // Puxa as informações de novaMaquina
    salvarMaquinas(maquinas); // Salva as informações
    console.log(`[SUCESSO] Maquina '${novaMaquina.nome}' adicionada com sucesso!`);
    return true;
}

// Teste de gravação
adicionarMaquinasComValidacao({id: 1, nome: "Torno", setor: "Usinagem", status: "operacional"}); // Deve Falhar
adicionarMaquinasComValidacao({id: 4, nome: "Guilhotina Hidraulica", setor: "Corte", status: "operacional"}); // Deve Salvar