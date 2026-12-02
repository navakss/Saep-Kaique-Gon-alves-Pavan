const express = require("express");
const router = express.Router();
const { login, atual } = require("../controllers/usuario.controller");
const verificarToken = require("../middleware/autenticacao");

router.post("/login", login);
router.get("/atual", verificarToken, atual);

module.exports = router;
