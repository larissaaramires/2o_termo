const fs = require('node:fs');
const path = require('node:path');

const caminho_arquivo = path.join(__dirname, 'maquinas.json');

function salvarMaquinas(maquinas) { // Essa função recebe as informações das máquinas que precisam ser salvas
    const jsonTexto = JSON.stringify(maquinas, null, 2); // Transforma as informações das máquinas em forma de texto

    // Gravação das informações no disco
    fs.writeFileSync(caminho_arquivo, jsonTexto, 'utf-8'); // Aqui ele escolhe o arquivo, traduz e grava
    console.log('Base de dados atualizada no disco com sucesso!');

}

// Dados para iniciar a gravação
const dadosIniciais = [ // Aqui são as informações que gostariamos de gravar
    {id: 1, nome: "Torno CNC", setor: "Usinagem", status: "operacional"},
    {id: 2, nome: "Fresadora Ferramenteira", setor: "Usinagem", status: "manutencao"},
    {id: 3, nome: "Prensa 50T", setor: "Estamparia", status: "operacional"}
]

// Chamar a função
// salvarMaquinas(dadosIniciais);

module.exports = {
    salvarMaquinas
}