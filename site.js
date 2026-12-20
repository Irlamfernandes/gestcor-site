/* GestCor · as demonstrações da página. Nada sai do navegador: é tudo de mentira, para experimentar. */
{
  const $ = (id) => document.getElementById(id);
  const parado = matchMedia('(prefers-reduced-motion: reduce)');
  const reais = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const desenho = (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 80 100');
    uso.setAttribute('href', `#p-${id}`);
    svg.append(uso);
    return svg;
  };
  const criar = (tag, texto = '', classe = '') => {
    const elemento = document.createElement(tag);
    elemento.textContent = texto;
    elemento.className = classe;
    return elemento;
  };
  const PRODUTOS = [
    { id: 'cafe', nome: 'Café 500 g', preco: 1890, categoria: 'Mercearia' },
    { id: 'leite', nome: 'Leite 1 L', preco: 579, categoria: 'Laticínios' },
    { id: 'pao', nome: 'Pão caseiro', preco: 990, categoria: 'Padaria' },
    { id: 'refri', nome: 'Refrigerante 2 L', preco: 999, categoria: 'Bebidas' },
    { id: 'sabao', nome: 'Sabão em pó 1 kg', preco: 1490, categoria: 'Limpeza' },
    { id: 'bolo', nome: 'Bolo de cenoura', preco: 650, categoria: 'Padaria', esgotado: true },
  ];

  /* ---- O dia passa conforme a página rola ---- */
  const astro = document.querySelector('.astro');
  const cenas = [...document.querySelectorAll('[data-hora]')];
  let marcado = false;
  const passarODia = () => {
    marcado = false;
    const olhar = innerHeight * 0.45;
    let hora = Number(cenas[0].dataset.hora); // anda sem parar: leva o sol
    let naCena = hora; // a hora escrita na cena: é a que o topo mostra
    cenas.forEach((cena, i) => {
      const caixa = cena.getBoundingClientRect();
      const aqui = Number(cena.dataset.hora);
      const proxima = Number(cenas[i + 1]?.dataset.hora ?? aqui);
      if (caixa.top > olhar) return;
      naCena = aqui;
      hora = aqui + (proxima - aqui) * Math.min(1, (olhar - caixa.top) / caixa.height);
    });
    if (scrollY < 10) hora = Number(cenas[0].dataset.hora);
    document.querySelector('.ceu').classList.toggle('acabou', cenas.at(-1).getBoundingClientRect().bottom < olhar);
    astro.style.setProperty('--dia', (hora - 450) / 750);
    astro.classList.toggle('lua', hora > 1085);
    astro.querySelector('b').textContent = `São ${Math.floor(naCena / 60)}:${String(naCena % 60).padStart(2, '0')} na loja`;
  };
  const agendar = () => { if (!marcado) { marcado = true; requestAnimationFrame(passarODia); } };
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar);
  passarODia();

  /* ---- A venda no balcão ---- */
  const carrinho = new Map();
  let mexeu = false;
  const somar = () => [...carrinho].reduce((total, [produto, quantos]) => total + produto.preco * quantos, 0);
  const mostrarCarrinho = () => {
    $('carrinho').replaceChildren(...[...carrinho].map(([produto, quantos]) => {
      const linha = criar('li');
      const nome = criar('span', produto.nome);
      nome.append(criar('small', `${quantos} × ${reais(produto.preco)}`));
      linha.append(desenho(produto.id), nome, criar('b', reais(produto.preco * quantos)));
      return linha;
    }));
    $('vazio').hidden = carrinho.size > 0;
    $('total').textContent = reais(somar());
    $('finalizar').disabled = carrinho.size === 0;
  };
  const voar = (botao, produto) => {
    if (parado.matches) return Promise.resolve();
    const de = botao.querySelector('svg').getBoundingClientRect();
    const para = $('caixa').getBoundingClientRect();
    const copia = desenho(produto.id);
    copia.classList.add('voando');
    Object.assign(copia.style, { left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px` });
    document.body.append(copia);
    const x = para.left + para.width / 2 - de.left - de.width / 2;
    const y = para.top + para.height * 0.4 - de.top - de.height / 2;
    return copia.animate([
      { transform: 'none' },
      { transform: `translate(${x * 0.5}px, ${Math.min(0, y) - 70}px) rotate(12deg)`, offset: 0.5 },
      { transform: `translate(${x}px, ${y}px) scale(.35) rotate(24deg)` },
    ], { duration: 520, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => copia.remove());
  };
  const porNaVenda = async (produto, botao) => {
    $('cupom').hidden = true;
    await voar(botao, produto);
    carrinho.set(produto, (carrinho.get(produto) ?? 0) + 1);
    mostrarCarrinho();
  };
  const botoes = PRODUTOS.map((produto) => {
    const botao = criar('button', '', 'produto');
    const etiqueta = criar('span', produto.nome);
    botao.type = 'button';
    etiqueta.append(document.createElement('br'), criar('b', reais(produto.preco)));
    botao.append(desenho(produto.id), etiqueta);
    botao.addEventListener('click', () => { mexeu = true; porNaVenda(produto, botao); });
    return botao;
  });
  $('prateleiras').append(...botoes);
  $('finalizar').addEventListener('click', () => {
    mexeu = true;
    $('cupom-itens').replaceChildren(...[...carrinho].map(([produto, quantos]) => {
      const linha = criar('li');
      linha.append(criar('span', `${quantos}× ${produto.nome}`), criar('span', reais(produto.preco * quantos)));
      return linha;
    }));
    $('cupom-total').textContent = reais(somar());
    $('cupom').hidden = false;
    carrinho.clear();
    mostrarCarrinho();
    $('outra').focus({ preventScroll: true });
  });
  $('outra').addEventListener('click', () => { $('cupom').hidden = true; botoes[0].focus({ preventScroll: true }); });
  carrinho.set(PRODUTOS[2], 1);
  mostrarCarrinho();
  // Uma amostra curta de como funciona; para assim que a pessoa mexe.
  if (!parado.matches) [0, 1].forEach((i) => setTimeout(() => { if (!mexeu && scrollY < 200) porNaVenda(PRODUTOS[i], botoes[i]); }, 1300 + i * 1300));

  /* ---- A internet cai ---- */
  const vendas = [{ hora: '9:32', valor: 2380 }, { hora: '9:36', valor: 1149 }];
  const VALORES = [1890, 3247, 579, 4130, 990];
  let ligada = true;
  let minuto = 40;
  const mostrarVendas = () => {
    $('vendas').replaceChildren(...vendas.slice(-4).map((venda) => {
      const linha = criar('li', '', venda.guardada ? 'guardada' : '');
      linha.append(criar('b', venda.hora), criar('span', reais(venda.valor)), criar('em', venda.guardada ? 'Guardada' : 'Enviada'));
      return linha;
    }));
  };
  const enviarGuardadas = () => {
    const venda = vendas.find((v) => v.guardada);
    if (!ligada || !venda) return;
    venda.guardada = false;
    mostrarVendas();
    setTimeout(enviarGuardadas, 600);
  };
  $('internet').addEventListener('click', () => {
    ligada = !ligada;
    $('internet').setAttribute('aria-checked', String(ligada));
    $('internet-texto').textContent = ligada ? 'Internet ligada' : 'A internet caiu';
    $('rede').classList.toggle('caiu', !ligada);
    $('faixa').hidden = ligada;
    if (ligada) setTimeout(enviarGuardadas, 600);
  });
  $('vender').addEventListener('click', () => {
    minuto += 1;
    vendas.push({ hora: `9:${minuto % 60 < 10 ? '0' : ''}${minuto % 60}`, valor: VALORES[vendas.length % VALORES.length], guardada: !ligada });
    mostrarVendas();
  });
  mostrarVendas();

  /* ---- Caderno x caderneta ---- */
  $('divisor').addEventListener('input', () => $('comparar').style.setProperty('--x', `${$('divisor').value}%`));

  /* ---- Olhinho ---- */
  const segredos = [...document.querySelectorAll('[data-segredo]')];
  const ABERTO = 'M8 60Q100-18 192 60Q100 138 8 60Z';
  const FECHADO = 'M8 60Q100 112 192 60Q100 114 8 60Z';
  const mostrarSegredos = (fechado) => {
    segredos.forEach((celula) => {
      celula.textContent = fechado ? '••••••' : celula.dataset.segredo;
      celula.classList.toggle('escondido', fechado);
    });
    $('olho').setAttribute('aria-pressed', String(fechado));
    $('olho-texto').textContent = fechado ? 'Mostrar' : 'Esconder';
    ['abertura', 'contorno'].forEach((id) => $(id).setAttribute('d', fechado ? FECHADO : ABERTO));
  };
  $('olho').addEventListener('click', () => mostrarSegredos($('olho').getAttribute('aria-pressed') !== 'true'));
  addEventListener('pointermove', (evento) => {
    const caixa = $('olho').getBoundingClientRect();
    if (parado.matches || caixa.bottom < 0 || caixa.top > innerHeight) return;
    const dx = evento.clientX - caixa.left - 100;
    const dy = evento.clientY - caixa.top - 60;
    const longe = Math.hypot(dx, dy) || 1;
    $('iris').style.transform = `translate(${(dx / longe) * 34}px, ${(dy / longe) * 14}px)`;
  }, { passive: true });
  mostrarSegredos(false);

  /* ---- Lembrete pelo WhatsApp ---- */
  $('lembrete').classList.add('rascunho');
  $('enviar').addEventListener('click', () => {
    $('enviar').disabled = true;
    $('lembrete').classList.remove('rascunho');
    $('tiques').textContent = '✓ enviada';
    setTimeout(() => { $('tiques').textContent = '✓✓ lida'; $('lembrete').querySelector('.hora').classList.add('lido'); }, 900);
    setTimeout(() => { $('resposta').hidden = false; }, 1900);
  });

  /* ---- Catálogo online ---- */
  const mostrarCatalogo = () => {
    $('catalogo').replaceChildren(...PRODUTOS.filter((p) => $('op-esgotado').checked || !p.esgotado).map((produto) => {
      const item = criar('li', '', produto.esgotado ? 'esgotado' : '');
      item.append(desenho(produto.id), criar('span', produto.nome));
      if ($('op-categoria').checked) item.append(criar('small', produto.categoria));
      if ($('op-preco').checked) item.append(criar('b', reais(produto.preco)));
      if (produto.esgotado) item.append(criar('small', 'Esgotado'));
      return item;
    }));
  };
  ['op-preco', 'op-esgotado', 'op-categoria'].forEach((id) => $(id).addEventListener('change', mostrarCatalogo));
  mostrarCatalogo();

  /* ---- Resultado do mês ---- */
  document.querySelectorAll('[data-barra]').forEach((linha) => {
    linha.style.setProperty('--barra', `${linha.dataset.barra}%`);
    linha.style.setProperty('--inicio', `${linha.dataset.inicio}%`);
  });
  // As barras crescem e a porta baixa quando aparecem, uma vez só.
  const quandoAparecer = new IntersectionObserver((entradas) => entradas.filter((e) => e.isIntersecting).forEach(({ target }) => {
    target.classList.add('toca');
    quandoAparecer.unobserve(target);
  }), { threshold: 0.3 });
  ['resultado', 'fachada'].forEach((id) => quandoAparecer.observe($(id)));

  /* ---- Vídeo: toca quando aparece e para quando sai; se a pessoa pausar, fica pausado ---- */
  let saiu = false;
  let pausado = false;
  $('video').addEventListener('pause', () => { if (!saiu) pausado = true; });
  $('video').addEventListener('play', () => { pausado = false; });
  const verVideo = new IntersectionObserver(([entrada]) => {
    saiu = !entrada.isIntersecting;
    if (saiu) $('video').pause();
    else if (!pausado && !parado.matches) $('video').play().catch(() => {}); // sem permissão de tocar sozinho, fica a capa
  }, { threshold: 0.4 });
  verVideo.observe($('video'));

  /* ---- Telas ---- */
  const rolar = (para) => $('trilho').scrollBy({ left: para * 272 * 2, behavior: parado.matches ? 'auto' : 'smooth' });
  $('antes').addEventListener('click', () => rolar(-1));
  $('depois').addEventListener('click', () => rolar(1));
}
