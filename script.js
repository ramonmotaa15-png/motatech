
// ==========================================
// 1. ELEMENTOS DO HTML
// ==========================================

const input = document.querySelector("#novaTarefa");
const botao = document.querySelector("#adicionar");
const lista = document.querySelector("ul");

const filtroTodas = document.querySelector("#filtroTodas");
const filtroPendentes = document.querySelector("#filtroPendentes");
const filtroConcluidas = document.querySelector("#filtroConcluidas");

const total = document.querySelector("#total");
const concluidas = document.querySelector("#concluidas");
const pendentes = document.querySelector("#pendentes");

const botaoTema = document.querySelector("#tema");
const campoPesquisa = document.querySelector("#pesquisar");
const campoPrioridade = document.querySelector("#prioridade");
const campoData = document.querySelector("#dataVencimento");


// ==========================================
// 2. CARREGAR DADOS SALVOS
// ==========================================

function carregarDados(chave, valorPadrao) {
    try {
        const dados = localStorage.getItem(chave);

        return dados === null
            ? valorPadrao
            : JSON.parse(dados);

    } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
        return valorPadrao;
    }
}

const tarefasSalvas = carregarDados("tarefas", []);

let tarefas = Array.isArray(tarefasSalvas)
    ? tarefasSalvas
    : [];

let filtroAtual = "todas";

let modoClaro = carregarDados("modoClaro", false);

// Preservar e organizar tarefas antigas
tarefas = tarefas
    .filter(tarefa =>
        tarefa &&
        typeof tarefa.texto === "string" &&
        tarefa.texto.trim() !== ""
    )
    .map(tarefa => ({
        ...tarefa,
        concluida: Boolean(tarefa.concluida),

        prioridade: ["baixa", "media", "alta"].includes(tarefa.prioridade)
            ? tarefa.prioridade
            : "media",

        dataVencimento:
            typeof tarefa.dataVencimento === "string"
                ? tarefa.dataVencimento
                : ""
    }));


// ==========================================
// 3. SALVAR DADOS
// ==========================================

function salvarTarefas() {
    try {
        localStorage.setItem("tarefas", JSON.stringify(tarefas));
    } catch (erro) {
        console.error("Erro ao salvar tarefas:", erro);
        alert("Não foi possível salvar suas tarefas.");
    }
}


// ==========================================
// 4. ATUALIZAR CONTADORES
// ==========================================

function atualizarContadores() {

    const quantidadeConcluidas =
        tarefas.filter(tarefa => tarefa.concluida).length;

    const quantidadePendentes =
        tarefas.length - quantidadeConcluidas;

    total.textContent = tarefas.length;
    concluidas.textContent = quantidadeConcluidas;
    pendentes.textContent = quantidadePendentes;
}


// ==========================================
// 5. ATUALIZAR FILTROS
// ==========================================

function atualizarFiltros() {

    filtroTodas.classList.toggle(
        "ativo",
        filtroAtual === "todas"
    );

    filtroPendentes.classList.toggle(
        "ativo",
        filtroAtual === "pendentes"
    );

    filtroConcluidas.classList.toggle(
        "ativo",
        filtroAtual === "concluidas"
    );
}


// ==========================================
// 6. FORMATAR DATA
// ==========================================

function formatarData(data) {

    if (!data) return "";

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// ==========================================
// 7. VERIFICAR PRAZO VENCIDO
// ==========================================

function prazoVencido(data) {

    if (!data) return false;

    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);

    const vencimento = new Date(data + "T00:00:00");

    if (Number.isNaN(vencimento.getTime())) {
        return false;
    }

    return vencimento < hoje;
}


// ==========================================
// 8. MOSTRAR TAREFAS
// ==========================================


function atualizarLista() {

    lista.innerHTML = "";

    const pesquisa = campoPesquisa.value
        .toLowerCase()
        .trim();

    const tarefasFiltradas = tarefas.filter(tarefa => {

        const correspondePesquisa = tarefa.texto
            .toLowerCase()
            .includes(pesquisa);

        const correspondeFiltro =
            filtroAtual === "todas" ||
            (filtroAtual === "pendentes" && !tarefa.concluida) ||
            (filtroAtual === "concluidas" && tarefa.concluida);

        return correspondePesquisa && correspondeFiltro;
    });

    tarefasFiltradas.forEach(tarefa => {

        const index = tarefas.indexOf(tarefa);

        const item = document.createElement("li");

        item.classList.add("tarefa-item");

        // Texto da tarefa

        const texto = document.createElement("span");

        texto.textContent = tarefa.texto;

        texto.classList.add("tarefa-texto");

        if (tarefa.concluida) {
            texto.classList.add("concluida");
        }

        texto.addEventListener("click", function() {

            tarefas[index].concluida =
                !tarefas[index].concluida;

            salvarTarefas();

            atualizarLista();
        });

        // Prioridade

        const prioridade = document.createElement("span");

        prioridade.classList.add(
            "prioridade",
            tarefa.prioridade
        );

        const nomesPrioridade = {
            alta: "Alta",
            media: "Média",
            baixa: "Baixa"
        };

        prioridade.textContent =
            nomesPrioridade[tarefa.prioridade];

        // Alterar prioridade

        const alterarPrioridade =
            document.createElement("select");

        alterarPrioridade.classList.add("alterar-prioridade");

        const opcoes = [
            { valor: "baixa", nome: "Baixa" },
            { valor: "media", nome: "Média" },
            { valor: "alta", nome: "Alta" }
        ];

        opcoes.forEach(opcao => {

            const option = document.createElement("option");

            option.value = opcao.valor;
            option.textContent = opcao.nome;

            if (opcao.valor === tarefa.prioridade) {
                option.selected = true;
            }

            alterarPrioridade.appendChild(option);
        });

        alterarPrioridade.addEventListener("change", function() {

            tarefas[index].prioridade =
                alterarPrioridade.value;

            salvarTarefas();

            atualizarLista();
        });

        // Data de vencimento

        const prazo = document.createElement("small");

        prazo.classList.add("prazo");

        if (tarefa.dataVencimento) {

            prazo.textContent =
                "Prazo: " + formatarData(tarefa.dataVencimento);

            if (
                prazoVencido(tarefa.dataVencimento) &&
                !tarefa.concluida
            ) {

                prazo.classList.add("atrasada");

                prazo.textContent += " - Atrasada";
            }

            if (tarefa.concluida) {
                prazo.classList.add("prazo-concluido");
            }

        } else {

            prazo.textContent = "Sem prazo definido";
        }

        // Editar tarefa

        const editar = document.createElement("button");

        editar.textContent = "Editar";

        editar.classList.add("editar");

        editar.addEventListener("click", function() {

            const campoEdicao = document.createElement("input");

            campoEdicao.type = "text";
            campoEdicao.value = tarefa.texto;
            campoEdicao.classList.add("editar-input");

            const salvar = document.createElement("button");

            salvar.textContent = "Salvar";
            salvar.type = "button";
            salvar.classList.add("salvar-edicao");

            const cancelar = document.createElement("button");

            cancelar.textContent = "Cancelar";
            cancelar.type = "button";
            cancelar.classList.add("cancelar-edicao");

            // Salvar edição

            function salvarEdicao() {

                const novoTexto = campoEdicao.value.trim();

                if (novoTexto === "") {

                    alert("Digite uma tarefa antes de salvar.");

                    campoEdicao.focus();

                    return;
                }

                tarefas[index].texto = novoTexto;

                salvarTarefas();

                atualizarLista();
            }

            salvar.addEventListener("click", salvarEdicao);

            // Cancelar edição

            cancelar.addEventListener("click", function() {

                atualizarLista();
            });

            // Teclas de atalho

            campoEdicao.addEventListener("keydown", function(event) {

                if (event.key === "Enter") {
                    salvarEdicao();
                }

                if (event.key === "Escape") {
                    atualizarLista();
                }
            });

            // Mostrar campo de edição

            item.innerHTML = "";

            item.appendChild(campoEdicao);
            item.appendChild(salvar);
            item.appendChild(cancelar);

            campoEdicao.focus();
        });

        // Excluir tarefa

        const excluir = document.createElement("button");

        excluir.textContent = "Excluir";

        excluir.addEventListener("click", function() {

            tarefas.splice(index, 1);

            salvarTarefas();

            atualizarLista();
        });

        // Adicionar elementos à tarefa

        item.appendChild(texto);
        item.appendChild(prioridade);
        item.appendChild(alterarPrioridade);
        item.appendChild(prazo);
        item.appendChild(editar);
        item.appendChild(excluir);

        lista.appendChild(item);

    });

    atualizarContadores();

    atualizarFiltros();
}

        



// ==========================================
// 9. FILTROS
// ==========================================

filtroTodas.addEventListener("click", function() {

    filtroAtual = "todas";

    atualizarLista();
});

filtroPendentes.addEventListener("click", function() {

    filtroAtual = "pendentes";

    atualizarLista();
});

filtroConcluidas.addEventListener("click", function() {

    filtroAtual = "concluidas";

    atualizarLista();
});


// ==========================================
// 10. PESQUISA
// ==========================================

campoPesquisa.addEventListener(
    "input",
    atualizarLista
);


// ==========================================
// 11. ADICIONAR TAREFAS
// ==========================================

function adicionarTarefa() {

    const texto = input.value.trim();

    if (texto === "") return;

    tarefas.push({

        texto: texto,

        concluida: false,

        prioridade: campoPrioridade.value,

        dataVencimento: campoData.value

    });

    salvarTarefas();

    input.value = "";

    campoData.value = "";

    campoPesquisa.value = "";

    filtroAtual = "todas";

    atualizarLista();
}

botao.addEventListener(
    "click",
    adicionarTarefa
);

input.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        adicionarTarefa();
    }
});


// ==========================================
// 12. MODO CLARO E ESCURO
// ==========================================

function atualizarTema() {

    document.body.classList.toggle(
        "modo-claro",
        modoClaro
    );

    botaoTema.textContent = modoClaro
        ? "🌙 Modo escuro"
        : "☀️ Modo claro";
}

botaoTema.addEventListener("click", function() {

    modoClaro = !modoClaro;

    localStorage.setItem(
        "modoClaro",
        JSON.stringify(modoClaro)
    );

    atualizarTema();
});


// ==========================================
// 13. INICIAR APLICATIVO
// ==========================================

salvarTarefas();

atualizarTema();

atualizarLista();
