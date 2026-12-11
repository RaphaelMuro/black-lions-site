const secaoRasgo = document.querySelector("[data-rasgo]");

if (secaoRasgo) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const CENTRO_X = 500;
  const CENTRO_Y = 318;
  const LONGE = 4000;
  const ALTURA_QUADRO = 468;
  const LARGURA_QUADRO = 928;

  const limitar = (valor) => Math.min(Math.max(valor, 0), 1);

  const suavizar = (inicio, fim, valor) => {
    const t = limitar((valor - inicio) / (fim - inicio));
    return t * t * (3 - 2 * t);
  };

  const ultrapassar = (valor) => {
    const u = limitar(valor) - 1;
    return 1 + 2.70158 * u * u * u + 1.70158 * u * u;
  };

  function sorteador(semente) {
    let estado = semente >>> 0;
    return () => {
      estado = (estado + 0x6d2b79f5) >>> 0;
      let t = estado;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function linhaDoRasgo() {
    const sortear = sorteador(11);
    const inclinacao = Math.tan((-7 * Math.PI) / 180);
    const pontos = [];
    for (let x = -800; x <= 1800; x += 9) {
      const fibra = (sortear() - 0.5) * 5;
      const dente = sortear() < 0.09 ? (sortear() - 0.5) * 26 : 0;
      const ondulacao = Math.sin(x * 0.019 + 11) * 10 + Math.sin(x * 0.053 + 22) * 4;
      pontos.push([x, CENTRO_Y + (x - CENTRO_X) * inclinacao + ondulacao + fibra + dente]);
    }
    return pontos;
  }

  function larguraDasFibras(quantidade, abertura, semente) {
    const sortear = sorteador(semente);
    const k = Math.min(1, abertura * 4);
    return Array.from(
      { length: quantidade },
      (_, i) =>
        k * (2.5 + 6 * (0.5 + 0.5 * Math.sin(i * 0.37 + semente)) * (0.6 + sortear() * 0.8)),
    );
  }

  const caminho = (pontos, fechar = true) =>
    "M" + pontos.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + (fechar ? "Z" : "");

  const linha = linhaDoRasgo();
  const ultimoX = linha[linha.length - 1][0];
  const primeiroX = linha[0][0];

  const dobras = {
    cima: [
      [300, 44, 30],
      [575, 30, 20],
      [790, 52, 34],
    ],
    baixo: [
      [205, 50, 32],
      [470, 34, 22],
      [690, 40, 28],
    ],
  };

  const palco = secaoRasgo.querySelector(".rasgo-palco");
  const svg = secaoRasgo.querySelector("svg");
  const tremor = svg.querySelector("[data-tremor]");
  const fera = svg.querySelector("[data-fera]");
  const foto = svg.querySelector("[data-foto]");
  const folhaInteira = svg.querySelector("[data-folha-inteira]");
  const rachadura = svg.querySelector("[data-rachadura]");
  const dica = secaoRasgo.querySelector(".rasgo-dica");

  svg
    .querySelector("[data-corte='cima']")
    .setAttribute("d", caminho([[primeiroX, -LONGE], [ultimoX, -LONGE], ...[...linha].reverse()]));
  svg
    .querySelector("[data-corte='baixo']")
    .setAttribute("d", caminho([...linha, [ultimoX, LONGE], [primeiroX, LONGE]]));

  const metades = ["cima", "baixo"].map((lado) => {
    const grupo = svg.querySelector(`[data-metade='${lado}']`);
    const sombra = grupo.querySelector("[data-sombra]");
    sombra.setAttribute("d", caminho(linha, false));
    const dobrasDoLado = dobras[lado].map(() => {
      const dobra = document.createElementNS(SVG_NS, "path");
      dobra.setAttribute("fill", `url(#rasgo-dobra-${lado})`);
      dobra.setAttribute("stroke", "#e6ddcd");
      grupo.append(dobra);
      return dobra;
    });
    return { lado, grupo, sombra, nucleo: grupo.querySelector("[data-nucleo]"), dobrasDoLado };
  });

  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ponteiro = { ativo: false, x: 0, y: 0 };
  let progresso = 0;
  let olhar = [0, 0];
  let olharSolto = [0, 0];
  let proximoOlhar = 0;
  let quadroPendente = 0;
  let visivel = false;

  function desenharMetade(metade, abertura, multiplicador) {
    const cima = metade.lado === "cima";
    const dx = (cima ? -10 : 12) * abertura;
    const dy = (cima ? -82 : 78) * abertura * multiplicador;
    const giro = (cima ? -2.6 : 2.1) * abertura;
    metade.grupo.setAttribute(
      "transform",
      `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${giro.toFixed(3)} ${CENTRO_X} ${CENTRO_Y})`,
    );
    metade.sombra.setAttribute("stroke-opacity", (0.55 * Math.min(1, abertura * 3)).toFixed(3));

    const larguras = larguraDasFibras(linha.length, abertura, cima ? 5 : 8);
    const borda = linha.map(([x, y], i) => [x, y + (cima ? -larguras[i] : larguras[i])]);
    metade.nucleo.setAttribute("d", caminho(linha.concat(borda.reverse())));

    dobras[metade.lado].forEach(([centro, meiaLargura, profundidade], i) => {
      const trecho = linha.filter(([x]) => Math.abs(x - centro) <= meiaLargura);
      const volta = trecho.map(([x, y]) => {
        const s = Math.cos(((x - centro) / meiaLargura) * (Math.PI / 2));
        return [
          x + (cima ? 6 : -6) * s * abertura,
          y + (cima ? 1 : -1) * profundidade * s * s * Math.min(1, abertura * 2.5),
        ];
      });
      metade.dobrasDoLado[i].setAttribute("d", caminho(trecho.concat(volta.reverse())));
    });
  }

  function alvoDaRolagem() {
    const caixa = secaoRasgo.getBoundingClientRect();
    const percurso = secaoRasgo.offsetHeight - palco.offsetHeight;
    if (percurso <= 0) return caixa.top <= 0 ? 1 : 0;
    return limitar(-caixa.top / percurso);
  }

  function quadro(agora) {
    quadroPendente = 0;
    if (!visivel) return;
    const semMovimento = reduzir.matches;
    const alvo = alvoDaRolagem();
    progresso = semMovimento ? (alvo > 0.3 ? 1 : 0) : progresso + (alvo - progresso) * 0.14;
    if (Math.abs(alvo - progresso) < 0.0005) progresso = alvo;

    const racha = suavizar(0.03, 0.2, progresso);
    const abertura = suavizar(0.18, 0.62, progresso);
    const subida = suavizar(0.26, 0.74, progresso);
    const despertar = suavizar(0.58, 0.88, progresso);
    const solavanco = suavizar(0.16, 0.22, progresso) * (1 - suavizar(0.26, 0.36, progresso));

    const caixaPalco = palco.getBoundingClientRect();
    const unidadesVisiveis = (caixaPalco.height * LARGURA_QUADRO) / caixaPalco.width;
    const multiplicador = Math.min(Math.max((unidadesVisiveis / ALTURA_QUADRO) * 0.75, 1), 4);

    let desejado = olharSolto;
    if (ponteiro.ativo) {
      desejado = [
        Math.max(
          -1,
          Math.min(
            1,
            (ponteiro.x - caixaPalco.left - caixaPalco.width / 2) / (caixaPalco.width * 0.35),
          ),
        ),
        Math.max(
          -1,
          Math.min(
            1,
            (ponteiro.y - caixaPalco.top - caixaPalco.height / 2) / (caixaPalco.height * 0.35),
          ),
        ),
      ];
    } else if (agora > proximoOlhar && !semMovimento) {
      const sortear = sorteador(Math.floor(agora));
      olharSolto = [(sortear() - 0.5) * 1.4, (sortear() - 0.5) * 0.8];
      proximoOlhar = agora + 1400 + sortear() * 1800;
    }
    olhar = [
      olhar[0] + (desejado[0] - olhar[0]) * 0.14,
      olhar[1] + (desejado[1] - olhar[1]) * 0.14,
    ];

    const abrirOlhos = semMovimento ? despertar : ultrapassar(despertar);
    const tremido = semMovimento ? 0 : Math.sin(progresso * 900) * 6 * solavanco;
    tremor.setAttribute(
      "transform",
      `translate(${tremido.toFixed(2)} ${(tremido * 0.4).toFixed(2)})`,
    );

    const aberto = abertura > 0;
    fera.style.display = aberto ? "" : "none";
    folhaInteira.style.display = aberto ? "none" : "";
    for (const metade of metades) metade.grupo.style.display = aberto ? "" : "none";

    if (aberto) {
      const deslocamento = (1 - subida) * 150 * multiplicador;
      const escala = 1.12 - 0.06 * subida;
      fera.setAttribute(
        "transform",
        `translate(${CENTRO_X} ${(CENTRO_Y + deslocamento).toFixed(2)}) scale(${escala.toFixed(4)})`,
      );
      foto.style.opacity = limitar(abrirOlhos).toFixed(3);
      foto.setAttribute(
        "transform",
        `translate(${(olhar[0] * 10).toFixed(2)} ${(olhar[1] * 6).toFixed(2)})`,
      );
      for (const metade of metades) desenharMetade(metade, abertura, multiplicador);
    }

    const alcance = racha * 620;
    if (racha > 0 && abertura < 0.15) {
      const trecho = linha.filter(([x]) => Math.abs(x - CENTRO_X) <= alcance);
      rachadura.setAttribute("d", trecho.length > 1 ? caminho(trecho, false) : "");
      rachadura.style.opacity = (1 - abertura / 0.15).toFixed(3);
    } else {
      rachadura.setAttribute("d", "");
    }

    dica.style.opacity = Math.max(0, 0.8 - racha * 3).toFixed(3);
    quadroPendente = requestAnimationFrame(quadro);
  }

  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel && !quadroPendente) quadroPendente = requestAnimationFrame(quadro);
  }).observe(secaoRasgo);

  palco.addEventListener("pointermove", (evento) => {
    ponteiro.ativo = true;
    ponteiro.x = evento.clientX;
    ponteiro.y = evento.clientY;
  });
  palco.addEventListener("pointerleave", () => {
    ponteiro.ativo = false;
  });
}
