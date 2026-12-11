document.documentElement.classList.add("js");

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function prepararEsteiras() {
  for (const faixa of document.querySelectorAll(".esteira-faixa")) {
    for (const item of [...faixa.children]) {
      const copia = item.cloneNode(true);
      copia.setAttribute("aria-hidden", "true");
      faixa.append(copia);
    }
  }
}

function contar(elemento) {
  const alvo = elemento.dataset.contar;
  const decimal = alvo.includes(",");
  const valorFinal = Number(alvo.replace(",", "."));
  const inicio = performance.now();
  const duracao = 1400;

  function quadro(agora) {
    const avanco = Math.min((agora - inicio) / duracao, 1);
    const suavizado = 1 - (1 - avanco) ** 3;
    const valor = valorFinal * suavizado;
    elemento.textContent = decimal ? valor.toFixed(1).replace(".", ",") : Math.round(valor);
    if (avanco < 1) requestAnimationFrame(quadro);
  }

  requestAnimationFrame(quadro);
}

function observarRevelacoes() {
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add("visivel");
        for (const numero of entrada.target.querySelectorAll("[data-contar]")) contar(numero);
        observador.unobserve(entrada.target);
      }
    },
    { threshold: 0.2 },
  );

  for (const elemento of document.querySelectorAll(".revelar, .abertura"))
    observador.observe(elemento);
}

function acompanharRolagem() {
  const raiz = document.documentElement;
  const barraWhatsapp = document.querySelector(".barra-whatsapp");
  const round = document.querySelector("[data-round]");
  const palco = round.querySelector(".round-palco");
  const golpes = [...round.querySelectorAll(".golpe")];
  const cronometro = round.querySelector("[data-cronometro]");
  let agendado = false;

  function atualizar() {
    agendado = false;
    const rolagem = window.scrollY;
    const alturaTela = window.innerHeight;

    barraWhatsapp.classList.toggle("visivel", rolagem > alturaTela * 0.6);

    const inicioRound = round.offsetTop;
    const percurso = round.offsetHeight - alturaTela;
    const progresso = Math.min(Math.max((rolagem - inicioRound) / percurso, 0), 1);
    const indiceAtivo = Math.min(Math.floor(progresso * golpes.length), golpes.length - 1);
    const fase = (progresso * golpes.length) % 1;

    golpes.forEach((golpe, indice) => {
      golpe.classList.toggle("ativo", indice === indiceAtivo);
      golpe.classList.toggle("saiu", indice < indiceAtivo);
    });

    const segundos = Math.round(progresso * 180);
    cronometro.textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
    palco.style.setProperty("--progresso", progresso.toFixed(3));
    palco.style.setProperty("--impacto", (1 - Math.abs(fase - 0.5) * 2).toFixed(3));
  }

  window.addEventListener(
    "scroll",
    () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(atualizar);
    },
    { passive: true },
  );
  window.addEventListener("resize", atualizar);
  atualizar();
}

document.addEventListener("DOMContentLoaded", () => {
  observarRevelacoes();
  if (reduzirMovimento) {
    document.querySelector(".barra-whatsapp").classList.add("visivel");
    return;
  }
  prepararEsteiras();
  acompanharRolagem();
});
