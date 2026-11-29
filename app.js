// Calendrier de l'Avent — repose sur Alpine.js
//
// Personnalisez le tableau CONTENUS ci-dessous : une entrée par jour (1 à 24),
// de type "texte" ou "photo" (src relative ou URL, + alt descriptif).
// Pour tester avant décembre : ouvrez la page avec ?jour=12 par exemple.

const CONTENUS = {
  1: { 
    type: "photo",
    src: "./1.jpg",
    alt: "1er décembre",
  },
  2: {
    type: "photo",
    src: "./2.jpg",
    alt: "2 décembre",
  },
  3: {
    type: "photo",
    src: "./3.jpg",
    alt: "3 décembre",
  },
  4: {
    type: "photo",
    src: "./4.jpg",
    alt: "4 décembre",
  },
  5: {
    type: "photo",
    src: "./5.jpg",
    alt: "5 décembre",
  },
  6: {
    type: "photo",
    src: "./6.jpg",
    alt: "6 décembre",
  },
  7: {
    type: "photo",
    src: "./7.jpg",
    alt: "7 décembre",
  },
  8: {
    type: "photo",
    src: "./8.jpg",
    alt: "8 décembre",
  },
  9: {
    type: "photo",
    src: "./9.jpg",
    alt: "9 décembre",
  },
  10: {
    type: "photo",
    src: "./10.jpg",
    alt: "10 décembre",
  },
  11: {
    type: "photo",
    src: "./11.jpg",
    alt: "11 décembre",
  },
  12: {
  type: "photo",
    src: "./12.jpg",
    alt: "12 décembre",
  },
  13: {
    type: "photo",
    src: "./13.jpg",
    alt: "13 décembre",
  },
  14: {
    type: "photo",
    src: "./14.jpg",
    alt: "14 décembre",
  },
  15: {
    type: "photo",
    src: "./15.jpg",
    alt: "15 décembre",
  },
  16: {
    type: "photo",
    src: "./16.jpg",
    alt: "16 décembre",
  },
  17: {
    type: "photo",
    src: "./17.jpg",
    alt: "17 décembre",
  },
  18: {
    type: "photo",
    src: "./18.jpg",
    alt: "18 décembre",
  },
  19: {
    type: "photo",
    src: "./19.jpg",
    alt: "19 décembre",
  },
  20: {
    type: "photo",
    src: "./20.jpg",
    alt: "20 décembre",
  },
  21: {
    type: "photo",
    src: "./21.jpg",
    alt: "21 décembre",
  },
  22: {
    type: "photo",
    src: "./22.jpg",
    alt: "22 décembre",
  },
  23: {
    type: "photo",
    src: "./23.jpg",
    alt: "23 décembre",
  },
  24: {
     type: "texte", 
     texte: "✨ Joyeux Noël ! ✨" 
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
