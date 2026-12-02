require("dotenv").config();

const express = require("express");
const cors = require("cors");
const prisma = require("./src/data/prisma");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "API da Clínica Veterinária funcionando.",
        status: "online"
    });
});

// Verifica também a conexão com o MySQL do XAMPP.
app.get("/status", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        return res.status(200).json({
            api: "online",
            banco: "conectado",
            database: "clinica_veterinaria"
        });
    } catch (erro) {
        console.error("Falha ao verificar o banco de dados:", erro);
        return res.status(503).json({
            api: "online",
            banco: "desconectado",
            orientacao: "Inicie o MySQL no XAMPP e confira a importação do arquivo saep_db.sql e a DATABASE_URL no arquivo api/.env."
        });
    }
});

app.use("/usuario", require("./src/routes/usuario.routes"));
app.use("/tutor", require("./src/routes/tutor.routes"));
app.use("/pet", require("./src/routes/pet.routes"));
app.use("/agendamento", require("./src/routes/agendamento.routes"));

app.use((req, res) => {
    return res.status(404).json({ erro: "Rota não encontrada." });
});

app.use((erro, req, res, next) => {
    console.error("Erro não tratado na API:", erro);

    if (res.headersSent) return next(erro);
    return res.status(500).json({ erro: "Ocorreu um erro interno na API." });
});

const porta = Number(process.env.PORT) || 3000;

app.listen(porta, () => {
    console.log(`API rodando em http://localhost:${porta}`);
    console.log(`Verificação do MySQL: http://localhost:${porta}/status`);
});
