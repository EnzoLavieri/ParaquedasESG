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
