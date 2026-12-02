// Comunicação com a API

const API = "http://localhost:3000";

function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[caractere]);
}

function redirecionarLogin() {
    const dentroSistema = window.location.pathname.includes("/sistema/");
    window.location.href = dentroSistema ? "../index.html" : "index.html";
}

async function requisicao(caminho, opcoes = {}) {
    const cabecalhos = { "Content-Type": "application/json", ...(opcoes.headers || {}) };
    const token = localStorage.getItem("token");

    if (token) cabecalhos.Authorization = `Bearer ${token}`;

    const resposta = await fetch(`${API}${caminho}`, {
        ...opcoes,
        headers: cabecalhos
    });

    const dados = await resposta.json().catch(() => ({}));

    if (resposta.status === 401 && document.body.dataset.pagina !== "login") {
        localStorage.removeItem("token");
        redirecionarLogin();
        throw new Error(dados.erro || "Sessão expirada.");
    }

    if (!resposta.ok) throw new Error(dados.erro || "Não foi possível concluir a operação.");
    return dados;
}
