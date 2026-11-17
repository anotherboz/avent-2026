// Calendrier de l'Avent — repose sur Alpine.js
//
// Personnalisez le tableau CONTENUS ci-dessous : une entrée par jour (1 à 24),
// de type "texte" ou "photo" (src relative ou URL, + alt descriptif).
// Pour tester avant décembre : ouvrez la page avec ?jour=12 par exemple.

const CONTENUS = {
  1: { type: "texte", texte: "Bienvenue dans le calendrier de l’équipe ! 🎉" },
  2: {
    type: "photo",
    src: "https://picsum.photos/seed/avent2/600/600",
    alt: "Photo surprise du jour 2",
  },
  3: {
    type: "texte",
    texte:
      "Fun fact : le premier bug informatique était un vrai papillon de nuit. 🦋",
  },
  4: {
    type: "photo",
    src: "https://picsum.photos/seed/avent4/600/600",
    alt: "Photo surprise du jour 4",
  },
  5: {
    type: "texte",
    texte: "Pause café offerte par… celui qui lit ceci en premier ! ☕",
  },
  6: {
    type: "photo",
    src: "https://picsum.photos/seed/avent6/600/600",
    alt: "Photo surprise du jour 6",
  },
  7: { type: "texte", texte: "Merci pour votre bonne humeur quotidienne. 💙" },
  8: {
    type: "photo",
    src: "https://picsum.photos/seed/avent8/600/600",
    alt: "Photo surprise du jour 8",
  },
  9: {
    type: "texte",
    texte: "Devinette : qu’est-ce qui est petit et marron ? … Un marron. 🌰",
  },
  10: {
    type: "photo",
    src: "https://picsum.photos/seed/avent10/600/600",
    alt: "Photo surprise du jour 10",
  },
  11: { type: "texte", texte: "Déjà 11 décembre ! Pensez à vous étirer. 🧘" },
  12: {
    type: "photo",
    src: "https://picsum.photos/seed/avent12/600/600",
    alt: "Photo surprise du jour 12",
  },
  13: { type: "texte", texte: "Mi-parcours ! Vous êtes une super équipe. 🚀" },
  14: {
    type: "photo",
    src: "https://picsum.photos/seed/avent14/600/600",
    alt: "Photo surprise du jour 14",
  },
  15: {
    type: "texte",
    texte: "Citation du jour : « Ça marche sur ma machine. » — Tout le monde",
  },
  16: {
    type: "photo",
    src: "https://picsum.photos/seed/avent16/600/600",
    alt: "Photo surprise du jour 16",
  },
  17: {
    type: "texte",
    texte: "Aujourd’hui, complimentez un·e collègue au hasard. 😊",
  },
  18: {
    type: "photo",
    src: "https://picsum.photos/seed/avent18/600/600",
    alt: "Photo surprise du jour 18",
  },
  19: { type: "texte", texte: "Plus qu’une semaine avant Noël ! 🎅" },
  20: {
    type: "photo",
    src: "https://picsum.photos/seed/avent20/600/600",
    alt: "Photo surprise du jour 20",
  },
  21: {
    type: "texte",
    texte:
      "C’est l’hiver ! Jour le plus court, chocolat chaud le plus long. ☃️",
  },
  22: {
    type: "photo",
    src: "https://picsum.photos/seed/avent22/600/600",
    alt: "Photo surprise du jour 22",
  },
  23: { type: "texte", texte: "Demain c’est le réveillon… tenez bon ! ✨" },
  24: {
    type: "photo",
    src: "https://picsum.photos/seed/avent24/600/600",
    alt: "Photo surprise du jour 24",
  },
};

// Mélange déterministe (générateur pseudo-aléatoire à graine fixe) :
// l'ordre des cases est aléatoire mais identique à chaque chargement.
function melangeFixe(tableau, graine = 20251224) {
  const rand = (() => {
    let s = graine;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();
  const copie = [...tableau];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

document.addEventListener("alpine:init", () => {
  Alpine.data("calendrier", () => ({
    contenus: CONTENUS,
    joursMelanges: melangeFixe(Array.from({ length: 24 }, (_, i) => i + 1)),
    jourCourant: 0,
    estDecembre: false,
    ouverts: JSON.parse(localStorage.getItem("avent-ouverts") ?? "[]"),
    jourZoom: null,

    init() {
      const maintenant = new Date();
      const jourTest = new URLSearchParams(location.search).get("jour");
      if (jourTest) {
        this.estDecembre = true;
        this.jourCourant = Math.min(
          24,
          Math.max(1, parseInt(jourTest, 10) || 1),
        );
      } else {
        this.estDecembre = maintenant.getMonth() === 11; // décembre
        this.jourCourant = this.estDecembre
          ? Math.min(24, maintenant.getDate())
          : 0;
      }
    },

    estOuvrable(jour) {
      return this.estDecembre && jour <= this.jourCourant;
    },

    estOuverte(jour) {
      // Les jours passés sont déjà ouverts ; celle du jour reste à trouver.
      return (
        (this.estDecembre && jour < this.jourCourant) ||
        this.ouverts.includes(jour)
      );
    },

    ouvrir(jour) {
      if (!this.estOuvrable(jour)) return;
      if (this.estOuverte(jour)) {
        // Déjà ouverte : on affiche le contenu en grand
        this.jourZoom = jour;
        this.$refs.zoom.showModal();
        return;
      }
      this.ouverts.push(jour);
      localStorage.setItem("avent-ouverts", JSON.stringify(this.ouverts));
      if (jour === this.jourCourant) this.lancerConfettis();
    },

    fermerSiBackdrop(event) {
      if (event.target === this.$refs.zoom) this.$refs.zoom.close();
    },

    lancerConfettis() {
      lancerConfettis();
    },
  }));
});

// ---- Confettis (canvas plein écran, sans dépendance) ----

const canvas = document.getElementById("confettis");
const ctx = canvas.getContext("2d");
const COULEURS = [
  "#e63946",
  "#f4a261",
  "#2a9d8f",
  "#e9c46a",
  "#90be6d",
  "#f72585",
  "#4cc9f0",
];
let particules = [];
let animationEnCours = false;

function lancerConfettis() {
  // Pas de pluie de confettis pour qui préfère limiter les animations
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  canvas.width = innerWidth;
  canvas.height = innerHeight;

  for (let i = 0; i < 150; i++) {
    particules.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3,
      taille: 5 + Math.random() * 6,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.2,
      couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
    });
  }

  if (!animationEnCours) {
    animationEnCours = true;
    requestAnimationFrame(animerConfettis);
  }
}

function animerConfettis() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particules = particules.filter((p) => p.y < canvas.height + 20);
  for (const p of particules) {
    p.x += p.vx + Math.sin(p.angle) * 0.8;
    p.y += p.vy;
    p.angle += p.vAngle;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.couleur;
    ctx.fillRect(-p.taille / 2, -p.taille / 4, p.taille, p.taille / 2);
    ctx.restore();
  }

  if (particules.length > 0) {
    requestAnimationFrame(animerConfettis);
  } else {
    animationEnCours = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}
