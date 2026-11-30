
document.addEventListener('DOMContentLoaded', function () {

  /* ===== 0. CONFIGURAÇÃO DA API ===== */
  
  const API_BASE_URL = "https://orbion-api.onrender.com";
    /* ===== VALIDAÇÃO VISUAL DO E-MAIL ===== */
    const campoEmailCadastro = document.getElementById('register-email');

    if (campoEmailCadastro) {
      const formularioEmail = campoEmailCadastro.closest('form');
  
      formularioEmail.noValidate = true;
  
      const mensagemEmail = document.createElement('small');
      mensagemEmail.className = 'email-erro';
      mensagemEmail.textContent = 'E-mail inválido.';
      mensagemEmail.hidden = true;
  
      campoEmailCadastro.insertAdjacentElement('afterend', mensagemEmail);
  
      function validarEmailCadastro() {
        const email = campoEmailCadastro.value.trim();
  
        const valido =
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  
        campoEmailCadastro.classList.toggle('email-invalido', !valido);
        campoEmailCadastro.setAttribute('aria-invalid', String(!valido));
        mensagemEmail.hidden = valido;
  
        return valido;
      }
  
      campoEmailCadastro.addEventListener('blur', validarEmailCadastro);
  
      campoEmailCadastro.addEventListener('input', () => {
        if (campoEmailCadastro.value.trim() === '') {
          campoEmailCadastro.classList.remove('email-invalido');
          campoEmailCadastro.setAttribute('aria-invalid', 'false');
          mensagemEmail.hidden = true;
        } else {
          validarEmailCadastro();
        }
      });
  
      formularioEmail.addEventListener('submit', (event) => {
        if (!validarEmailCadastro()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          campoEmailCadastro.focus();
        }
      }, true);
    }


  /* ===== 1. TELA DE CARREGAMENTO ===== */
  


  /* ===== 2. MENU LATERAL ===== */
  
  /* ===== 2. MENU LATERAL E NAVEGAÇÃO DINÂMICA ===== */
  const menuButton = document.getElementById('menu-button');
  const closeButton = document.getElementById('close-button');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  // Não exibir menu lateral na página Meu Perfil
  

  function openMenu() {
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('open');
  }

  function closeMenu() {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
  }

  if (menuButton) menuButton.addEventListener('click', openMenu);
  if (closeButton) closeButton.addEventListener('click', closeMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);

  // Verificar se existe uma sessão de usuário
  const token = sessionStorage.getItem('orbion-token');

const usuarioLogado = Boolean(token);

let usuarioAdmin = false;

if (token) {
    try {
        const payload = JSON.parse(
            atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
        );

        usuarioAdmin = payload.is_admin === true;

    } catch (erro) {
        usuarioAdmin = false;
    }
}

  // Localizar o menu independentemente do formato do HTML
  const menuLinks = sidebar
    ? sidebar.querySelector('nav')
    : null;

  const listaLinks = sidebar
    ? sidebar.querySelector('.sidebar-links')
    : null;

  const menuDestino = listaLinks || menuLinks;

  if (menuDestino) {
    const links = [
      { texto: 'Início', url: 'index.html' },
      { texto: 'Projetos', url: 'projetos.html' },
      { texto: 'Sobre', url: 'sobre.html' },
      { texto: 'Contato', url: 'contato.html' }
    ];

    if (usuarioLogado) {
      links.push({
          texto: 'Meu Perfil',
          url: 'perfil.html'
      });
  
      if (usuarioAdmin) {
          links.push({
              texto: 'Painel Administrativo',
              url: 'admin-projetos.html'
          });
      }
  } else {
      links.push(
        { texto: 'Entrar', url: 'login.html' },
        { texto: 'Seja Voluntário', url: 'cadastro.html' }
      );
    }

    menuDestino.replaceChildren();

    links.forEach(function (item) {
      const link = document.createElement('a');
      link.href = item.url;
      link.textContent = item.texto;

      if (listaLinks) {
        const li = document.createElement('li');
        li.appendChild(link);
        menuDestino.appendChild(li);
      } else {
        menuDestino.appendChild(link);
      }
    });

    // Opção de sair para quem está conectado
    if (usuarioLogado) {
      const sair = document.createElement('a');
      sair.className = 'logout-button';
      sair.href = '#';
      sair.textContent = 'Sair da conta';

      sair.addEventListener('click', function (event) {
        event.preventDefault();

        sessionStorage.removeItem('orbion-token');
        sessionStorage.removeItem('orbion-id-voluntario');

        window.location.href = 'login.html';
      });

      if (listaLinks) {
        const li = document.createElement('li');
        li.appendChild(sair);
        menuDestino.appendChild(li);
      } else {
        menuDestino.appendChild(sair);
      }
    }
  }


  /* ===== 3. DARK MODE ===== */
  const themeButton = document.getElementById('theme-button');

  if (localStorage.getItem('orbion-theme') === 'dark') {
    document.body.classList.add('dark');
  }

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      document.body.classList.toggle('dark');

      localStorage.setItem(
        'orbion-theme',
        document.body.classList.contains('dark') ? 'dark' : 'light'
      );
    });
  }


 
/* ===== 4. BUSCA GERAL DA ORBION ===== */

const searchButton = document.getElementById('search-button');
const searchModal = document.getElementById('search-modal');
const searchClose = document.getElementById('search-close');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

const paginasBusca = [
  { titulo: 'Início', url: 'index.html' },
  { titulo: 'Sobre a Orbion', url: 'sobre.html' },
  { titulo: 'Projetos', url: 'projetos.html' },
  { titulo: 'Contato', url: 'contato.html' },
  { titulo: 'Cadastro de voluntário', url: 'cadastro.html' },
  { titulo: 'Login', url: 'login.html' },
  ...(usuarioLogado
    ? [{ titulo: 'Meu Perfil', url: 'perfil.html' }]
    : []),
  ...(usuarioAdmin
    ? [{ titulo: 'Painel Administrativo', url: 'admin-projetos.html' }]
    : [])
];

let indiceBusca = [];
let carregamentoBusca = null;
let pesquisaAtual = 0;

function normalizarBusca(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

async function carregarIndiceBusca() {
  if (carregamentoBusca) return carregamentoBusca;

  carregamentoBusca = (async () => {
    const resultados = [];

    // Indexar o conteúdo das páginas
    const paginas = await Promise.all(
      paginasBusca.map(async pagina => {
        try {
          const resposta = await fetch(
            new URL(pagina.url, window.location.href)
          );

          if (!resposta.ok) return null;

          const html = await resposta.text();
          const documento = new DOMParser().parseFromString(
            html,
            'text/html'
          );

          documento.querySelectorAll(
            'script, style, noscript, svg'
          ).forEach(elemento => elemento.remove());

          return {
            titulo: pagina.titulo,
            descricao: 'Conteúdo da página',
            url: pagina.url,
            texto: normalizarBusca(
              documento.body?.textContent || ''
            )
          };

        } catch (erro) {
          console.warn('Não foi possível indexar:', pagina.url);
          return null;
        }
      })
    );

    resultados.push(...paginas.filter(Boolean));

    // Indexar projetos cadastrados na API
    try {
      const resposta = await fetch(`${API_BASE_URL}/api/projetos`);

      if (!resposta.ok) {
        throw new Error('Erro ao carregar projetos.');
      }

      const dados = await resposta.json();

      const projetos = Array.isArray(dados)
        ? dados
        : dados.projetos || [];

      projetos.forEach(projeto => {
        const id = projeto.id_projeto ?? projeto.id;

        if (!id) return;

        const titulo = projeto.titulo || 'Projeto sem título';

        const descricao = [
          projeto.descricao,
          projeto.objetivos,
          projeto.publico_alvo,
          projeto.metodologia,
          projeto.resultados_esperados,
          projeto.localidade,
          projeto.localizacao,
          projeto.cidade,
          projeto.estado,
          projeto.endereco,
          projeto.municipio
        ].filter(Boolean).join(' ');

        resultados.push({
          titulo,
          descricao: descricao || 'Projeto da Orbion',
          url: `detalhes-projeto.html?id=${encodeURIComponent(id)}`,
          texto: normalizarBusca(`${titulo} ${descricao}`)
        });
      });

    } catch (erro) {
      console.error('Erro ao buscar projetos:', erro);
    }

    indiceBusca = resultados;
    return indiceBusca;
  })();

  try {
    return await carregamentoBusca;
  } catch (erro) {
    carregamentoBusca = null;
    throw erro;
  }
}

function openSearch() {
  if (!searchModal || !searchInput) return;

  searchModal.classList.add('open');

  setTimeout(() => searchInput.focus(), 100);
}

function closeSearch() {
  if (!searchModal) return;

  searchModal.classList.remove('open');

  if (searchInput) searchInput.value = '';

  if (searchResults) {
    searchResults.innerHTML =
      '<p class="search-hint">Digite para pesquisar no site</p>';
  }
}

async function mostrarResultados(termo) {
  if (!searchResults) return;

  const numeroPesquisa = ++pesquisaAtual;
  const busca = normalizarBusca(termo);

  if (!busca) {
    searchResults.innerHTML =
      '<p class="search-hint">Pesquise páginas, projetos e conteúdos da Orbion</p>';
    return;
  }

  searchResults.textContent = 'Pesquisando...';

  try {
    const indice = await carregarIndiceBusca();

    if (numeroPesquisa !== pesquisaAtual) return;

    const palavras = busca.split(/\s+/).filter(Boolean);

    const encontrados = indice.filter(item =>
      palavras.every(palavra =>
        normalizarBusca(item.titulo).includes(palavra) ||
        item.texto.includes(palavra)
      )
    );

    searchResults.replaceChildren();

    if (encontrados.length === 0) {
      searchResults.textContent =
        `Nenhum resultado encontrado para "${termo}".`;
      return;
    }

    encontrados.slice(0, 15).forEach(item => {
      const link = document.createElement('a');
      link.href = item.url;
      link.className = 'search-result-item';

      const titulo = document.createElement('strong');
      titulo.textContent = item.titulo;

      const descricao = document.createElement('span');
      descricao.textContent =
        item.descricao.length > 110
          ? item.descricao.slice(0, 110) + '...'
          : item.descricao;

      link.append(titulo, descricao);
      searchResults.appendChild(link);
    });

  } catch (erro) {
    console.error('Erro na busca:', erro);
    searchResults.textContent =
      'Não foi possível realizar a pesquisa. Tente novamente.';
  }
}

if (searchButton) {
  searchButton.addEventListener('click', openSearch);
}

if (searchClose) {
  searchClose.addEventListener('click', closeSearch);
}

if (searchInput) {
  searchInput.addEventListener('input', function () {
    mostrarResultados(this.value);
  });
}

if (searchModal) {
  searchModal.addEventListener('click', function (evento) {
    if (evento.target === searchModal) closeSearch();
  });
}

document.addEventListener('keydown', function (evento) {
  if (evento.key === 'Escape') {
    closeSearch();
    closeMenu();
  }

  if (
    (evento.ctrlKey || evento.metaKey) &&
    evento.key.toLowerCase() === 'k'
  ) {
    evento.preventDefault();
    openSearch();
  }
});



  /* ===== 5. ANIMAÇÃO AO ROLAR ===== */
  const elementosAnimados = document.querySelectorAll('.scroll-animate');

  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.15 });

    elementosAnimados.forEach(function (el) {
      observador.observe(el);
    });
  } else {
    elementosAnimados.forEach(function (el) {
      el.classList.add('visible');
    });
  }


 
/* ===== 6. FORMULÁRIO DE CONTATO ===== */
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  // Cria a área de mensagens
  let contactMessage = document.getElementById('contact-message');

  if (!contactMessage) {
    contactMessage = document.createElement('p');
    contactMessage.id = 'contact-message';
    contactMessage.setAttribute('role', 'status');
    contactMessage.setAttribute('aria-live', 'polite');
    contactMessage.style.marginTop = '15px';
    contactForm.prepend(contactMessage);
  }

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const botao = contactForm.querySelector('button[type="submit"]');

    if (!botao) return;

    botao.disabled = true;
    botao.textContent = 'Enviando...';

    contactMessage.textContent = '';
    contactMessage.style.color = '';

    const dados = {
      nome: contactForm.querySelector('[name="nome"]').value.trim(),
      email: contactForm.querySelector('[name="email"]').value.trim(),
      assunto: contactForm.querySelector('[name="assunto"]').value.trim(),
      mensagem: contactForm.querySelector('[name="mensagem"]').value.trim()
    };

    try {
      const resposta = await fetch(`${API_BASE_URL}/api/contato`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          typeof resultado.detail === 'string'
            ? resultado.detail
            : 'Erro ao enviar mensagem.'
        );
      }

      contactMessage.textContent =
        'Mensagem enviada com sucesso! Obrigado pelo contato.';

      contactMessage.style.color = '#699658';

      contactForm.reset();

    } catch (erro) {
      console.error('Erro:', erro);

      contactMessage.textContent =
        'Não foi possível enviar sua mensagem. Tente novamente.';

      contactMessage.style.color = '#d9534f';

    } finally {
      botao.disabled = false;
      botao.textContent = 'Enviar mensagem';
    }
  });
}



  /* ===== 7. CADASTRO DE VOLUNTÁRIO ===== */
  const cadastroForm = document.getElementById('register-form');

  if (cadastroForm) {
    const areasContainer = document.getElementById('register-areas');
    const competenciasContainer = document.getElementById('register-competencias');
    const cadastroMessage = document.getElementById('register-message');
    const nascimentoInput = document.getElementById('register-nascimento');
    const telefoneInput = document.getElementById('register-telefone');
    const privacidadeInput = document.getElementById('register-privacidade');

    // Mostrar e ocultar senhas
    cadastroForm.querySelectorAll('.password-toggle').forEach(botao => {
      botao.addEventListener('click', function () {
        const campo = document.getElementById(this.dataset.target);

        if (!campo) return;

        if (campo.type === 'password') {
          campo.type = 'text';
          this.setAttribute('aria-label', 'Ocultar senha');
        } else {
          campo.type = 'password';
          this.setAttribute('aria-label', 'Mostrar senha');
        }
      });
    });

    // Formatar telefone brasileiro
    if (telefoneInput) {
      telefoneInput.addEventListener('input', function () {
        const numeros = this.value.replace(/\D/g, '').slice(0, 11);
        const ddd = numeros.slice(0, 2);
        const numero = numeros.slice(2);

        if (numeros.length <= 2) {
          this.value = numeros;
        } else if (numero.length <= 4) {
          this.value = `(${ddd}) ${numero}`;
        } else if (numero.length <= 8) {
          this.value = `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;
        } else {
          this.value = `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
        }

        validarTelefone();
      });
    }

    // Validar telefone brasileiro
    function validarTelefone() {
      if (!telefoneInput) return true;

      const dddsValidos = new Set([
        '11', '12', '13', '14', '15', '16', '17', '18', '19',
        '21', '22', '24', '27', '28',
        '31', '32', '33', '34', '35', '37', '38',
        '41', '42', '43', '44', '45', '46', '47', '48', '49',
        '51', '53', '54', '55',
        '61', '62', '63', '64', '65', '66', '67', '68', '69',
        '71', '73', '74', '75', '77', '79',
        '81', '82', '83', '84', '85', '86', '87', '88', '89',
        '91', '92', '93', '94', '95', '96', '97', '98', '99'
      ]);

      const numeros = telefoneInput.value.replace(/\D/g, '');

      if (numeros.length === 0) {
        telefoneInput.setCustomValidity('');
        return true;
      }

      const ddd = numeros.slice(0, 2);
      let valido = dddsValidos.has(ddd);

      if (numeros.length === 11) {
        valido = valido && numeros[2] === '9';
      } else if (numeros.length === 10) {
        valido = valido && /^[2-5]/.test(numeros[2]);
      } else {
        valido = false;
      }

      telefoneInput.setCustomValidity(
        valido ? '' : 'Informe um telefone brasileiro válido com DDD.'
      );

      return valido;
    }

    // Idade mínima de 15 anos
    const hoje = new Date();

    const limiteNascimento = new Date(
      hoje.getFullYear() - 15,
      hoje.getMonth(),
      hoje.getDate()
    );

    if (nascimentoInput) {
      nascimentoInput.max = [
        limiteNascimento.getFullYear(),
        String(limiteNascimento.getMonth() + 1).padStart(2, '0'),
        String(limiteNascimento.getDate()).padStart(2, '0')
      ].join('-');
    }

    function validarNascimento() {
      if (!nascimentoInput || !nascimentoInput.value) return false;

      const dataNascimento = nascimentoInput.value;

      const hojeData = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, '0'),
        String(hoje.getDate()).padStart(2, '0')
      ].join('-');

      if (dataNascimento > hojeData) {
        nascimentoInput.setCustomValidity(
          'A data de nascimento não pode ser futura.'
        );
        return false;
      }

      if (dataNascimento > nascimentoInput.max) {
        nascimentoInput.setCustomValidity(
          'Você precisa ter pelo menos 15 anos para se cadastrar na Orbion.'
        );
        return false;
      }

      nascimentoInput.setCustomValidity('');
      return true;
    }

    if (nascimentoInput) {
      nascimentoInput.addEventListener('change', validarNascimento);
      nascimentoInput.addEventListener('input', validarNascimento);
    }

    // Carregar áreas de interesse
    async function carregarAreas() {
      try {
        const resposta = await fetch(`${API_BASE_URL}/api/areas-interesse`);

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar as áreas.');
        }

        const areas = await resposta.json();
        areasContainer.innerHTML = '';

        areas.forEach(area => {
          const item = document.createElement('label');
          item.className = 'register-option';

          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.name = 'areas_interesse';
          checkbox.value = area.id_area;

          const nome = document.createElement('span');
          nome.textContent = area.nome;

          item.append(checkbox, nome);
          areasContainer.appendChild(item);
        });

        if (areas.length === 0) {
          areasContainer.textContent = 'Nenhuma área cadastrada.';
        }

      } catch (erro) {
        areasContainer.textContent = 'Erro ao carregar as áreas de interesse.';
        console.error(erro);
      }
    }

    // Carregar competências
    async function carregarCompetencias() {
      try {
        const resposta = await fetch(`${API_BASE_URL}/api/competencias`);

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar as competências.');
        }

        const competencias = await resposta.json();
        competenciasContainer.innerHTML = '';

        competencias.forEach(competencia => {
          const grupo = document.createElement('div');
          grupo.className = 'form-group';

          const label = document.createElement('label');
          label.textContent = competencia.nome;

          const select = document.createElement('select');
          select.dataset.competenciaId = competencia.id_competencia;

          const opcaoInicial = document.createElement('option');
          opcaoInicial.value = '';
          opcaoInicial.textContent = 'Não selecionar';
          select.appendChild(opcaoInicial);

          [
            ['Basico', 'Básico'],
            ['Intermediario', 'Intermediário'],
            ['Avancado', 'Avançado']
          ].forEach(([valor, texto]) => {
            const opcao = document.createElement('option');
            opcao.value = valor;
            opcao.textContent = texto;
            select.appendChild(opcao);
          });

          grupo.append(label, select);
          competenciasContainer.appendChild(grupo);
        });

        if (competencias.length === 0) {
          competenciasContainer.textContent = 'Nenhuma competência cadastrada.';
        }

      } catch (erro) {
        competenciasContainer.textContent = 'Erro ao carregar as competências.';
        console.error(erro);
      }
    }

    carregarAreas();
    carregarCompetencias();

    // Enviar cadastro
    cadastroForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      cadastroMessage.textContent = '';
      cadastroMessage.style.color = '';

      if (privacidadeInput && !privacidadeInput.checked) {
        cadastroMessage.textContent =
          'Você precisa concordar com a Política de Privacidade para continuar.';
        cadastroMessage.style.color = '#d93025';
        privacidadeInput.focus();
        return;
      }

      if (!validarTelefone()) {
        telefoneInput.reportValidity();
        return;
      }

      if (!validarNascimento()) {
        nascimentoInput.reportValidity();
        return;
      }

      const senha = document.getElementById('register-senha').value;
      const confirmarSenha = document.getElementById('register-confirmar-senha').value;

      if (senha !== confirmarSenha) {
        cadastroMessage.textContent = 'As senhas não coincidem.';
        cadastroMessage.style.color = '#d93025';
        return;
      }

      if (senha.length < 8) {
        cadastroMessage.textContent = 'A senha deve ter pelo menos 8 caracteres.';
        cadastroMessage.style.color = '#d93025';
        return;
      }

      const areasSelecionadas = Array.from(
        cadastroForm.querySelectorAll('input[name="areas_interesse"]:checked')
      ).map(input => Number(input.value));

      const competenciasSelecionadas = Array.from(
        competenciasContainer.querySelectorAll('select')
      )
        .filter(select => select.value !== '')
        .map(select => ({
          id_competencia: Number(select.dataset.competenciaId),
          nivel: select.value
        }));

      const dadosCadastro = {
        nome: document.getElementById('register-nome').value.trim(),
        telefone: telefoneInput
          ? telefoneInput.value.replace(/\D/g, '')
          : null,
        email: document.getElementById('register-email').value.trim(),
        senha: senha,
        data_nascimento: nascimentoInput.value,
        areas_interesse: areasSelecionadas,
        competencias: competenciasSelecionadas
      };

      const botao = cadastroForm.querySelector('button[type="submit"]');
      botao.disabled = true;
      botao.textContent = 'Enviando...';
      cadastroMessage.textContent = 'Enviando seu cadastro...';

      try {
        const resposta = await fetch(`${API_BASE_URL}/api/cadastro`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(dadosCadastro)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            typeof resultado.detail === 'string'
              ? resultado.detail
              : 'Não foi possível realizar o cadastro.'
          );
        }

        cadastroMessage.textContent =
  'Cadastro realizado com sucesso! Redirecionando para o login...';
cadastroMessage.style.color = '#699658';

cadastroForm.reset();

window.location.href = 'login.html';

      } catch (erro) {
        cadastroMessage.textContent = erro.message;
        cadastroMessage.style.color = '#d93025';
        console.error('Erro no cadastro:', erro);

      } finally {
        botao.disabled = false;
        botao.textContent = 'Criar minha conta';
      }
    });
  }


  /* ===== 8. LOGIN DE VOLUNTÁRIO ===== */
  const loginForm = document.getElementById('login-form');

  if (loginForm) {
    const loginMessage = document.getElementById('login-message');

    loginForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      loginMessage.textContent = '';
      loginMessage.style.color = '';

      const email = document.getElementById('login-email').value.trim();
      const senha = document.getElementById('login-senha').value;

      const botao = loginForm.querySelector('button[type="submit"]');

      botao.disabled = true;
      botao.textContent = 'Entrando...';

      try {
        const resposta = await fetch(`${API_BASE_URL}/api/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, senha })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            typeof resultado.detail === 'string'
              ? resultado.detail
              : 'Não foi possível realizar o login.'
          );
        }

        sessionStorage.setItem('orbion-token', resultado.access_token);
        sessionStorage.setItem(
          'orbion-id-voluntario',
          resultado.id_voluntario
        );

        // Redirecionar todos os usuários para a página inicial
window.location.href = 'index.html';

      } catch (erro) {
        loginMessage.textContent = erro.message;
        loginMessage.style.color = '#d93025';
        console.error('Erro no login:', erro);

      } finally {
        botao.disabled = false;
        botao.textContent = 'Entrar';
      }
    });
  }


  
  /* ===== 9. PERFIL DO VOLUNTÁRIO ===== */
  const perfilLoading = document.getElementById('profile-loading');

  if (perfilLoading) {
    const token = sessionStorage.getItem('orbion-token');
    const perfilMessage = document.getElementById('profile-message');
    const perfilForm = document.getElementById('profile-form');
    const areasContainer = document.getElementById('perfil-areas');
    const competenciasContainer = document.getElementById('perfil-competencias');
    const inscricoesContainer = document.getElementById('perfil-inscricoes');


    // ==========================================
// IDEIAS E SUGESTÕES POR PROJETO
// ==========================================

const secaoSugestoes = document.getElementById('secao-sugestoes');

const listaFormulariosSugestoes = document.getElementById(
  'lista-formularios-sugestoes'
);

function renderizarFormulariosSugestoes(inscricoes) {
  if (!secaoSugestoes || !listaFormulariosSugestoes) return;

  listaFormulariosSugestoes.replaceChildren();

  // Mostrar somente projetos com inscrição aprovada
  const projetosAprovados = inscricoes.filter(inscricao =>
    (inscricao.status_inscricao || '').toLowerCase() === 'aprovada'
  );

  if (projetosAprovados.length === 0) {
    secaoSugestoes.hidden = true;
    return;
  }

  secaoSugestoes.hidden = false;

  projetosAprovados.forEach(inscricao => {
    const card = document.createElement('div');
    card.className = 'form-group';

    const tituloProjeto = document.createElement('h3');
    tituloProjeto.textContent = inscricao.titulo || 'Projeto';

    const formulario = document.createElement('form');
    formulario.className = 'form-sugestao-projeto';

    const grupoTitulo = document.createElement('div');
    grupoTitulo.className = 'form-group';

    const labelTitulo = document.createElement('label');
    labelTitulo.textContent = 'Título da sugestão';

    const campoTitulo = document.createElement('input');
    campoTitulo.type = 'text';
    campoTitulo.maxLength = 100;
    campoTitulo.placeholder = 'Ex.: Nova ação de preservação';
    campoTitulo.required = true;

    labelTitulo.appendChild(campoTitulo);
    grupoTitulo.appendChild(labelTitulo);

    const grupoDescricao = document.createElement('div');
    grupoDescricao.className = 'form-group';

    const labelDescricao = document.createElement('label');
    labelDescricao.textContent = 'Sua ideia ou sugestão';

    const campoDescricao = document.createElement('textarea');
    campoDescricao.rows = 5;
    campoDescricao.maxLength = 1000;
    campoDescricao.placeholder = 'Conte sua ideia ou sugestão...';
    campoDescricao.required = true;

    labelDescricao.appendChild(campoDescricao);
    grupoDescricao.appendChild(labelDescricao);

    const botao = document.createElement('button');
    botao.type = 'submit';
    botao.className = 'btn btn-primary register-submit';
    botao.textContent = 'Enviar sugestão';

    const mensagem = document.createElement('div');
    mensagem.className = 'register-message';
    mensagem.setAttribute('role', 'status');

    formulario.append(
      grupoTitulo,
      grupoDescricao,
      botao,
      mensagem
    );

    card.append(tituloProjeto, formulario);
    listaFormulariosSugestoes.appendChild(card);

    formulario.addEventListener('submit', async function(event) {
      event.preventDefault();

      mensagem.textContent = '';
      botao.disabled = true;
      botao.textContent = 'Enviando...';

      try {
        const resposta = await fetch(
          `${API_BASE_URL}/api/perfil/sugestoes`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              id_projeto: Number(inscricao.id_projeto),
              titulo: campoTitulo.value.trim(),
              descricao: campoDescricao.value.trim()
            })
          }
        );

        const resultado = await resposta.json();

        if (resposta.status === 401) {
          sessionStorage.removeItem('orbion-token');
          sessionStorage.removeItem('orbion-id-voluntario');
          window.location.href = 'login.html';
          return;
        }

        if (!resposta.ok) {
          throw new Error(
            typeof resultado.detail === 'string'
              ? resultado.detail
              : 'Não foi possível enviar sua sugestão.'
          );
        }

        formulario.reset();

        mensagem.textContent = 'Sugestão enviada com sucesso!';
        mensagem.style.color = '#699658';

      } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.style.color = '#d9534f';
        console.error('Erro ao enviar sugestão:', erro);

      } finally {
        botao.disabled = false;
        botao.textContent = 'Enviar sugestão';
      }
    });
  });
}
    
async function carregarPerfil() {
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  try {
    // 1. Carregar os dados principais do perfil
    const [
      respostaPerfil,
      respostaAreas,
      respostaCompetencias
    ] = await Promise.all([
      fetch(`${API_BASE_URL}/api/perfil`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }),
      fetch(`${API_BASE_URL}/api/areas-interesse`),
      fetch(`${API_BASE_URL}/api/competencias`)
    ]);

    const resultado = await respostaPerfil.json();

    if (respostaPerfil.status === 401) {
      sessionStorage.removeItem('orbion-token');
      sessionStorage.removeItem('orbion-id-voluntario');
      window.location.href = 'login.html';
      return;
    }

    if (!respostaPerfil.ok) {
      throw new Error(
        typeof resultado.detail === 'string'
          ? resultado.detail
          : 'Não foi possível carregar o perfil.'
      );
    }

    if (!respostaAreas.ok || !respostaCompetencias.ok) {
      throw new Error('Não foi possível carregar as opções do perfil.');
    }

    const areas = await respostaAreas.json();
    const competencias = await respostaCompetencias.json();
    const voluntario = resultado.voluntario;

    // 2. Dados pessoais
    document.getElementById('perfil-nome').value = voluntario.nome;
    document.getElementById('perfil-email').value = voluntario.email;
    document.getElementById('perfil-telefone').value =
      voluntario.telefone || '';

    document.getElementById('perfil-nascimento').value =
      new Date(voluntario.data_nascimento + 'T00:00:00')
        .toLocaleDateString('pt-BR');

    // 3. Áreas de interesse
    areasContainer.replaceChildren();

    const areasSelecionadas = new Set(
      resultado.areas_interesse.map(area => Number(area.id_area))
    );

    areas.forEach(area => {
      const item = document.createElement('label');
      item.className = 'register-option';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'areas_interesse';
      checkbox.value = area.id_area;
      checkbox.checked = areasSelecionadas.has(Number(area.id_area));

      const nome = document.createElement('span');
      nome.textContent = area.nome;

      item.append(checkbox, nome);
      areasContainer.appendChild(item);
    });

    if (areas.length === 0) {
      areasContainer.textContent = 'Nenhuma área cadastrada.';
    }

    // 4. Competências
    competenciasContainer.replaceChildren();

    const competenciasAtuais = new Map(
      resultado.competencias.map(competencia => [
        Number(competencia.id_competencia),
        competencia.nivel
      ])
    );

    competencias.forEach(competencia => {
      const grupo = document.createElement('div');
      grupo.className = 'form-group';

      const identificador = competencia.id_competencia;
      const nivelAtual = competenciasAtuais.get(Number(identificador));

      const label = document.createElement('label');
      label.className = 'register-option';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'competencias';
      checkbox.value = identificador;
      checkbox.checked = Boolean(nivelAtual);

      const nome = document.createElement('span');
      nome.textContent = competencia.nome;

      label.append(checkbox, nome);

      const select = document.createElement('select');
      select.dataset.competenciaId = identificador;
      select.disabled = !checkbox.checked;

      [
        ['Basico', 'Básico'],
        ['Intermediario', 'Intermediário'],
        ['Avancado', 'Avançado']
      ].forEach(([valor, texto]) => {
        const opcao = document.createElement('option');
        opcao.value = valor;
        opcao.textContent = texto;
        opcao.selected = valor === nivelAtual;
        select.appendChild(opcao);
      });

      checkbox.addEventListener('change', function () {
        select.disabled = !checkbox.checked;
      });

      grupo.append(label, select);
      competenciasContainer.appendChild(grupo);
    });

    if (competencias.length === 0) {
      competenciasContainer.textContent =
        'Nenhuma competência cadastrada.';
    }

    // 5. Carregar inscrições separadamente
    if (inscricoesContainer) {
      try {
        const respostaInscricoes = await fetch(
          `${API_BASE_URL}/api/perfil/inscricoes`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (respostaInscricoes.status === 401) {
          sessionStorage.removeItem('orbion-token');
          sessionStorage.removeItem('orbion-id-voluntario');
          window.location.href = 'login.html';
          return;
        }

        if (!respostaInscricoes.ok) {
          throw new Error('Erro ao consultar inscrições.');
        }

        const inscricoes = await respostaInscricoes.json();

        renderizarFormulariosSugestoes(inscricoes);

        inscricoesContainer.replaceChildren();

if (inscricoes.length === 0) {
  const mensagem = document.createElement('p');
  mensagem.textContent =
    'Você ainda não possui inscrições em projetos.';

  inscricoesContainer.appendChild(mensagem);

} else {
  inscricoes.forEach((inscricao, index) => {
    const titulo = inscricao.titulo || 'Projeto sem título';
    const tituloNormalizado = titulo.toLowerCase();

    const banner = document.createElement('a');
    banner.className = 'project-banner scroll-animate';
    banner.href = `detalhes-projeto.html?id=${encodeURIComponent(inscricao.id_projeto)}`;
    banner.setAttribute('aria-label', `Ver detalhes de ${titulo}`);

    if (index > 0) {
      banner.classList.add('delay-100');
    }

    if (tituloNormalizado.includes('azul')) {
      banner.classList.add('project-azul');
    } else if (tituloNormalizado.includes('verde')) {
      banner.classList.add('project-verde');
    }

    let imagem = inscricao.imagem_url || inscricao.image_url;

    if (!imagem && tituloNormalizado.includes('azul')) {
      imagem = 'images/ocean.jpg';
    } else if (!imagem && tituloNormalizado.includes('verde')) {
      imagem = 'images/forest.jpg';
    }

    if (imagem) {
      banner.style.backgroundImage =
        `url("${imagem.replace(/["\\]/g, '')}")`;
    }

    const conteudo = document.createElement('div');
    conteudo.className = 'project-banner-content';

    const tituloElemento = document.createElement('h3');
    tituloElemento.textContent = titulo;

    conteudo.appendChild(tituloElemento);

    const indicador = document.createElement('span');
    indicador.className = 'inscricao-indicador';

    const status = (inscricao.status_inscricao || '').toLowerCase();

    if (status === 'aprovada') {
      indicador.textContent = '✓';
      indicador.classList.add('inscricao-aprovada');
      indicador.setAttribute('aria-label', 'Inscrição aprovada');

    } else if (status === 'recusada') {
      indicador.textContent = '✕';
      indicador.classList.add('inscricao-recusada');
      indicador.setAttribute('aria-label', 'Inscrição recusada');

    } else if (status === 'cancelada') {
      indicador.textContent = '−';
      indicador.classList.add('inscricao-cancelada');
      indicador.setAttribute('aria-label', 'Inscrição cancelada');

    } else {
      indicador.textContent = '◷';
      indicador.classList.add('inscricao-pendente');
      indicador.setAttribute('aria-label', 'Aguardando aprovação');
    }

    banner.append(conteudo, indicador);
    inscricoesContainer.appendChild(banner);
  });

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('visible');
            observer.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.1 })
    : null;

  inscricoesContainer.querySelectorAll('.project-banner').forEach(banner => {
    if (observer) {
      observer.observe(banner);
    } else {
      banner.classList.add('visible');
    }
  });
}

} catch (erroInscricoes) {
  inscricoesContainer.textContent =
    'Não foi possível carregar suas inscrições.';

    if (secaoSugestoes) {
  secaoSugestoes.hidden = true;
}

  console.error('Erro nas inscrições:', erroInscricoes);
}
}

} catch (erro) {
  perfilMessage.textContent = erro.message;
  perfilMessage.style.color = '#d93025';
  console.error('Erro ao carregar perfil:', erro);

} finally {
  perfilLoading.style.display = 'none';
}
}


    // Salvar alterações do perfil
    if (perfilForm) {
      perfilForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        perfilMessage.textContent = '';
        perfilMessage.style.color = '';

        const areasSelecionadas = Array.from(
          areasContainer.querySelectorAll(
            'input[name="areas_interesse"]:checked'
          )
        ).map(input => Number(input.value));

        const competenciasSelecionadas = Array.from(
          competenciasContainer.querySelectorAll(
            'input[name="competencias"]:checked'
          )
        ).map(checkbox => {
          const select = competenciasContainer.querySelector(
            `select[data-competencia-id="${checkbox.value}"]`
          );

          return {
            id_competencia: Number(checkbox.value),
            nivel: select.value
          };
        });

        const telefone = document.getElementById('perfil-telefone').value;

        const dados = {
          nome: document.getElementById('perfil-nome').value.trim(),
          telefone: telefone.trim()
            ? telefone.replace(/\D/g, '')
            : null,
          areas_interesse: areasSelecionadas,
          competencias: competenciasSelecionadas
        };

        const botao = perfilForm.querySelector('button[type="submit"]');

        botao.disabled = true;
        botao.textContent = 'Salvando...';

        try {
          const resposta = await fetch(`${API_BASE_URL}/api/perfil`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(dados)
          });

          const resultado = await resposta.json();

          if (resposta.status === 401) {
            sessionStorage.removeItem('orbion-token');
            sessionStorage.removeItem('orbion-id-voluntario');
            window.location.href = 'login.html';
            return;
          }

          if (!resposta.ok) {
            throw new Error(
              typeof resultado.detail === 'string'
                ? resultado.detail
                : 'Não foi possível salvar as alterações.'
            );
          }

          perfilMessage.textContent = 'Perfil atualizado com sucesso!';
          perfilMessage.style.color = '#699658';
          perfilMessage.className = 'profile-success';
          perfilMessage.replaceChildren();
          
          const conteudo = document.createElement('div');
          conteudo.className = 'profile-success-content';
          
          const check = document.createElement('span');
          check.className = 'success-check';
          check.textContent = '✓';
          
          const mensagem = document.createElement('strong');
          mensagem.textContent = 'Perfil atualizado!';
          
          const descricao = document.createElement('span');
          descricao.textContent = 'Suas alterações foram salvas com sucesso.';
          
          conteudo.append(check, mensagem, descricao);
          perfilMessage.appendChild(conteudo);
          
          // Desaparecer suavemente após 2 segundos
          setTimeout(() => {
            perfilMessage.classList.add('fade-out');
          
            setTimeout(() => {
              perfilMessage.replaceChildren();
              perfilMessage.className = 'register-message';
            }, 400);
          
          }, 2000);
          

        } catch (erro) {
          perfilMessage.textContent = erro.message;
          perfilMessage.style.color = '#d93025';
          console.error('Erro ao salvar perfil:', erro);

        } finally {
          botao.disabled = false;
          botao.textContent = 'Salvar alterações';
        }
      });
    }

    carregarPerfil();
  }


  /* ===== 10. SAIR DA CONTA ===== */
  const logoutButton = document.getElementById('logout-button');

  if (logoutButton) {
    logoutButton.addEventListener('click', function () {
      sessionStorage.removeItem('orbion-token');
      sessionStorage.removeItem('orbion-id-voluntario');

      window.location.href = 'login.html';
    });
  }

});
