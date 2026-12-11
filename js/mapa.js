const areaMapa = document.querySelector("[data-mapa]");

if (areaMapa) {
  const botaoMapa = areaMapa.querySelector("button");

  botaoMapa.addEventListener("click", () => {
    const mapa = document.createElement("iframe");
    mapa.src = areaMapa.dataset.mapa;
    mapa.title = "Mapa da Black Lions Boxe e Kickboxing";
    mapa.loading = "lazy";
    mapa.referrerPolicy = "strict-origin-when-cross-origin";
    areaMapa.replaceChildren(mapa);
    areaMapa.classList.add("carregado");
    mapa.focus();
  });
}
