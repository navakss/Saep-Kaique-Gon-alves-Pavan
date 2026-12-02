// Funcionamento das páginas do sistema

async function carregarResumo() {
    try {
        const [tutores, pets, agendamentos] = await Promise.all([
            requisicao("/tutor/listar"),
            requisicao("/pet/listar"),
            requisicao("/agendamento/listar")
        ]);

        document.getElementById("total-tutores").textContent = tutores.length;
        document.getElementById("total-pets").textContent = pets.length;
        document.getElementById("total-agendamentos").textContent = agendamentos.length;
    } catch (erro) {
        console.error(erro);
    }
}

let listaTutores = [];

async function carregarTutores(busca = "") {
    const tabela = document.getElementById("tabela-tutores");
    const mensagem = document.getElementById("mensagem-tutores");
    try {
        const termo = encodeURIComponent(busca);
        listaTutores = await requisicao(`/tutor/listar?busca=${termo}`);
        mensagem.textContent = "";

        if (listaTutores.length === 0) {
            tabela.innerHTML = '<tr><td colspan="6">Nenhum tutor encontrado.</td></tr>';
            return;
        }

        tabela.innerHTML = listaTutores.map(tutor => `
            <tr>
                <td>${escapar(tutor.nome)}</td>
                <td>${escapar(tutor.cpf)}</td>
                <td>${escapar(tutor.telefone)}</td>
                <td>${escapar(tutor.email)}</td>
                <td>${escapar(tutor.endereco || "Não informado")}</td>
                <td><button class="botao-tabela" data-editar-tutor="${tutor.id}">Editar</button></td>
            </tr>
        `).join("");
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

function iniciarTutores() {
    carregarTutores();

    document.getElementById("botao-novo-tutor").addEventListener("click", () => {
        document.getElementById("form-tutor").reset();
        document.getElementById("id-tutor").value = "";
        document.getElementById("titulo-modal-tutor").textContent = "Novo tutor";
        document.getElementById("mensagem-form-tutor").textContent = "";
        abrirModal("modal-tutor");
    });

    document.getElementById("form-busca-tutor").addEventListener("submit", evento => {
        evento.preventDefault();
        carregarTutores(document.getElementById("busca-tutor").value.trim());
    });

    document.getElementById("limpar-busca").addEventListener("click", () => {
        document.getElementById("busca-tutor").value = "";
        carregarTutores();
    });

    document.getElementById("tabela-tutores").addEventListener("click", evento => {
        const botao = evento.target.closest("[data-editar-tutor]");
        if (!botao) return;
        const tutor = listaTutores.find(item => item.id === Number(botao.dataset.editarTutor));
        if (!tutor) return;

        document.getElementById("id-tutor").value = tutor.id;
        document.getElementById("nome-tutor").value = tutor.nome;
        document.getElementById("cpf-tutor").value = tutor.cpf;
        document.getElementById("telefone-tutor").value = tutor.telefone;
        document.getElementById("email-tutor").value = tutor.email;
        document.getElementById("endereco-tutor").value = tutor.endereco || "";
        document.getElementById("titulo-modal-tutor").textContent = "Editar tutor";
        document.getElementById("mensagem-form-tutor").textContent = "";
        abrirModal("modal-tutor");
    });

    document.getElementById("form-tutor").addEventListener("submit", async evento => {
        evento.preventDefault();
        const id = document.getElementById("id-tutor").value;
        const dados = {
            nome: document.getElementById("nome-tutor").value.trim(),
            cpf: document.getElementById("cpf-tutor").value.replace(/\D/g, ""),
            telefone: document.getElementById("telefone-tutor").value.trim(),
            email: document.getElementById("email-tutor").value.trim(),
            endereco: document.getElementById("endereco-tutor").value.trim()
        };

        try {
            await requisicao(id ? `/tutor/atualizar/${id}` : "/tutor/cadastrar", {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(dados)
            });
            fecharModal("modal-tutor");
            carregarTutores(document.getElementById("busca-tutor").value.trim());
        } catch (erro) {
            document.getElementById("mensagem-form-tutor").textContent = erro.message;
        }
    });
}

async function carregarListaTutores() {
    const tutores = await requisicao("/tutor/listar");
    const selecao = document.getElementById("tutor-pet");
    selecao.innerHTML = '<option value="">Selecione um tutor</option>' + tutores.map(tutor =>
        `<option value="${tutor.id}">${escapar(tutor.nome)}</option>`
    ).join("");
}

async function carregarPets() {
    const tabela = document.getElementById("tabela-pets");
    const mensagem = document.getElementById("mensagem-pets");
    try {
        const pets = await requisicao("/pet/listar");
        mensagem.textContent = "";
        if (pets.length === 0) {
            tabela.innerHTML = '<tr><td colspan="5">Nenhum pet cadastrado.</td></tr>';
            return;
        }
        tabela.innerHTML = pets.map(pet => `
            <tr><td>${escapar(pet.nome)}</td><td>${escapar(pet.especie)}</td><td>${escapar(pet.raca)}</td>
            <td>${pet.idade === null ? "Não informada" : pet.idade + " anos"}</td><td>${escapar(pet.tutor.nome)}</td></tr>
        `).join("");
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

function iniciarPets() {
    carregarPets();
    carregarListaTutores().catch(erro => document.getElementById("mensagem-pets").textContent = erro.message);

    document.getElementById("botao-novo-pet").addEventListener("click", () => {
        document.getElementById("form-pet").reset();
        document.getElementById("mensagem-form-pet").textContent = "";
        abrirModal("modal-pet");
    });

    document.getElementById("form-pet").addEventListener("submit", async evento => {
        evento.preventDefault();
        const dados = {
            nome: document.getElementById("nome-pet").value.trim(),
            especie: document.getElementById("especie-pet").value,
            raca: document.getElementById("raca-pet").value.trim(),
            idade: document.getElementById("idade-pet").value,
            tutorId: Number(document.getElementById("tutor-pet").value)
        };

        try {
            await requisicao("/pet/cadastrar", { method: "POST", body: JSON.stringify(dados) });
            fecharModal("modal-pet");
            carregarPets();
        } catch (erro) {
            document.getElementById("mensagem-form-pet").textContent = erro.message;
        }
    });
}

function mostrarData(data) {
    return new Date(data).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function dataParaCampo(data) {
    const valor = new Date(data);
    return `${valor.getUTCFullYear()}-${String(valor.getUTCMonth() + 1).padStart(2, "0")}-${String(valor.getUTCDate()).padStart(2, "0")}`;
}

async function carregarAgendamentos() {
    const tabela = document.getElementById("tabela-agendamentos");
    const mensagem = document.getElementById("mensagem-agendamentos");
    try {
        const agendamentos = await requisicao("/agendamento/listar");
        mensagem.textContent = "";
        if (agendamentos.length === 0) {
            tabela.innerHTML = '<tr><td colspan="7">Nenhum agendamento cadastrado.</td></tr>';
            return;
        }
        tabela.innerHTML = agendamentos.map(item => `
            <tr>
                <td>${mostrarData(item.data)}</td><td>${escapar(item.horario)}</td>
                <td class="dados-relacionados"><strong>${escapar(item.pet.nome)}</strong><br>${escapar(item.pet.especie)} - ${escapar(item.pet.raca)}<br>Idade: ${item.pet.idade === null ? "Não informada" : item.pet.idade + " anos"}</td>
                <td class="dados-relacionados"><strong>${escapar(item.pet.tutor.nome)}</strong><br>CPF: ${escapar(item.pet.tutor.cpf)}<br>Telefone: ${escapar(item.pet.tutor.telefone)}<br>${escapar(item.pet.tutor.email)}<br>${escapar(item.pet.tutor.endereco || "Endereço não informado")}</td><td>${escapar(item.motivo)}</td>
                <td>${escapar(item.status)}</td>
                <td><button class="botao-tabela" data-alterar-agendamento="${item.id}" data-data="${dataParaCampo(item.data)}" data-horario="${escapar(item.horario)}">Alterar data</button></td>
            </tr>
        `).join("");
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

async function carregarListaPets() {
    const pets = await requisicao("/pet/listar");
    const selecao = document.getElementById("pet-agendamento");
    selecao.innerHTML = '<option value="">Selecione um pet</option>' + pets.map(pet =>
        `<option value="${pet.id}">${escapar(pet.nome)} - ${escapar(pet.tutor.nome)}</option>`
    ).join("");
}

function iniciarAgendamentos() {
    carregarAgendamentos();
    carregarListaPets().catch(erro => document.getElementById("mensagem-agendamentos").textContent = erro.message);

    document.getElementById("botao-novo-agendamento").addEventListener("click", () => {
        document.getElementById("form-agendamento").reset();
        document.getElementById("mensagem-form-agendamento").textContent = "";
        abrirModal("modal-agendamento");
    });

    document.getElementById("form-agendamento").addEventListener("submit", async evento => {
        evento.preventDefault();
        const dados = {
            petId: Number(document.getElementById("pet-agendamento").value),
            data: document.getElementById("data-agendamento").value,
            horario: document.getElementById("horario-agendamento").value,
            motivo: document.getElementById("motivo-agendamento").value.trim()
        };

        try {
            await requisicao("/agendamento/cadastrar", { method: "POST", body: JSON.stringify(dados) });
            fecharModal("modal-agendamento");
            carregarAgendamentos();
        } catch (erro) {
            document.getElementById("mensagem-form-agendamento").textContent = erro.message;
        }
    });

    document.getElementById("tabela-agendamentos").addEventListener("click", evento => {
        const botao = evento.target.closest("[data-alterar-agendamento]");
        if (!botao) return;
        document.getElementById("id-agendamento").value = botao.dataset.alterarAgendamento;
        document.getElementById("nova-data").value = botao.dataset.data;
        document.getElementById("novo-horario").value = botao.dataset.horario;
        document.getElementById("mensagem-form-data").textContent = "";
        abrirModal("modal-data");
    });

    document.getElementById("form-data").addEventListener("submit", async evento => {
        evento.preventDefault();
        const id = document.getElementById("id-agendamento").value;
        const dados = {
            data: document.getElementById("nova-data").value,
            horario: document.getElementById("novo-horario").value
        };

        try {
            await requisicao(`/agendamento/atualizar/${id}`, { method: "PUT", body: JSON.stringify(dados) });
            fecharModal("modal-data");
            carregarAgendamentos();
        } catch (erro) {
            document.getElementById("mensagem-form-data").textContent = erro.message;
        }
    });
}

document.addEventListener("click", evento => {
    const botao = evento.target.closest("[data-fechar]");
    if (botao) fecharModal(botao.dataset.fechar);
});

document.addEventListener("DOMContentLoaded", async () => {
    const pagina = document.body.dataset.pagina;

    if (pagina === "login") {
        iniciarLogin();
        return;
    }

    if (!localStorage.getItem("token")) {
        redirecionarLogin();
        return;
    }

    document.getElementById("botao-sair")?.addEventListener("click", sair);

    try {
        await carregarUsuario();
    } catch (erro) {
        console.error(erro);
        return;
    }

    if (pagina === "principal") carregarResumo();
    if (pagina === "tutores") iniciarTutores();
    if (pagina === "pets") iniciarPets();
    if (pagina === "agendamentos") iniciarAgendamentos();
});
