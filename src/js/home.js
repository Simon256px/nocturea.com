// Accueil : titre « NOCTUREA » en particules + éclipse nocturne (1er clic) + Blueprint Burst (2e clic).
import { initTitleParticles } from "/js/title-particles.js";

// Les animations d'entrée (.fade) retiennent leur état final et prendraient le dessus sur les styles inline
// posés pendant l'explosion du site : on retire la classe dès qu'elles sont finies.
for (const el of document.querySelectorAll(".fade")) {
  const done = () => el.classList.remove("fade");
  el.addEventListener("animationend", done, { once: true });
  setTimeout(done, 1600);
}

const cv = document.getElementById("title-canvas");
if (cv) initTitleParticles(cv);
