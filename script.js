
/* ===== CONFIGURAÇÃO ===== */

// Coloque seu WhatsApp com DDI + DDD, somente números.
const WHATSAPP_NUMERO = "55SEUNUMEROAQUI";

const WHATSAPP_MENSAGEM =
  "Oi! Vi sua surpresa e adorei 😊 Vamos marcar esse encontro?";

/* ======================= */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* REVELAÇÕES AO ROLAR */

const elementos = $$(".rev");

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("on");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elementos.forEach(el => io.observe(el));
} else {
  elementos.forEach(el => el.classList.add("on"));
}

/* ROLAGEM SUAVE */

function rolarPara(elemento) {
  if (!elemento) return;

  elemento.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "center"
  });
}

$$("[data-go]").forEach(botao => {
  botao.addEventListener("click", () => {
    const destino = document.getElementById(botao.dataset.go);
    rolarPara(destino);
  });
});

/* MENSAGENS ESCONDIDAS */

function abrir(id, ...outros) {
  outros.forEach(seletor => {
    $(seletor)?.classList.remove("on");
  });

  const elemento = $(id);
  if (!elemento) return;

  elemento.classList.add("on");

  setTimeout(() => rolarPara(elemento), 250);
  burst();
}

$("#btnQuimica")?.addEventListener("click", () => {
  abrir("#msgQuimica");
});

$("#btnConvite")?.addEventListener("click", () => {
  abrir("#msgConvite");
});

$$("[data-resp]").forEach(botao => {
  botao.addEventListener("click", () => {
    if (botao.dataset.resp === "a") {
      abrir("#respA", "#respB");
    } else {
      abrir("#respB", "#respA");
    }
  });
});

/* CARDS CLICÁVEIS */

$$(".card").forEach(card => {
  card.addEventListener("click", () => {
    const aberto = card.classList.toggle("open");
    card.setAttribute("aria-expanded", String(aberto));
  });
});

/* WHATSAPP */

const btnZap = $("#btnZap");

if (btnZap) {
  const numeroValido = /^\d{10,15}$/.test(WHATSAPP_NUMERO);

  if (numeroValido) {
    btnZap.href =
      `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;

    btnZap.target = "_blank";
    btnZap.rel = "noopener noreferrer";
  } else {
    btnZap.href = "#";
    btnZap.addEventListener("click", event => {
      event.preventDefault();
      alert("Configure seu número de WhatsApp no arquivo script.js.");
    });
  }
}

/* EFEITOS VISUAIS */

const cv = $("#fx");
const cx = cv?.getContext("2d");

let W = 0;
let H = 0;
let ps = [];
let animationId = null;

const movimentoReduzido =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function novo(coracao = false, y) {
  return {
    x: Math.random() * W,
    y: y ?? Math.random() * H,
    r: coracao ? 8 + Math.random() * 8 : Math.random() * 1.6 + 0.3,
    v: coracao ? 0.25 + Math.random() * 0.3 : 0.05 + Math.random() * 0.15,
    a: Math.random() * Math.PI * 2,
    h: coracao
  };
}

function resize() {
  if (!cv || !cx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  W = window.innerWidth;
  H = window.innerHeight;

  cv.width = W * dpr;
  cv.height = H * dpr;
  cv.style.width = W + "px";
  cv.style.height = H + "px";

  cx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ps = Array.from(
    { length: Math.min(70, Math.floor(W / 12)) },
    (_, i) => novo(i % 9 === 0)
  );
}

function loop() {
  if (!cx || document.hidden || movimentoReduzido) {
    animationId = null;
    return;
  }

  cx.clearRect(0, 0, W, H);

  for (const p of ps) {
    p.y -= p.v;
    p.a += 0.02;

    if (p.y < -20) {
      Object.assign(p, novo(p.h, H + 20));
    }

    const opacidade = p.h
      ? 0.18
      : 0.35 + Math.sin(p.a) * 0.3;

    if (p.h) {
      cx.font = p.r + "px serif";
      cx.fillStyle = `rgba(190,40,70,${opacidade})`;
      cx.fillText("♥", p.x, p.y);
    } else {
      cx.fillStyle = `rgba(243,220,138,${Math.max(opacidade, 0)})`;
      cx.beginPath();
      cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      cx.fill();
    }
  }

  animationId = requestAnimationFrame(loop);
}

function iniciarAnimacao() {
  if (!animationId && !document.hidden && !movimentoReduzido) {
    animationId = requestAnimationFrame(loop);
  }
}

function burst() {
  if (!cx || movimentoReduzido) return;

  for (let i = 0; i < 8; i++) {
    const p = novo(true, H * 0.6 + Math.random() * 100);
    p.v = 1 + Math.random() * 1.5;
    ps.push(p);
  }

  if (ps.length > 100) {
    ps.splice(70, ps.length - 70);
  }
}

window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (animationId) cancelAnimationFrame(animationId);
    animationId = null;
  } else {
    iniciarAnimacao();
  }
});

resize();
iniciarAnimacao();

/* MÚSICA */

const btn = $("#btnMusica");
const box = $(".music");
const vol = $("#vol");

let audio = null;
let ctx = null;
let master = null;
let timer = null;
let tocando = false;
let modo = null;

const acordes = [
  [220, 261.6, 329.6],
  [174.6, 220, 261.6],
  [261.6, 329.6, 392],
  [196, 246.9, 293.7]
];

function atualizarBotao() {
  if (!btn || !box) return;

  box.classList.toggle("tocando", tocando);
  btn.setAttribute(
    "aria-label",
    tocando ? "Desativar música" : "Ativar música"
  );

  btn.setAttribute("aria-pressed", String(tocando));
}

async function sintetizar() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    throw new Error("Áudio não disponível neste navegador.");
  }

  ctx = ctx || new AudioContext();

  if (!master) {
    master = ctx.createGain();
    master.connect(ctx.destination);
  }

  master.gain.value = Number(vol?.value ?? 40) / 100 * 0.25;

  await ctx.resume();

  clearInterval(timer);

  let i = 0;

  const toca = () => {
    acordes[i++ % acordes.length].forEach(f => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime;

      o.type = "triangle";
      o.frequency.value = f;

      o.connect(g);
      g.connect(master);

      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.35, t + 2);
      g.gain.linearRampToValueAtTime(0, t + 6.5);

      o.start(t);
      o.stop(t + 7);
    });
  };

  toca();
  timer = setInterval(toca, 5500);
  modo = "synth";
}

async function ligar() {
  if (!btn) return;

  try {
    if (!audio) {
      audio = new Audio("assets/musica.mp3");
      audio.loop = true;
      audio.preload = "auto";
    }

    audio.volume = Number(vol?.value ?? 40) / 100;

    await audio.play();
    modo = "mp3";

  } catch (erro) {
    try {
      if (audio) audio.pause();
      await sintetizar();
    } catch (erroAudio) {
      alert("Não foi possível ativar a música neste navegador.");
      return;
    }
  }

  tocando = true;
  atualizarBotao();
}

function desligar() {
  if (modo === "mp3" && audio) {
    audio.pause();
  }

  if (modo === "synth") {
    clearInterval(timer);
    if (ctx) ctx.suspend();
  }

  tocando = false;
  atualizarBotao();
}

btn?.addEventListener("click", () => {
  if (tocando) {
    desligar();
  } else {
    ligar();
  }
});

vol?.addEventListener("input", () => {
  const valor = Number(vol.value) / 100;

  if (audio) audio.volume = valor;
  if (master) master.gain.value = valor * 0.25;
});
