/* Quiz CBJR — posição do jogador no ranking (regra única).
   Usado por index.html, perfil.html e curiosidades.html para mostrar a MESMA
   posição da página ranking.html: vale só a melhor pontuação de cada jogador em
   cada modo (Quiz, Rádio, Letras). Se mudar a regra em ranking.html
   (dedupeRankingData / detectGameMode), mude aqui também. */
(function () {
  const texto = v => String(v ?? '').trim();
  const minusculo = v => texto(v).toLowerCase();

  function modo(d) {
    const origem = minusculo(d.source || d.gameSource || d.origin);
    const tipo = minusculo(d.gameMode || d.mode || d.tipo);
    for (const [trecho, nome] of [['radio', 'radio'], ['letra', 'letras'], ['quiz', 'quiz']]) {
      if (origem.includes(trecho) || tipo.includes(trecho)) return nome;
    }
    return tipo || 'quiz';
  }

  function data(d) {
    const v = d.createdAt || d.date || d.data || d.timestamp || d.playedAt;
    if (!v) return Date.now();
    if (typeof v === 'number') return v;
    if (typeof v === 'string') return Date.parse(v) || Date.now();
    if (typeof v.toMillis === 'function') return v.toMillis();
    return v.seconds ? v.seconds * 1000 : Date.now();
  }

  // registros: lista de objetos da coleção "ranking". Devolve 1, 2, 3... ou 0 se não está no ranking.
  window.CBJRPosicaoRanking = function (registros, user) {
    const melhores = new Map();
    registros.forEach(bruto => {
      const d = bruto || {};
      const e = {
        uid: texto(d.uid),
        email: minusculo(d.email || d.userEmail),
        nome: minusculo(d.name || d.playerName || d.nome || d.jogador || 'Ouvinte CBJR'),
        pontos: Number(d.score || d.pontos || d.points || d.pontuacao) || 0,
        charlibriano: Number(d.charlibriano) || 0,
        em: data(d)
      };
      const chave = (e.uid ? 'uid:' + e.uid : 'nome:' + e.nome) + '|' + modo(d);
      const atual = melhores.get(chave);
      const recorde = Math.max(e.charlibriano, atual?.charlibriano || 0);
      if (!atual || e.pontos > atual.pontos || (e.pontos === atual.pontos && e.em > atual.em)) melhores.set(chave, e);
      melhores.get(chave).charlibriano = recorde;
    });
    const lista = [...melhores.values()].sort((a, b) => (b.pontos - a.pontos) || (b.charlibriano - a.charlibriano) || (b.em - a.em));

    const uid = texto(user?.uid), email = minusculo(user?.email), nome = minusculo(user?.displayName);
    let i = lista.findIndex(e => (uid && e.uid === uid) || (email && e.email === email));
    // Registros antigos não têm conta ligada: só esses podem ser reconhecidos pelo nome completo.
    if (i < 0 && nome) i = lista.findIndex(e => !e.uid && e.nome === nome);
    return i + 1;
  };
})();
