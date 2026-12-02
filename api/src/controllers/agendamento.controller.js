const prisma = require("../data/prisma");
const { descriptografarCPF } = require("../data/protecao");

function converterData(data) {
    if (!data) return null;
    return new Date(`${data}T12:00:00.000Z`);
}

const dadosRelacionados = {
    pet: {
        include: { tutor: true }
    }
};

function prepararAgendamento(item) {
    return {
        ...item,
        pet: {
            id: item.pet.id,
            nome: item.pet.nome,
            especie: item.pet.especie,
            raca: item.pet.raca,
            idade: item.pet.idade,
            tutor: {
                id: item.pet.tutor.id,
                nome: item.pet.tutor.nome,
                cpf: descriptografarCPF(item.pet.tutor.cpfCriptografado),
                telefone: item.pet.tutor.telefone,
                email: item.pet.tutor.email,
                endereco: item.pet.tutor.endereco
            }
        }
    };
}

const cadastrar = async (req, res) => {
    try {
        const { data, horario, motivo, petId } = req.body;

        if (!data || !horario || !motivo || !petId) {
            return res.status(400).json({ erro: "Preencha data, horário, motivo e pet." });
        }

        const dataConvertida = converterData(data);
        if (!dataConvertida || Number.isNaN(dataConvertida.getTime())) {
            return res.status(400).json({ erro: "Informe uma data válida." });
        }

        const item = await prisma.agendamento.create({
            data: {
                data: dataConvertida,
                horario,
                motivo: motivo.trim(),
                petId: Number(petId)
            },
            include: dadosRelacionados
        });

        return res.status(201).json(prepararAgendamento(item));
    } catch (erro) {
        return res.status(400).json({ erro: "Não foi possível cadastrar o agendamento." });
    }
};

const listar = async (req, res) => {
    try {
        const lista = await prisma.agendamento.findMany({
            include: dadosRelacionados,
            orderBy: [
                { data: "asc" },
                { horario: "asc" }
            ]
        });

        return res.status(200).json(lista.map(prepararAgendamento));
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível listar os agendamentos." });
    }
};

const buscar = async (req, res) => {
    try {
        const item = await prisma.agendamento.findUnique({
            where: { id: Number(req.params.id) },
            include: dadosRelacionados
        });

        if (!item) return res.status(404).json({ erro: "Agendamento não encontrado." });
        return res.status(200).json(prepararAgendamento(item));
    } catch (erro) {
        return res.status(500).json({ erro: "Não foi possível buscar o agendamento." });
    }
};

const atualizar = async (req, res) => {
    try {
        const { data, horario } = req.body;
        const dados = {};

        if (data) {
            const dataConvertida = converterData(data);
            if (!dataConvertida || Number.isNaN(dataConvertida.getTime())) {
                return res.status(400).json({ erro: "Informe uma data válida." });
            }
            dados.data = dataConvertida;
        }

        if (horario) dados.horario = horario;

        if (Object.keys(dados).length === 0) {
            return res.status(400).json({ erro: "Informe uma nova data ou horário." });
        }

        const item = await prisma.agendamento.update({
            where: { id: Number(req.params.id) },
            data: dados,
            include: dadosRelacionados
        });

        return res.status(200).json(prepararAgendamento(item));
    } catch (erro) {
        return res.status(400).json({ erro: "Não foi possível atualizar o agendamento." });
    }
};

module.exports = { cadastrar, listar, buscar, atualizar };
