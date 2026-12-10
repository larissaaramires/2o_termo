const fs = require('node:fs');
const path = require('node:path');

const caminho_arquivo = path.join(__dirname, 'maquinas.json');

function salvarMaquinas(maquinas) {
    const jsonTexto = JSON.stringify(maquinas, null, 2);

    // Gravação das informações no disco
    fs.writeFileSync(caminho_arquivo, jsonTexto, 'utf-8');
    console.log('Base de dados atualizada no disco com sucesso!');

}