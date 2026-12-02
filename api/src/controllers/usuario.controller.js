const prisma = require("../data/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Gera o token somente depois que as credenciais do usuário forem validadas.
function gerarToken(usuario) {
    const chave = process.env.CHAVE_TOKEN;

    if (!chave) {
        throw new Error("CHAVE_TOKEN não configurada no arquivo .env.");
    }

    return jwt.sign(
        {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        },
        chave,
        { expiresIn: "2h" }
    );
}

const login = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const senha = String(req.body.senha || "");

        if (!email || !senha) {
            return res.status(400).json({ erro: "Informe o e-mail e a senha." });
        }

        const usuario = await prisma.usuario.findUnique({
            where: { email }
        });

        if (!usuario || !usuario.ativo) {
            return res.status(401).json({ erro: "E-mail ou senha incorretos." });
        }

        let senhaConfere = await bcrypt.compare(senha, usuario.senha);

        // Migra automaticamente senhas em texto puro gravadas por versões antigas do SQL.
        // Após o primeiro acesso, a senha passa a ficar armazenada em hash bcrypt.
        if (!senhaConfere && usuario.senha === senha) {
            const novoHash = await bcrypt.hash(senha, 10);

            await prisma.usuario.update({
                where: { id: usuario.id },
                data: { senha: novoHash }
            });

            senhaConfere = true;
        }

        if (!senhaConfere) {
            return res.status(401).json({ erro: "E-mail ou senha incorretos." });
        }

        const token = gerarToken(usuario);

        return res.status(200).json({
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            },
            validade: 7200
        });
    } catch (erro) {
        console.error("Erro ao realizar login:", erro);
        return res.status(500).json({ erro: "Não foi possível realizar o login. Verifique a conexão com o banco de dados." });
    }
};

const atual = (req, res) => {
    return res.status(200).json({
        id: req.usuario.id,
        nome: req.usuario.nome,
        email: req.usuario.email
    });
};

module.exports = { login, atual, gerarToken };
