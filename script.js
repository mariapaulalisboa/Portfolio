/* =========================================================
   Portfólio — scripts
   ========================================================= */

(() => {
  "use strict";

  /* ---------- 1. Configurações (edite aqui) ---------- */

  // Local padrão: usado enquanto a localização não chega
  // ou se o visitante não permitir o acesso à localização.
  const CIDADE = {
    lat: -23.5505,
    lon: -46.6333,
    tz: "America/Sao_Paulo",
    cidade: "São Paulo",
    pais: "Brasil" 
  };
   
  // Local atual (muda quando o visitante permite a localização)
  const LOCAL = { ...PADRAO };

  // E-mail mostrado na mensagem do formulário
  const EMAIL = "contato@seusite.com";

  // Trabalhos da galeria.
  //   t   = título
  //   c   = categoria (etiqueta sobre a imagem)
  //   d   = descrição
  //   img = caminho da imagem (opcional), ex.: "img/projeto1.jpg"
  //   g   = cor/degradê usado quando não há imagem
  //   big = true para ocupar duas colunas
  const TRABALHOS = [
    {
      t: "Sistema de Controle Financeiro",
      c: "Sistema",
      d: "Dashboard Financeiro é um sistema web de controle financeiro pessoal que funciona direto no navegador, sem login e sem servidor.",
      img: "Perfil.jpeg",
      g: "linear-gradient(135deg, #c8691c, #6b2e0e 70%, #2a1406)",
      big: true
    },
    {
      t: "Café Aurora",
      c: "Identidade visual",
      d: "Logo, embalagens e cardápio para uma cafeteria de bairro.",
      g: "linear-gradient(160deg, #2b3a55, #11182a)"
    },
    {
      t: "Retratos clássicos",
      c: "Fotografia",
      d: "Série de retratos em estúdio com fundo texturizado.",
      g: "linear-gradient(160deg, #6d6a66, #2a2928)"
    },
    {
      t: "Lançamento Bloom",
      c: "Social media",
      d: "Campanha de lançamento com 30 peças para Instagram.",
      g: "linear-gradient(160deg, #e0a24a, #a2541b)"
    },
    {
      t: "Diário de viagem",
      c: "Conteúdo",
      d: "Série de reels e fotos de uma viagem pelo litoral.",
      g: "linear-gradient(160deg, #2f6f73, #123437)"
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

  function montarTrabalhos() {
    const lista = $("works");
    if (!lista) return;

    lista.innerHTML = TRABALHOS.map((w) => {
      const fundo = w.img
        ? `url("${esc(w.img)}") center / cover no-repeat`
        : w.g;

      return `
        <article class="work${w.big ? " big" : ""}">
          <div class="art" style="background: ${fundo}">
            <span>${esc(w.c)}</span>
          </div>
          <div class="info">
            <h3>${esc(w.t)}</h3>
            <p>${esc(w.d)}</p>
          </div>
        </article>`;
    }).join("");
  }


  /* ---------- 4. Relógio ---------- */

  const formatoHora = new Intl.DateTimeFormat("pt-BR", {
    timeZone: CIDADE.tz,
    hour: "2-digit",
    minute: "2-digit"
  });

  const formatoData = new Intl.DateTimeFormat("pt-BR", {
    timeZone: CIDADE.tz,
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  function atualizarRelogio() {
    const agora = new Date();
    setText("hora", formatoHora.format(agora));
    setText("data", capitalizar(formatoData.format(agora)));
  }

  function iniciarRelogio() {
    atualizarRelogio();
    // Sincroniza com a virada do minuto e depois atualiza a cada 60 s
    const ate = 60000 - (Date.now() % 60000);
    setTimeout(() => {
      atualizarRelogio();
      setInterval(atualizarRelogio, 60000);
    }, ate);
  }


  /* ---------- 5. Clima em tempo real (Open-Meteo, grátis e sem chave) ---------- */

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
      latitude: CIDADE.lat,
      longitude: CIDADE.lon,
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
      timezone: CIDADE.tz
    });

    try {
      const resposta = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);

      const atual = (await resposta.json()).current;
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
    carregarClima();
    setInterval(carregarClima, 15 * 60 * 1000); // atualiza a cada 15 min
  }


  /* ---------- 6. Formulário de contato ---------- */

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


  /* ---------- 7. Rodapé ---------- */

  function atualizarAno() {
    setText("ano", new Date().getFullYear());
  }


  /* ---------- 8. Inicialização ---------- */

  montarTrabalhos();
  iniciarRelogio();
  iniciarClima();
  iniciarFormulario();
  atualizarAno();
})();
