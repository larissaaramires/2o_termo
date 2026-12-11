const fs = require('node:fs');
const path = require('node:path');

const caminho_arquivo = path.join(__dirname, 'maquinas.json');

function salvarMaquinas(maquinas) {
    const jsonTexto = JSON.stringify(maquinas, null, 2);

    // Gravação das informações no disco
    fs.writeFileSync(caminho_arquivo, jsonTexto, 'utf-8');
    console.log('Base de dados atualizada no disco com sucesso!');

}

// Dados para iniciar a gravação
const dadosIniciais = [
    {id: 1, nome: "Torno CNC", setor: "Usinagem", status: "operacional"},
    {id: 2, nome: "Fresadora Ferramenteira", setor: "Usinagem", status: "manutencao"},
    {id: 3, nome: "Prensa 50T", setor: "Estamparia", status: "operacional"}
]

// Chamar a função
// salvarMaquinas(dadosIniciais);

module.exports = {
    salvarMaquinas
}