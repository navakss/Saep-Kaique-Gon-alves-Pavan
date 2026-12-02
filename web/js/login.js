// Entrada no sistema

async function iniciarLogin() {
    if (localStorage.getItem("token")) {
        window.location.href = "principal.html";
        return;
    }

    document.getElementById("form-login").addEventListener("submit", async evento => {
        evento.preventDefault();
        const mensagem = document.getElementById("mensagem-login");
        mensagem.textContent = "";

        try {
            const dados = await requisicao("/usuario/login", {
                method: "POST",
                body: JSON.stringify({
                    email: document.getElementById("email").value.trim(),
                    senha: document.getElementById("senha").value
                })
            });

            localStorage.setItem("token", dados.token);
            window.location.href = "principal.html";
        } catch (erro) {
            mensagem.textContent = erro.message;
        }
    });
}
