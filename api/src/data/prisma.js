require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");

if (!process.env.DATABASE_URL) {
    throw new Error("Configure DATABASE_URL no arquivo .env da pasta api.");
}

const endereco = new URL(process.env.DATABASE_URL);

const adaptador = new PrismaMariaDb({
    host: endereco.hostname,
    port: Number(endereco.port || 3306),
    user: decodeURIComponent(endereco.username),
    password: decodeURIComponent(endereco.password),
    database: decodeURIComponent(endereco.pathname.slice(1)),
    connectionLimit: 5
});

const prisma = new PrismaClient({ adapter: adaptador });

module.exports = prisma;
