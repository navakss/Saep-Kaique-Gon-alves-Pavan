const express = require("express");
const router = express.Router();
const verificarToken = require("../middleware/autenticacao");
const { cadastrar, listar, buscar, atualizar } = require("../controllers/agendamento.controller");

router.use(verificarToken);
router.post("/cadastrar", cadastrar);
router.get("/listar", listar);
router.get("/buscar/:id", buscar);
router.put("/atualizar/:id", atualizar);

module.exports = router;
