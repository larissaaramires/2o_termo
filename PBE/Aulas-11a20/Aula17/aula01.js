// Importando bibliotecas ↓
const fs = require('node:fs');
const path = require("node:path");

const caminho_arquivo = path.join(__dirname, 'maquinas.json'); // Esse comando serve para achar o arquivo JSON

function carregarDados() { // Essa função serve para ver se há alguma informação dento do arquivo, vendo se está vazio ou não; carregando seus dados
    try {
        if(!fs.existsSync(caminho_arquivo)){
            console.warn("aviso: 'maquinas.json' nao encontrado. Iniciando lista vazia.");
            return [];
        }
        const texto = fs.readFileSync(caminho_arquivo, 'utf-8'); // O UTF-8 codifica pra português

        if(!texto.trim()) { // Nessa parte vemos que o trim serve para cortar as partes vazias do código, ou seja, ele corta espações vazios facilitando o desenvolver do codigo
            return[];
        }
        return JSON.parse(texto); // Retorna o texto do arquivo
    } catch (erro) { // Captura possiveis erros, facilitando correções
        console.error("Erro critico ao carregar dados:", erro.message);
        return[];
    }
}

const dados = carregarDados();
console.log("Maquinas carregadas com sucesso:", dados.length); // Armazena o array dentro de uma variável para que ela possa ser chamada e contada em .length

module.exports = { // Exporta a função para ser utilizada em outro arquivo Java
    carregarDados
}