// Menu em telas pequenas
const botao = document.querySelector(".menu-botao");
const menu = document.querySelector(".menu");

if (botao && menu) {
  const alternar = (aberto) => {
    botao.setAttribute("aria-expanded", String(aberto));
    menu.classList.toggle("aberto", aberto);
  };

  botao.addEventListener("click", () => {
    alternar(botao.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) alternar(false);
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menu.classList.contains("aberto")) {
      alternar(false);
      botao.focus();
    }
  });
}

// Botão fixo do WhatsApp: some enquanto outro botão igual está na tela
const fixo = document.querySelector(".whatsapp-fixo");
const botoesDaPagina = document.querySelectorAll("main .botao-whatsapp");

if (fixo && botoesDaPagina.length && "IntersectionObserver" in window) {
  fixo.classList.add("oculto"); // evita piscar ao abrir a página
  const visiveis = new Set();
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visiveis.add(target);
      else visiveis.delete(target);
    });
    fixo.classList.toggle("oculto", visiveis.size > 0);
  });
  botoesDaPagina.forEach((item) => observador.observe(item));
}

// Animações: quem pede menos movimento no aparelho vê tudo pronto e parado
const menosMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Chama a função uma única vez, quando o elemento aparece na tela
const aoAparecer = (elementos, funcao, opcoes) => {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observador.unobserve(target);
      funcao(target);
    });
  }, opcoes);
  elementos.forEach((item) => observador.observe(item));
};

const abaixoDaTela = (item) => item.getBoundingClientRect().top > innerHeight;

if (!menosMovimento && "IntersectionObserver" in window) {
  // Cartões que sobem de leve; os que já estão na tela ao abrir ficam como estão
  const cartoes = [
    ...document.querySelectorAll(".resumo, .servico, .depoimento, .motivo, .cliente"),
  ].filter(abaixoDaTela);

  cartoes.forEach((cartao) => {
    const ordem = [...cartao.parentElement.children].indexOf(cartao) % 4;
    cartao.style.setProperty("--ordem", ordem);
    cartao.classList.add("a-surgir");
  });

  aoAparecer(
    cartoes,
    (cartao) => cartao.classList.replace("a-surgir", "surgindo"),
    { threshold: 0.15 }
  );

  // Números que contam do zero até o valor escrito no HTML
  const contadores = [...document.querySelectorAll("[data-contar]")].filter(abaixoDaTela);
  const finais = new Map(contadores.map((item) => [item, item.textContent.trim()]));

  const escrever = (item, parte) => {
    const final = finais.get(item);
    const valor = Math.round(Number(final.replace(/\D/g, "")) * parte);
    const sinal = final.match(/^\D*/)[0];
    item.textContent =
      parte === 1 ? final : sinal + String(valor).replace(/\B(?=(\d{3})+$)/g, ".");
  };

  contadores.forEach((item) => escrever(item, 0));

  aoAparecer(
    contadores,
    (item) => {
      const duracao = 1600;
      const inicio = performance.now();
      const passo = (agora) => {
        const tempo = Math.min(Math.max(agora - inicio, 0) / duracao, 1);
        escrever(item, 1 - (1 - tempo) ** 3); // desacelera no fim
        if (tempo < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    },
    { threshold: 0.6 }
  );
}

// Linha de voo: o caminho liga os números e é percorrido conforme a rolagem
const voo = document.querySelector(".voo");

if (voo && "ResizeObserver" in window) {
  const previsto = voo.querySelector(".voo-previsto");
  const percorrido = voo.querySelector(".voo-percorrido");
  const parapente = voo.querySelector(".voo-parapente");
  const numeros = [...voo.querySelectorAll(".voo-numero")];

  let centros = [];
  let marcas = []; // distância percorrida até cada número
  let raio = 0;
  let emColuna = false;
  let atual = 0;
  let quadro = 0;
  let ultimo = 0;

  const calcularCaminho = () => {
    const base = voo.getBoundingClientRect();
    centros = numeros.map((numero) => {
      const caixa = numero.getBoundingClientRect();
      raio = caixa.width / 2;
      return { x: caixa.left - base.left + raio, y: caixa.top - base.top + raio };
    });
    emColuna = Math.abs(centros[1].x - centros[0].x) < 1;

    let anterior = emColuna
      ? { x: centros[0].x, y: centros[0].y - raio - 12 }
      : { x: raio, y: centros[0].y - 24 };
    let caminho = `M${anterior.x} ${anterior.y}`;

    marcas = centros.map((ponto, i) => {
      const dx = ponto.x - anterior.x;
      const dy = ponto.y - anterior.y;
      if (emColuna) {
        const curva = i === 0 ? 0 : 22;
        caminho += ` C${anterior.x + curva} ${anterior.y + dy * 0.4} ${ponto.x - curva} ${ponto.y - dy * 0.4} ${ponto.x} ${ponto.y}`;
      } else if (i === 0) {
        caminho += ` C${anterior.x + dx * 0.4} ${anterior.y} ${ponto.x - dx * 0.4} ${ponto.y} ${ponto.x} ${ponto.y}`;
      } else {
        // desce um pouco além do próximo número e volta, como uma corrente de ar
        const fundo = ponto.y + 28;
        const meio = anterior.x + dx * 0.6;
        caminho += ` C${anterior.x + dx * 0.34} ${anterior.y} ${anterior.x + dx * 0.4} ${fundo} ${meio} ${fundo}`;
        caminho += ` S${ponto.x - dx * 0.16} ${ponto.y} ${ponto.x} ${ponto.y}`;
      }
      anterior = ponto;
      previsto.setAttribute("d", caminho);
      return previsto.getTotalLength();
    });

    percorrido.setAttribute("d", caminho);
    voo.classList.add("pronto");
  };

  const desenhar = (parte) => {
    const total = marcas[marcas.length - 1];
    const distancia = total * parte;
    percorrido.style.strokeDashoffset = 1 - parte;
    percorrido.style.visibility = parte > 0 ? "visible" : "hidden";
    numeros.forEach((numero, i) => {
      numero.classList.toggle("alcancado", distancia >= marcas[i] - raio);
    });

    // em coluna, para em cima do último número; na horizontal, passa por cima de cada um
    const posicao = emColuna ? Math.min(distancia, total - raio) : distancia;
    const { x, y } = previsto.getPointAtLength(posicao);
    const antes = previsto.getPointAtLength(Math.max(posicao - 4, 0));
    let altura = 0;
    if (!emColuna) {
      const perto = Math.min(...centros.map((c) => Math.hypot(c.x - x, c.y - y)));
      if (perto < raio) altura = Math.sqrt(raio ** 2 - perto ** 2);
    }
    const giro = emColuna ? (antes.x - x) * 6 : (y - antes.y) * 5;
    parapente.style.transform =
      `translate(${x}px, ${y - altura}px) translate(-50%, -100%) rotate(${giro}deg)`;
  };

  const destino = () => {
    const { top } = voo.getBoundingClientRect();
    const inicio = emColuna ? centros[0].y - raio : 0;
    const extensao = emColuna
      ? centros[centros.length - 1].y - inicio
      : innerHeight * 0.5;
    const linha = innerHeight * (emColuna ? 0.6 : 0.8);
    return Math.min(Math.max((linha - top - inicio) / extensao, 0), 1);
  };

  // segue a rolagem com suavidade, no mesmo ritmo em telas de 60 ou 120 Hz
  const avancar = (agora) => {
    const alvo = destino();
    const intervalo = ultimo ? agora - ultimo : 16;
    ultimo = agora;
    atual += (alvo - atual) * (1 - Math.exp(-intervalo / 130));
    if (Math.abs(alvo - atual) < 0.001) atual = alvo;
    desenhar(atual);
    if (atual === alvo) quadro = ultimo = 0;
    else quadro = requestAnimationFrame(avancar);
  };

  const pedirQuadro = () => {
    // a rolagem pode começar antes de o caminho ser calculado
    if (!quadro && marcas.length) quadro = requestAnimationFrame(avancar);
  };

  new ResizeObserver(() => {
    calcularCaminho();
    if (menosMovimento) desenhar(1);
    else pedirQuadro();
  }).observe(voo);

  if (!menosMovimento) addEventListener("scroll", pedirQuadro, { passive: true });
}
