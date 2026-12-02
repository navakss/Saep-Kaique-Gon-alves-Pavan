const prisma = require("../data/prisma");
const { criptografarCPF, descriptografarCPF } = require("../data/protecao");

function prepararTutor(tutor) {
    return {
        id: tutor.id,
        nome: tutor.nome,
        cpf: descriptografarCPF(tutor.cpfCriptografado),
        telefone: tutor.telefone,
        email: tutor.email,
        endereco: tutor.endereco
    };
}

const cadastrar = async (req, res) => {
    try {
        const { nome, cpf, telefone, email, endereco } = req.body;
        const cpfLimpo = String(cpf || "").replace(/\D/g, "");

        if (!nome || cpfLimpo.length !== 11 || !telefone || !email) {
            return res.status(400).json({ erro: "Preencha nome, CPF válido, telefone e e-mail." });
        }

        const item = await prisma.tutor.create({
            data: {
                nome: nome.trim(),
                cpfCriptografado: criptografarCPF(cpfLimpo),
                telefone: telefone.trim(),
                email: email.trim().toLowerCase(),
                endereco: endereco ? endereco.trim() : null
            }
        });

        return res.status(201).json(prepararTutor(item));
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível cadastrar o tutor." });
    }
};

const listar = async (req, res) => {
    try {
        const termo = String(req.query.busca || "").trim().toLowerCase();
        const lista = await prisma.tutor.findMany({
            orderBy: { nome: "asc" }
        });

        let resultado = lista.map(prepararTutor);

        if (termo) {
            const buscaCpf = termo.replace(/\D/g, "");
            resultado = resultado.filter(tutor =>
                tutor.nome.toLowerCase().includes(termo) ||
                (buscaCpf.length > 0 && tutor.cpf.includes(buscaCpf)) ||
                tutor.telefone.toLowerCase().includes(termo) ||
                tutor.email.toLowerCase().includes(termo) ||
                (tutor.endereco || "").toLowerCase().includes(termo)
            );
        }

        return res.status(200).json(resultado);
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível listar os tutores." });
    }
};

const buscar = async (req, res) => {
    try {
        const item = await prisma.tutor.findUnique({
            where: { id: Number(req.params.id) }
        });

        if (!item) return res.status(404).json({ erro: "Tutor não encontrado." });
        return res.status(200).json(prepararTutor(item));
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível buscar o tutor." });
    }
};

const atualizar = async (req, res) => {
    try {
        const { nome, cpf, telefone, email, endereco } = req.body;
        const dados = {};

        if (nome !== undefined) dados.nome = nome.trim();
        if (telefone !== undefined) dados.telefone = telefone.trim();
        if (email !== undefined) dados.email = email.trim().toLowerCase();
        if (endereco !== undefined) dados.endereco = endereco.trim() || null;

        if (cpf !== undefined) {
            const cpfLimpo = String(cpf).replace(/\D/g, "");
            if (cpfLimpo.length !== 11) {
                return res.status(400).json({ erro: "Informe um CPF com 11 números." });
            }
            dados.cpfCriptografado = criptografarCPF(cpfLimpo);
        }

        const item = await prisma.tutor.update({
            where: { id: Number(req.params.id) },
            data: dados
        });

        return res.status(200).json(prepararTutor(item));
    } catch (erro) {
        return res.status(400).json({ erro: "Não foi possível atualizar o tutor." });
    }
};

module.exports = { cadastrar, listar, buscar, atualizar };
