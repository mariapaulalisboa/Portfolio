/* =========================================================
   Portfólio — scripts
   ========================================================= */

(() => {
  "use strict";

  /* ---------- 1. Configurações (edite aqui) ---------- */

  // Local padrão: usado enquanto a localização não chega
  // ou se o visitante não permitir o acesso à localização.
  const PADRAO = {
    lat: -23.5505,
    lon: -46.6333,
    tz: "America/Sao_Paulo",
    cidade: "São Paulo",
    pais: "Brasil"
  };

  // Local atual (muda quando o visitante permite a localização)
  const LOCAL = { ...PADRAO };

  // E-mail mostrado na mensagem do formulário
  const EMAIL = "mariapaula1704@gmail.com";

  // Trabalhos da galeria.
  //   t   = título
  //   c   = categoria (etiqueta sobre a imagem)
  //   d   = descrição
  //   img = caminho da imagem (opcional), ex.: "img/projeto1.jpg"
  //   g   = cor/degradê usado quando não há imagem
  //   link   = endereço do projeto no ar (opcional), ex.: "https://meusite.com"
  //   codigo = endereço do código, ex.: GitHub (opcional)
  //   previa = true para mostrar o site ao vivo no card (usa o link)
  //   big = true para ocupar duas colunas
  const TRABALHOS = [
    {
      t: "Sistema de Controle Financeiro",
      c: "Sistema",
      d: "Dashboard Financeiro é um sistema web de controle financeiro pessoal que funciona direto no navegador, sem login e sem servidor. Nele você registra receitas e despesas por categoria, define limites de gasto mensais, acompanha uma meta de economia e cadastra seus bens e investimentos para ver o patrimônio total.",
      g: "linear-gradient(135deg, #c8691c, #6b2e0e 70%, #2a1406)",
      link: "https://mariapaulalisboa.github.io/Sistema-de-Controle-Financeiro/",
      previa: true,
      big: true
    }
  ];


  /* ---------- 2. Funções auxiliares ---------- */

  // Atalho para pegar elementos pelo id
  const $ = (id) => document.getElementById(id);

  // Escreve texto num elemento só se ele existir na página
  const setText = (id, texto) => {
    const el = $(id);
    if (el) el.textContent = texto;
  };

  // Protege textos antes de colocar dentro do HTML
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));

  // Deixa a primeira letra maiúscula
  const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);


  /* ---------- 3. Galeria de trabalhos ---------- */

  // Só aceita endereços http(s), para evitar links quebrados ou perigosos
  const linkSeguro = (url) => /^https?:\/\//i.test(url || "") ? url : "";

  const ICONE_LINK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const ICONE_CODIGO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/></svg>';

  function montarTrabalhos() {
    const lista = $("works");
    if (!lista) return;

    lista.innerHTML = TRABALHOS.map((w, i) => {
      const link = linkSeguro(w.link);
      const codigo = linkSeguro(w.codigo);

      // Botões aparecem só se o projeto tiver link
      const botoes = (link || codigo) ? `
            <div class="work-links">
              ${link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${ICONE_LINK} Ver projeto</a>` : ""}
              ${codigo ? `<a class="btn ghost" href="${esc(codigo)}" target="_blank" rel="noopener">${ICONE_CODIGO} Código</a>` : ""}
            </div>` : "";

      // Prévia ao vivo do site (previa: true) — só se houver link
      const previa = (w.previa && link)
        ? `<div class="preview"><iframe src="${esc(link)}" title="Prévia de ${esc(w.t)}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>`
        : "";

      // A imagem/prévia também leva ao projeto quando há link
      const tag = link ? "a" : "div";
      const attrs = link
        ? ` href="${esc(link)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(w.t)}"`
        : "";

      return `
        <article class="work${w.big ? " big" : ""}">
          <${tag} class="art${previa ? " has-preview" : ""}" data-i="${i}"${attrs}>
            ${previa}
            <span>${esc(w.c)}</span>
          </${tag}>
          <div class="info">
            <h3>${esc(w.t)}</h3>
            <p>${esc(w.d)}</p>${botoes}
          </div>
        </article>`;
    }).join("");

    // Fundo de cada card: foto (img) por cima do degradê (g).
    // Aplicado pelo DOM para não ter problema com aspas no HTML.
    lista.querySelectorAll(".art").forEach((el) => {
      const w = TRABALHOS[el.dataset.i];
      const camadas = [];
      if (w.img) camadas.push(`url(${JSON.stringify(w.img)}) center top / cover no-repeat`);
      camadas.push(w.g || "var(--card2)");
      el.style.background = camadas.join(", ");
    });

    ajustarPrevias();
  }

  // Encolhe o site da prévia (desenhado em 1280px de largura) para caber no card
  const LARGURA_PREVIA = 1280;
  const observador = new ResizeObserver((itens) => {
    itens.forEach(({ target }) => {
      target.style.setProperty("--escala", target.clientWidth / LARGURA_PREVIA);
    });
  });
  function ajustarPrevias() {
    document.querySelectorAll(".preview").forEach((p) => observador.observe(p));
  }


  /* ---------- 4. Relógio ---------- */

  let formatoHora, formatoData;

  // (Re)cria os formatos de hora e data no fuso do local atual
  function definirFuso(tz) {
    try {
      formatoHora = new Intl.DateTimeFormat("pt-BR", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
      formatoData = new Intl.DateTimeFormat("pt-BR", { timeZone: tz, weekday: "long", day: "numeric", month: "long" });
      LOCAL.tz = tz;
    } catch (e) {
      // Fuso inválido: mantém o anterior
    }
  }

  function atualizarRelogio() {
    const agora = new Date();
    setText("hora", formatoHora.format(agora));
    setText("data", capitalizar(formatoData.format(agora)));
  }

  function iniciarRelogio() {
    definirFuso(LOCAL.tz);
    atualizarRelogio();
    // Sincroniza com a virada do minuto e depois atualiza a cada 60 s
    const ate = 60000 - (Date.now() % 60000);
    setTimeout(() => {
      atualizarRelogio();
      setInterval(atualizarRelogio, 60000);
    }, ate);
  }


  /* ---------- 5. Localização do visitante ---------- */

  function mostrarLocal() {
    setText("cidade", LOCAL.cidade);
    setText("pais", LOCAL.pais);
  }

  // Pede a localização ao navegador (aparece o aviso "Permitir localização?")
  function pedirPosicao() {
    return new Promise((ok, falha) => {
      if (!("geolocation" in navigator)) return falha(new Error("Sem suporte a localização"));
      navigator.geolocation.getCurrentPosition(
        (pos) => ok(pos.coords),
        falha,
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 30 * 60 * 1000 }
      );
    });
  }

  // Descobre o nome da cidade a partir das coordenadas (BigDataCloud, grátis e sem chave)
  async function buscarNomeDoLocal(lat, lon) {
    try {
      const params = new URLSearchParams({ latitude: lat, longitude: lon, localityLanguage: "pt" });
      const r = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?" + params);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const d = await r.json();
      LOCAL.cidade = d.city || d.locality || d.principalSubdivision || "Sua localização";
      LOCAL.pais = d.countryName || "";
    } catch (erro) {
      console.warn("Não foi possível descobrir o nome da cidade:", erro);
      LOCAL.cidade = "Sua localização";
      LOCAL.pais = "";
    }
    mostrarLocal();
  }

  async function usarLocalizacao() {
    setText("cidade", "Localizando…");
    setText("pais", "");
    try {
      const c = await pedirPosicao();
      LOCAL.lat = +c.latitude.toFixed(4);
      LOCAL.lon = +c.longitude.toFixed(4);
      // Fuso do aparelho do visitante (normalmente é o do lugar onde ele está)
      definirFuso(Intl.DateTimeFormat().resolvedOptions().timeZone || PADRAO.tz);
      atualizarRelogio();
      await Promise.all([buscarNomeDoLocal(LOCAL.lat, LOCAL.lon), carregarClima()]);
    } catch (erro) {
      // Recusou ou deu erro: volta para o local padrão
      console.info("Localização não disponível, usando o padrão:", erro.message || erro);
      Object.assign(LOCAL, PADRAO);
      definirFuso(PADRAO.tz);
      atualizarRelogio();
      mostrarLocal();
      carregarClima();
    }
  }


  /* ---------- 6. Clima em tempo real (Open-Meteo, grátis e sem chave) ---------- */

  const ICONES = {
    sol: '<svg viewBox="0 0 64 48" fill="none" stroke="#f5c451" stroke-width="3" stroke-linecap="round"><circle cx="32" cy="24" r="10" fill="#f5c451"/><path d="M32 4v5M32 39v5M12 24h5M47 24h5M18 10l3.5 3.5M42.5 34.5 46 38M18 38l3.5-3.5M42.5 13.5 46 10"/></svg>',
    lua: '<svg viewBox="0 0 64 48"><path d="M38 8a16 16 0 1 0 12 26A14 14 0 0 1 38 8z" fill="#e8e2d6"/></svg>',
    parcial: '<svg viewBox="0 0 64 48"><circle cx="22" cy="16" r="9" fill="#f5c451"/><path d="M20 44h28a10 10 0 0 0 0-20 13 13 0 0 0-25 3 8.5 8.5 0 0 0-3 17z" fill="#fff"/></svg>',
    nuvem: '<svg viewBox="0 0 64 48"><path d="M16 42h32a11 11 0 0 0 0-22 15 15 0 0 0-29 3 9.5 9.5 0 0 0-3 19z" fill="#fff"/></svg>',
    chuva: '<svg viewBox="0 0 64 48"><path d="M16 32h32a10 10 0 0 0 0-20 14 14 0 0 0-27 3 8.5 8.5 0 0 0-5 17z" fill="#fff"/><path d="M22 38l-3 7M33 38l-3 7M44 38l-3 7" stroke="#7fb6ff" stroke-width="3" stroke-linecap="round"/></svg>',
    tempestade: '<svg viewBox="0 0 64 48"><path d="M16 30h32a10 10 0 0 0 0-20 14 14 0 0 0-27 3 8.5 8.5 0 0 0-5 17z" fill="#fff"/><path d="M34 30l-6 9h7l-4 8" stroke="#f5c451" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    neve: '<svg viewBox="0 0 64 48"><path d="M16 30h32a10 10 0 0 0 0-20 14 14 0 0 0-27 3 8.5 8.5 0 0 0-5 17z" fill="#fff"/><g fill="#cfe4ff"><circle cx="22" cy="40" r="2.5"/><circle cx="33" cy="43" r="2.5"/><circle cx="44" cy="40" r="2.5"/></g></svg>',
    neblina: '<svg viewBox="0 0 64 48" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M10 16h44M16 26h36M10 36h40"/></svg>'
  };

  // Converte o código WMO da Open-Meteo em [descrição, ícone]
  function descreverTempo(codigo, ehDia) {
    if (codigo === 0) return ["Céu limpo", ehDia ? "sol" : "lua"];
    if (codigo <= 2) return ["Parcialmente nublado", ehDia ? "parcial" : "nuvem"];
    if (codigo === 3) return ["Nublado", "nuvem"];
    if (codigo <= 48) return ["Neblina", "neblina"];
    if (codigo <= 57) return ["Garoa", "chuva"];
    if (codigo <= 67) return ["Chuva", "chuva"];
    if (codigo <= 77) return ["Neve", "neve"];
    if (codigo <= 82) return ["Pancadas de chuva", "chuva"];
    if (codigo <= 86) return ["Neve", "neve"];
    return ["Tempestade", "tempestade"];
  }

  // Dica curta conforme a temperatura
  function dicaDoDia(temp) {
    if (temp >= 30) return "Dia quente, beba bastante água.";
    if (temp >= 24) return "Clima agradável para sair.";
    if (temp >= 17) return "Leve um casaquinho.";
    return "Está frio, agasalhe-se bem.";
  }

  async function carregarClima() {
    const params = new URLSearchParams({
      latitude: LOCAL.lat,
      longitude: LOCAL.lon,
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
      timezone: "auto"
    });

    try {
      const resposta = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);

      const dados = await resposta.json();
      const atual = dados.current;

      // A API devolve o fuso do local: deixa a hora sempre certa
      if (dados.timezone && dados.timezone !== LOCAL.tz) {
        definirFuso(dados.timezone);
        atualizarRelogio();
      }
      const temp = Math.round(atual.temperature_2m);
      const [texto, icone] = descreverTempo(atual.weather_code, atual.is_day === 1);

      setText("temp", (temp > 0 ? "+" : "") + temp + "°C");
      setText("desc", texto + " · " + dicaDoDia(temp));
      setText("feels", Math.round(atual.apparent_temperature) + "°C");
      setText("hum", atual.relative_humidity_2m + "%");
      setText("wind", Math.round(atual.wind_speed_10m) + " km/h");
      if ($("wicon")) $("wicon").innerHTML = ICONES[icone];
    } catch (erro) {
      console.warn("Não foi possível carregar o clima:", erro);
      setText("desc", "Clima indisponível no momento.");
      if ($("wicon")) $("wicon").innerHTML = ICONES.nuvem;
    }
  }

  function iniciarClima() {
    usarLocalizacao(); // pede a localização e depois carrega o clima
    setInterval(carregarClima, 15 * 60 * 1000); // atualiza a cada 15 min
  }


  /* ---------- 7. Formulário de contato ---------- */

  function iniciarFormulario() {
    const form = $("form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = $("nome").value.trim();
      setText(
        "ok",
        `Obrigada, ${nome}! Este formulário é uma demonstração — a mensagem não foi enviada. Escreva para ${EMAIL}.`
      );
      form.reset();
    });
  }


  /* ---------- 8. Rodapé ---------- */

  function atualizarAno() {
    setText("ano", new Date().getFullYear());
  }


  /* ---------- 9. Inicialização ---------- */

  // Cada parte roda separada: se uma der erro, as outras continuam
  [montarTrabalhos, iniciarRelogio, iniciarClima, iniciarFormulario, atualizarAno].forEach((iniciar) => {
    try {
      iniciar();
    } catch (erro) {
      console.error("Erro em " + iniciar.name + ":", erro);
    }
  });
})();
