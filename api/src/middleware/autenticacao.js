const jwt = require("jsonwebtoken");

function verificarToken(req, res, next) {
    const cabecalho = req.headers.authorization || "";
    const partes = cabecalho.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer" || !partes[1]) {
        return res.status(401).json({ erro: "Faça login para continuar." });
    }

    if (!process.env.CHAVE_TOKEN) {
        console.error("CHAVE_TOKEN não está configurada no arquivo .env.");
        return res.status(500).json({ erro: "A autenticação não está configurada no servidor." });
    }

    try {
        req.usuario = jwt.verify(partes[1], process.env.CHAVE_TOKEN);
        return next();
    } catch (erro) {
        return res.status(401).json({ erro: "Sua sessão expirou ou o token é inválido. Entre novamente." });
    }
}

module.exports = verificarToken;
