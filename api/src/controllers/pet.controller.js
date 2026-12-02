const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    try {
        const { nome, especie, raca, idade, tutorId } = req.body;

        if (!nome || !especie || !raca || !tutorId) {
            return res.status(400).json({ erro: "Informe nome, espécie, raça e tutor." });
        }

        const tutor = await prisma.tutor.findUnique({
            where: { id: Number(tutorId) }
        });

        if (!tutor) return res.status(404).json({ erro: "Tutor não encontrado." });

        const item = await prisma.pet.create({
            data: {
                nome: nome.trim(),
                especie: especie.trim(),
                raca: raca.trim(),
                idade: idade === "" || idade === null || idade === undefined ? null : Number(idade),
                tutorId: Number(tutorId)
            },
            include: { tutor: { select: { id: true, nome: true } } }
        });

        return res.status(201).json(item);
    } catch (erro) {
        return res.status(400).json({ erro: "Não foi possível cadastrar o pet." });
    }
};

const listar = async (req, res) => {
    try {
        const lista = await prisma.pet.findMany({
            include: { tutor: { select: { id: true, nome: true } } },
            orderBy: { nome: "asc" }
        });

        return res.status(200).json(lista);
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível listar os pets." });
    }
};

const buscar = async (req, res) => {
    try {
        const item = await prisma.pet.findUnique({
            where: { id: Number(req.params.id) },
            include: { tutor: { select: { id: true, nome: true } } }
        });

        if (!item) return res.status(404).json({ erro: "Pet não encontrado." });
        return res.status(200).json(item);
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível buscar o pet." });
    }
};

const atualizar = async (req, res) => {
    try {
        const { nome, especie, raca, idade, tutorId } = req.body;
        const dados = {};

        if (nome !== undefined) dados.nome = nome.trim();
        if (especie !== undefined) dados.especie = especie.trim();
        if (raca !== undefined) dados.raca = raca.trim();
        if (idade !== undefined) dados.idade = idade === "" || idade === null ? null : Number(idade);
        if (tutorId !== undefined) dados.tutorId = Number(tutorId);

        const item = await prisma.pet.update({
            where: { id: Number(req.params.id) },
            data: dados,
            include: { tutor: { select: { id: true, nome: true } } }
        });

        return res.status(200).json(item);
    } catch (erro) {
        return res.status(400).json({ erro: "Não foi possível atualizar o pet." });
    }
};

module.exports = { cadastrar, listar, buscar, atualizar };
