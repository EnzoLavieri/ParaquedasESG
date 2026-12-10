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
