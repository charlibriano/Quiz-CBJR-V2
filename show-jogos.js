/* Rádio e Letras no celular: cada CD pinta a tela com a cor da capa, e o
   carrossel sabe qual CD está no centro. Só aparência e navegação. */
(function () {
  const P = '#0b0a08', C = '#f3ead6';
  // cor de fundo e cor da letra de cada capa (CD 1.jpeg a CD 13.jpeg)
  const CORES = { 1: ['#f0a63c', P], 2: ['#a59f8a', P], 3: ['#8a9670', P], 4: ['#f14c32', P], 5: ['#6ab1da', P], 6: ['#7e1c18', C], 7: ['#ede42a', P], 8: ['#f92e36', P], 9: ['#b9b3a6', P], 10: ['#c79a5b', P], 11: ['#f3332d', P], 12: ['#bc7c45', P], 13: ['#cf6552', P] };

  window.CBJRPintarCD = function (capa) {
    const n = /CD(?:%20|\s|\+)*(\d+)/i.exec(String(capa || ''));
    const [fundo, letra] = CORES[n ? n[1] : 1] || CORES[1];
    document.body.style.setProperty('--cd', fundo);
    document.body.style.setProperty('--cd-letra', letra);
  };

  // grade: o elemento que rola; botao: o botão grande que abre o CD do centro
  window.CBJRCarrossel = function ({ grade, item, botao, textos }) {
    if (!grade || !botao) return;
    let atual = null, primeira = true, quadro = 0;
    const itens = () => [...grade.querySelectorAll(item)];
    function centro() {
      const g = grade.getBoundingClientRect(), meio = g.left + g.width / 2;
      if (!g.width) return;
      let melhor = null, dist = Infinity;
      itens().forEach(el => { const b = el.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - meio); if (d < dist) { dist = d; melhor = el; } });
      if (!melhor) return;
      itens().forEach(el => el.classList.toggle('no-centro', el === melhor));
      atual = melhor;
      window.CBJRPintarCD(melhor.querySelector('img')?.getAttribute('src'));
      const preso = melhor.classList.contains('locked');
      botao.disabled = preso;
      botao.textContent = preso ? textos.preso : textos.livre;
    }
    const agendar = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(centro); };
    function preparar() {
      // abre no CD mais avançado que a pessoa já liberou
      const livres = itens().filter(el => !el.classList.contains('locked')), alvo = livres[livres.length - 1];
      if (primeira && alvo && grade.clientWidth) { grade.scrollLeft = alvo.offsetLeft - (grade.clientWidth - alvo.offsetWidth) / 2; primeira = false; }
      agendar();
    }
    grade.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    new MutationObserver(() => { primeira = true; preparar(); }).observe(grade, { childList: true });
    new ResizeObserver(preparar).observe(grade);
    grade.addEventListener('touchstart', () => { primeira = false; }, { passive: true });
    botao.addEventListener('click', () => atual?.click());
    preparar();
  };
})();
