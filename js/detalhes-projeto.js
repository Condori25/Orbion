
document.addEventListener("DOMContentLoaded", async () => {
    const API_BASE_URL = "https://orbion-api.onrender.com";

    // ==========================================
    // ELEMENTOS DA PÁGINA
    // ==========================================

    const tituloElemento = document.getElementById("projeto-titulo");
    const periodoElemento = document.getElementById("projeto-periodo");
    const statusElemento = document.getElementById("projeto-status");

    const imagemContainer = document.getElementById("projeto-imagem-container");
    const imagemElemento = document.getElementById("projeto-imagem");

    const galeriaContainer = document.getElementById("projeto-galeria-container");
    const galeriaElemento = document.getElementById("projeto-galeria");

    const conteudo = document.getElementById("projeto-conteudo");

    const secaoInscricao = document.getElementById("projeto-inscricao");
    const descricaoInscricao = document.getElementById("inscricao-descricao");
    const botaoInscrever = document.getElementById("btn-inscrever-projeto");
    const mensagemInscricao = document.getElementById("inscricao-mensagem");

    const secaoSugestoes = document.getElementById("secao-sugestoes");

    const parametros = new URLSearchParams(window.location.search);
    const idProjeto = parametros.get("id");

    let projetoAtual = null;
    let tokenAtual = sessionStorage.getItem("orbion-token");
    let inscricaoAtual = null;
    let administrador = false;

    // ==========================================
    // VALIDAR ID DO PROJETO
    // ==========================================

    if (!idProjeto || !/^\d+$/.test(idProjeto)) {
        exibirErro(
            "Projeto não encontrado",
            "O endereço acessado não contém um identificador válido de projeto."
        );
        return;
    }

    // ==========================================
    // CARREGAR PROJETO
    // ==========================================

    try {
        const resposta = await fetch(`${API_BASE_URL}/api/projetos`);

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os projetos.");
        }

        const projetos = await resposta.json();

        projetoAtual = projetos.find(
            item => String(item.id_projeto) === idProjeto
        );

        if (!projetoAtual) {
            exibirErro(
                "Projeto não encontrado",
                "O projeto solicitado não está disponível."
            );
            return;
        }

        // Título
        tituloElemento.textContent = projetoAtual.titulo;
        document.title = `${projetoAtual.titulo} - Orbion`;

        // Período
        const inicio = projetoAtual.data_inicio
            ? formatarData(projetoAtual.data_inicio)
            : "";

        const fim = projetoAtual.data_fim
            ? formatarData(projetoAtual.data_fim)
            : "";

        if (inicio && fim) {
            periodoElemento.textContent = `${inicio} — ${fim}`;
        } else if (inicio) {
            periodoElemento.textContent = `Início: ${inicio}`;
        } else if (fim) {
            periodoElemento.textContent = `Término: ${fim}`;
        } else {
            periodoElemento.textContent = "";
        }

        // Status
        statusElemento.textContent = projetoAtual.status || "";

        // Localização
const localizacaoElemento = document.getElementById("projeto-localizacao");
const separadorLocalizacao = document.getElementById("separador-localizacao");

if (projetoAtual.localizacao) {
    localizacaoElemento.textContent = projetoAtual.localizacao;
    localizacaoElemento.hidden = false;
    separadorLocalizacao.hidden = false;
} else {
    localizacaoElemento.hidden = true;
    separadorLocalizacao.hidden = true;
}


        // ==========================================
        // IMAGEM PRINCIPAL
        // ==========================================

        if (projetoAtual.imagem_url) {
            imagemElemento.src = projetoAtual.imagem_url;
            imagemElemento.alt = `Imagem do projeto ${projetoAtual.titulo}`;
            imagemContainer.hidden = false;

            imagemElemento.addEventListener("error", () => {
                imagemContainer.hidden = true;
            }, { once: true });
        } else {
            imagemContainer.hidden = true;
        }

        // ==========================================
        // GALERIA DE IMAGENS
        // ==========================================

        await carregarGaleria();

        async function carregarGaleria() {
            try {
                const respostaGaleria = await fetch(
                    `${API_BASE_URL}/api/projetos/${idProjeto}/imagens`
                );

                if (!respostaGaleria.ok) {
                    throw new Error("Não foi possível carregar a galeria.");
                }

                const imagens = await respostaGaleria.json();

                galeriaElemento.replaceChildren();

                if (!imagens.length) {
                    galeriaContainer.hidden = true;
                    return;
                }

                imagens.forEach(imagem => {
                    const figura = document.createElement("figure");
                    const foto = document.createElement("img");

                    foto.src = imagem.imagem_url;
                    foto.alt = imagem.descricao ||
                        `Imagem do projeto ${projetoAtual.titulo}`;
                    foto.loading = "lazy";

                    figura.appendChild(foto);

                    if (imagem.descricao) {
                        const legenda = document.createElement("figcaption");
                        legenda.textContent = imagem.descricao;
                        figura.appendChild(legenda);
                    }

                    foto.addEventListener("error", () => {
                        figura.remove();

                        if (!galeriaElemento.children.length) {
                            galeriaContainer.hidden = true;
                        }
                    }, { once: true });

                    galeriaElemento.appendChild(figura);
                });

                galeriaContainer.hidden = false;

            } catch (erro) {
                console.error("Erro ao carregar galeria:", erro);
                galeriaContainer.hidden = true;
            }
        }

        // ==========================================
        // CONTEÚDO DO PROJETO
        // ==========================================

        conteudo.replaceChildren();

        adicionarSecao("Sobre o projeto", projetoAtual.descricao);
        adicionarSecao("Objetivos", projetoAtual.objetivos);
        adicionarSecao("Público-alvo", projetoAtual.publico_alvo);
        adicionarSecao("Metodologia", projetoAtual.metodologia);
        adicionarSecao("Resultados esperados", projetoAtual.resultados_esperados);

        function adicionarSecao(titulo, texto) {
            if (!texto || !texto.trim()) {
                return;
            }

            const secao = document.createElement("section");
            const subtitulo = document.createElement("h2");
            const paragrafo = document.createElement("p");

            subtitulo.textContent = titulo;
            paragrafo.textContent = texto;

            secao.append(subtitulo, paragrafo);
            conteudo.append(secao);
        }

        // ==========================================
        // VERIFICAR USUÁRIO E INSCRIÇÃO
        // ==========================================

        await verificarUsuario();

    } catch (erro) {
        console.error("Erro ao carregar detalhes do projeto:", erro);

        exibirErro(
            "Erro ao carregar projeto",
            "Não foi possível carregar as informações. Tente novamente mais tarde."
        );
    }

    // ==========================================
    // VERIFICAR USUÁRIO
    // ==========================================

    async function verificarUsuario() {
        tokenAtual = sessionStorage.getItem("orbion-token");

        // Visitante sem login
        if (!tokenAtual) {
            configurarVisitante();
            esconderSugestoes();
            return;
        }

        // Verificar administrador pelo JWT
        administrador = usuarioEhAdministrador(tokenAtual);

        // Administrador não participa como voluntário
        if (administrador) {
            esconderInscricao();
            esconderSugestoes();
            return;
        }

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/api/perfil/inscricoes`,
                {
                    headers: {
                        "Authorization": `Bearer ${tokenAtual}`
                    }
                }
            );

            if (resposta.status === 401) {
                sessionStorage.removeItem("orbion-token");
                sessionStorage.removeItem("orbion-id-voluntario");

                tokenAtual = null;

                configurarVisitante();
                esconderSugestoes();
                return;
            }

            if (!resposta.ok) {
                throw new Error("Não foi possível verificar suas inscrições.");
            }

            const inscricoes = await resposta.json();

            inscricaoAtual = inscricoes.find(
                item => String(item.id_projeto) === idProjeto
            ) || null;

            configurarInscricao();
            configurarSugestoes();

        } catch (erro) {
            console.error("Erro ao verificar inscrição:", erro);

            esconderInscricao();
            esconderSugestoes();
        }
    }

    // ==========================================
    // IDENTIFICAR ADMINISTRADOR
    // ==========================================

    function usuarioEhAdministrador(token) {
        try {
            const parteToken = token.split(".")[1];

            if (!parteToken) {
                return false;
            }

            const base64 = parteToken
                .replace(/-/g, "+")
                .replace(/_/g, "/");

            const payload = JSON.parse(atob(base64));

            return payload.is_admin === true;

        } catch (erro) {
            console.error("Não foi possível verificar o perfil:", erro);
            return false;
        }
    }

    // ==========================================
    // INSCRIÇÃO NO PROJETO
    // ==========================================

    function configurarVisitante() {
        if (!secaoInscricao) return;

        secaoInscricao.hidden = false;

        if (descricaoInscricao) {
            descricaoInscricao.textContent =
                "Faça parte desta iniciativa ambiental e contribua com a Orbion.";
        }

        if (botaoInscrever) {
            botaoInscrever.hidden = false;
            botaoInscrever.disabled = false;
            botaoInscrever.textContent = "Faça login para se voluntariar";

            botaoInscrever.onclick = () => {
                window.location.href = "login.html";
            };
        }

        if (mensagemInscricao) {
            mensagemInscricao.textContent = "";
        }
    }


function configurarInscricao() {
    if (!secaoInscricao) return;

    secaoInscricao.hidden = false;
    secaoInscricao.style.display = "";

    // Sem inscrição: mostrar botão
    if (!inscricaoAtual) {
        if (descricaoInscricao) {
            descricaoInscricao.textContent =
                "Faça parte desta iniciativa ambiental e contribua com a Orbion.";
        }

        if (botaoInscrever) {
            botaoInscrever.hidden = false;
            botaoInscrever.style.display = "";
            botaoInscrever.disabled = false;
            botaoInscrever.textContent = "Quero me voluntariar";
            botaoInscrever.onclick = realizarInscricao;
        }

        if (mensagemInscricao) {
            mensagemInscricao.textContent = "";
        }

        return;
    }

    // Existe inscrição: esconder botão obrigatoriamente
    if (botaoInscrever) {
        botaoInscrever.hidden = true;
        botaoInscrever.style.display = "none";
    }

    if (descricaoInscricao) {
        descricaoInscricao.textContent =
            "Você já está inscrito neste projeto.";
    }

    const status = String(
        inscricaoAtual.status_inscricao || ""
    ).trim().toLowerCase();

    if (mensagemInscricao) {
        switch (status) {
            case "pendente":
                mensagemInscricao.textContent = "Aprovação pendente.";
                break;

            case "aprovada":
                mensagemInscricao.textContent =
                    "Sua inscrição foi aprovada!";
                break;

            case "recusada":
                mensagemInscricao.textContent =
                    "Sua inscrição foi recusada.";
                break;

            case "cancelada":
                mensagemInscricao.textContent =
                    "Sua inscrição foi cancelada.";
                break;

            default:
                mensagemInscricao.textContent =
                    "Sua inscrição já está registrada.";
        }
    }
}


    // ==========================================
    // ENVIAR INSCRIÇÃO
    // ==========================================

    async function realizarInscricao() {
        if (!tokenAtual || !botaoInscrever) return;

        botaoInscrever.disabled = true;
        botaoInscrever.textContent = "Enviando inscrição...";

        if (mensagemInscricao) {
            mensagemInscricao.textContent = "";
        }

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/api/projetos/${idProjeto}/inscricao`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${tokenAtual}`
                    }
                }
            );

            const resultado = await resposta.json();

            if (resposta.status === 401) {
                sessionStorage.removeItem("orbion-token");
                sessionStorage.removeItem("orbion-id-voluntario");

                window.location.href = "login.html";
                return;
            }

            if (!resposta.ok) {
                throw new Error(
                    resultado.detail || "Não foi possível realizar sua inscrição."
                );
            }

            inscricaoAtual = {
                id_projeto: Number(idProjeto),
                status_inscricao: resultado.status || "Pendente"
            };

            configurarInscricao();

        } catch (erro) {
            console.error("Erro ao realizar inscrição:", erro);

            if (mensagemInscricao) {
                mensagemInscricao.textContent = erro.message;
            }

            botaoInscrever.disabled = false;
            botaoInscrever.textContent = "Quero me voluntariar";
        }
    }

    function esconderInscricao() {
        if (secaoInscricao) {
            secaoInscricao.hidden = true;
        }
    }

    // ==========================================
    // IDEIAS E SUGESTÕES
    // ==========================================

    function esconderSugestoes() {
        if (secaoSugestoes) {
            secaoSugestoes.hidden = true;
        }
    }



function configurarSugestoes() {
    const mensagemSugestoes = document.getElementById("mensagem-sugestoes");
    const formulario = document.getElementById("form-sugestao");
    const campoTitulo = document.getElementById("sugestao-titulo");
    const campoDescricao = document.getElementById("sugestao-descricao");

    if (!secaoSugestoes || !formulario || !mensagemSugestoes) return;

    secaoSugestoes.hidden = true;

    if (!inscricaoAtual) return;

    const status = String(inscricaoAtual.status_inscricao || "").toLowerCase();

    if (status === "pendente") {
        secaoSugestoes.hidden = false;
        formulario.hidden = true;
        formulario.style.display = "none";

        mensagemSugestoes.textContent =
            "Sua inscrição está pendente. O envio de sugestões será liberado após a aprovação.";
        return;
    }

    if (status !== "aprovada") return;

    secaoSugestoes.hidden = false;

    if (formulario.dataset.configurado === "true") return;
    formulario.dataset.configurado = "true";

    let modoEdicao = false;

    const botaoEnviar = formulario.querySelector('button[type="submit"]');

    if (!botaoEnviar) {
        console.error("Botão de envio da sugestão não encontrado.");
        return;
    }

    const botaoCancelar = document.createElement("button");
    botaoCancelar.type = "button";
    botaoCancelar.textContent = "Cancelar";
    botaoCancelar.hidden = true;

    botaoEnviar.insertAdjacentElement("afterend", botaoCancelar);

    function exibirSugestao() {
        mensagemSugestoes.replaceChildren();

        const titulo = document.createElement("h3");
        titulo.textContent = inscricaoAtual.titulo_sugestao || "Sua sugestão";

        const descricao = document.createElement("p");
        descricao.textContent = inscricaoAtual.descricao_sugestao || "";

        mensagemSugestoes.append(titulo, descricao);

        if (inscricaoAtual.sugestao_lida === true) {
            const aviso = document.createElement("p");
            aviso.textContent = "Sua sugestão já foi analisada e não pode mais ser editada.";
            mensagemSugestoes.appendChild(aviso);
            return;
        }

        const botaoEditar = document.createElement("button");
botaoEditar.type = "button";
botaoEditar.className = "btn-editar-sugestao";
botaoEditar.textContent = "Editar sugestão";

        botaoEditar.addEventListener("click", () => {
            modoEdicao = true;

            campoTitulo.value = inscricaoAtual.titulo_sugestao || "";
            campoDescricao.value = inscricaoAtual.descricao_sugestao || "";

            mensagemSugestoes.replaceChildren();

            formulario.hidden = false;
            formulario.style.display = "";

            botaoEnviar.textContent = "Salvar alterações";
            botaoCancelar.hidden = false;
        });

        mensagemSugestoes.appendChild(botaoEditar);
    }

    function exibirModal(texto) {
        const overlay = document.createElement("div");
        overlay.className = "modal-sugestao-overlay";

        const modal = document.createElement("div");
        modal.className = "modal-sugestao";

        const titulo = document.createElement("h2");
        titulo.textContent = "Sucesso!";

        const mensagem = document.createElement("p");
        mensagem.textContent = texto;

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn-modal-sugestao";
        botao.textContent = "Entendi";

        modal.append(titulo, mensagem, botao);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        botao.addEventListener("click", () => overlay.remove());
    }

    botaoCancelar.addEventListener("click", () => {
        modoEdicao = false;
        formulario.reset();
        formulario.hidden = true;
        formulario.style.display = "none";
        botaoCancelar.hidden = true;
        botaoEnviar.textContent = "Enviar sugestão";
        exibirSugestao();
    });

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const titulo = campoTitulo.value.trim();
        const descricao = campoDescricao.value.trim();

        if (!titulo || !descricao) {
            alert("Preencha o título e a descrição da sugestão.");
            return;
        }

        botaoEnviar.disabled = true;
        botaoEnviar.textContent = modoEdicao ? "Salvando..." : "Enviando...";

        try {
            const editando = modoEdicao;

            const resposta = await fetch(
                editando
                    ? `${API_BASE_URL}/api/perfil/sugestoes/${inscricaoAtual.id_sugestao}`
                    : `${API_BASE_URL}/api/perfil/sugestoes`,
                {
                    method: editando ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${tokenAtual}`
                    },
                    body: JSON.stringify(
                        editando
                            ? { titulo, descricao }
                            : {
                                id_projeto: Number(idProjeto),
                                titulo,
                                descricao
                            }
                    )
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.detail || "Não foi possível salvar a sugestão.");
            }

            if (editando) {
                inscricaoAtual.titulo_sugestao = resultado.titulo;
                inscricaoAtual.descricao_sugestao = resultado.descricao;
                inscricaoAtual.atualizada_em = resultado.atualizada_em;

                modoEdicao = false;
                formulario.reset();
                formulario.hidden = true;
                formulario.style.display = "none";
                botaoCancelar.hidden = true;
                botaoEnviar.textContent = "Enviar sugestão";

                exibirSugestao();
                exibirModal("Sua sugestão foi atualizada com sucesso!");
           } else {
    // Atualizar os dados da sugestão enviada
    inscricaoAtual.titulo_sugestao = titulo;
    inscricaoAtual.descricao_sugestao = descricao;
    inscricaoAtual.ja_enviou_sugestao = true;
    inscricaoAtual.sugestao_lida = false;

    // Buscar o ID e os dados atualizados no backend
    const respostaInscricoes = await fetch(
        `${API_BASE_URL}/api/perfil/inscricoes`,
        {
            headers: {
                "Authorization": `Bearer ${tokenAtual}`
            }
        }
    );

    if (respostaInscricoes.ok) {
        const inscricoesAtualizadas = await respostaInscricoes.json();

        const atualizada = inscricoesAtualizadas.find(
            item => String(item.id_projeto) === idProjeto
        );

        if (atualizada) {
            inscricaoAtual = atualizada;
        }
    }

    formulario.reset();
    formulario.hidden = true;
    formulario.style.display = "none";

    exibirSugestao();

    exibirModal("Sua sugestão foi enviada com sucesso!");
}

        } catch (erro) {
            console.error("Erro ao salvar sugestão:", erro);
            alert(erro.message);

        } finally {
            botaoEnviar.disabled = false;
            if (modoEdicao) {
                botaoEnviar.textContent = "Salvar alterações";
            } else {
                botaoEnviar.textContent = "Enviar sugestão";
            }
        }
    });

    if (inscricaoAtual.ja_enviou_sugestao === true) {
        formulario.hidden = true;
        formulario.style.display = "none";
        exibirSugestao();
    } else {
        formulario.hidden = false;
        formulario.style.display = "";
        mensagemSugestoes.replaceChildren();
    }
}



    

    // ==========================================
    // FUNÇÕES AUXILIARES
    // ==========================================

    function formatarData(data) {
        const [ano, mes, dia] = data.substring(0, 10).split("-");
        return `${dia}/${mes}/${ano}`;
    }

    function exibirErro(titulo, mensagem) {
        tituloElemento.textContent = titulo;
        periodoElemento.textContent = "";
        statusElemento.textContent = "";

        imagemContainer.hidden = true;
        galeriaContainer.hidden = true;

        conteudo.textContent = mensagem;

        esconderInscricao();
        esconderSugestoes();
    }
});
