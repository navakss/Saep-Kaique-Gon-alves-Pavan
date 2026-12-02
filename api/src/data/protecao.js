const crypto = require("crypto");

function pegarChaveCPF() {
    const chave = process.env.CHAVE_CPF;

    if (!chave || !/^[0-9a-fA-F]{64}$/.test(chave)) {
        throw new Error("A chave de criptografia do CPF precisa ter 64 caracteres hexadecimais.");
    }

    return Buffer.from(chave, "hex");
}

function criptografarCPF(cpf) {
    const iv = crypto.randomBytes(12);
    const cifra = crypto.createCipheriv("aes-256-gcm", pegarChaveCPF(), iv);
    const resultado = Buffer.concat([
        cifra.update(cpf, "utf8"),
        cifra.final()
    ]);

    const autenticacao = cifra.getAuthTag();

    return `${iv.toString("hex")}.${autenticacao.toString("hex")}.${resultado.toString("hex")}`;
}

function descriptografarCPF(valor) {
    const partes = valor.split(".");

    if (partes.length !== 3) {
        throw new Error("CPF armazenado em formato inválido.");
    }

    const iv = Buffer.from(partes[0], "hex");
    const autenticacao = Buffer.from(partes[1], "hex");
    const conteudo = Buffer.from(partes[2], "hex");
    const decifra = crypto.createDecipheriv("aes-256-gcm", pegarChaveCPF(), iv);

    decifra.setAuthTag(autenticacao);

    const resultado = Buffer.concat([
        decifra.update(conteudo),
        decifra.final()
    ]);

    return resultado.toString("utf8");
}

module.exports = {
    criptografarCPF,
    descriptografarCPF
};
