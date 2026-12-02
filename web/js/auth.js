// Sessão e acesso às páginas

function abrirModal(id) {
    document.getElementById(id)?.classList.add("aberto");
}

function fecharModal(id) {
    document.getElementById(id)?.classList.remove("aberto");
}

function sair() {
    localStorage.removeItem("token");
    redirecionarLogin();
}

async function carregarUsuario() {
    const usuario = await requisicao("/usuario/atual");
    const nome = document.getElementById("nome-usuario");
    const saudacao = document.getElementById("saudacao-usuario");
    if (nome) nome.textContent = usuario.nome;
    if (saudacao) saudacao.textContent = usuario.nome.split(" ")[0];
}
