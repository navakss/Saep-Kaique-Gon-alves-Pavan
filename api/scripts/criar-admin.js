require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("../src/data/prisma");

async function criarAdministrador() {
    const nome = process.env.ADMIN_NOME || "Administrador";
    const email = (process.env.ADMIN_EMAIL || "admin@clinica.com").trim().toLowerCase();
    const senha = process.env.ADMIN_SENHA || "123456";

    if (senha.length < 6) {
        throw new Error("A senha do administrador precisa ter pelo menos 6 caracteres.");
    }

    const hash = await bcrypt.hash(senha, 10);

    await prisma.usuario.upsert({
        where: { email },
        update: { nome, senha: hash, ativo: true },
        create: { nome, email, senha: hash, ativo: true }
    });

    console.log("Administrador criado/atualizado com sucesso.");
    console.log(`E-mail: ${email}`);
    console.log("Senha: valor configurado em ADMIN_SENHA (ou 123456, se não foi configurada).");
}

criarAdministrador()
    .catch(erro => {
        console.error("Não foi possível criar o administrador:", erro.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
