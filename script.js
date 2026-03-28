'use strict';

let livros = [];
let proximoId = 1;

function formatarDataHora() {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function saudacao() {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return 'Bom dia';
  if (h >= 12 && h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function gerarId() {
  return proximoId++;
}

function iniciarRelogio() {
  const el = document.getElementById('relogio');
  if (!el) return;
  const tick = () => { el.textContent = formatarDataHora(); };
  tick();
  setInterval(tick, 1000);
}

function exibirBoasVindas() {
  const el = document.getElementById('boas-vindas');
  if (!el) return;
  el.textContent = `${saudacao()}! Seja Bem-Vindo(a)`;
}

function exibirFeedback(msg, tipo) {
  const el = document.getElementById('feedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `feedback feedback--${tipo}`;
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.hidden = true;
    el.className = 'feedback js-only';
  }, 4000);
}

function atualizarContador() {
  const el = document.getElementById('contador');
  if (!el) return;
  el.textContent = `${livros.length} ${livros.length === 1 ? 'livro' : 'livros'}`;
}

function validar(d) {
  const erros = [];
  const anoAtual = new Date().getFullYear();
  if (!d.titulo.trim())  erros.push('Título é obrigatório.');
  if (!d.autor.trim())   erros.push('Autor(a) é obrigatório.');
  const n = Number(d.ano);
  if (!d.ano || isNaN(n) || n < 1 || n > anoAtual) erros.push(`Ano inválido (1–${anoAtual}).`);
  if (!d.genero) erros.push('Selecione um gênero.');
  return { valido: erros.length === 0, erros };
}

function escapar(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function criarCard(livro) {
  const art = document.createElement('article');
  art.className = 'card-livro' + (livro.favorito ? ' favorito' : '');
  art.setAttribute('role', 'listitem');
  art.dataset.id = livro.id;

  const badgeFav    = livro.favorito ? `<span class="badge-fav">★ Favorito</span>` : '';
  const badgeDisp   = livro.disponivel
    ? `<span class="badge badge--disponivel">Disponível</span>`
    : `<span class="badge badge--indisponivel">Indisponível</span>`;
  const rotuloFav   = livro.favorito ? 'Desfavoritar' : 'Favoritar';

  art.innerHTML = `
    <div class="card-top">
      <h3 class="card-titulo">${escapar(livro.titulo)}</h3>
      ${badgeFav}
    </div>
    <div class="card-meta">
      <span>${escapar(livro.autor)}</span>
      <span>${escapar(livro.ano)}</span>
      <span>${escapar(livro.genero)}</span>
    </div>
    ${badgeDisp}
    <div class="card-acoes">
      <button class="btn-acao btn-favoritar" aria-label="${rotuloFav} ${escapar(livro.titulo)}">${rotuloFav}</button>
      <button class="btn-acao btn-remover" aria-label="Remover ${escapar(livro.titulo)}">Remover</button>
    </div>
  `;

  art.querySelector('.btn-remover').addEventListener('click', () => removerLivro(livro.id));
  art.querySelector('.btn-favoritar').addEventListener('click', () => toggleFavorito(livro.id));

  return art;
}

function renderizar() {
  const container = document.getElementById('lista-livros');
  const vazio     = document.getElementById('lista-vazia');
  if (!container) return;

  Array.from(container.querySelectorAll('.card-livro')).forEach(c => c.remove());
  atualizarContador();

  if (livros.length === 0) {
    if (vazio) vazio.hidden = false;
    return;
  }

  if (vazio) vazio.hidden = true;
  livros.forEach(l => container.appendChild(criarCard(l)));
}

function removerLivro(id) {
  const idx = livros.findIndex(l => l.id === id);
  if (idx === -1) return;
  const r = livros.splice(idx, 1)[0];
  console.log('[Biblioteca] Removido:', r);
  renderizar();
  exibirFeedback(`"${r.titulo}" removido do acervo.`, 'ok');
}

function toggleFavorito(id) {
  const livro = livros.find(l => l.id === id);
  if (!livro) return;
  livro.favorito = !livro.favorito;
  console.log('[Biblioteca] Favorito atualizado:', livro);
  renderizar();
  const acao = livro.favorito ? 'adicionado aos favoritos' : 'removido dos favoritos';
  exibirFeedback(`"${livro.titulo}" ${acao}.`, 'ok');
}

function inicializarFormulario() {
  const form = document.getElementById('form-livro');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const dados = {
      titulo:     document.getElementById('titulo').value,
      autor:      document.getElementById('autor').value,
      ano:        document.getElementById('ano').value,
      genero:     document.getElementById('genero').value,
      disponivel: document.getElementById('disponivel').checked,
      favorito:   document.getElementById('favorito').checked,
    };

    const { valido, erros } = validar(dados);

    if (!valido) {
      exibirFeedback(erros.join(' '), 'erro');
      console.warn('[Biblioteca] Validação:', erros);
      return;
    }

    const livro = {
      id:         gerarId(),
      titulo:     dados.titulo.trim(),
      autor:      dados.autor.trim(),
      ano:        dados.ano.trim(),
      genero:     dados.genero,
      disponivel: dados.disponivel,
      favorito:   dados.favorito,
    };

    livros.push(livro);
    console.log('[Biblioteca] Cadastrado:', livro);
    console.log('[Biblioteca] Acervo:', livros);

    renderizar();
    exibirFeedback(`"${livro.titulo}" adicionado ao acervo.`, 'ok');
    form.reset();
    document.getElementById('titulo').focus();
  });
}

document.addEventListener('DOMContentLoaded', function () {
  iniciarRelogio();
  exibirBoasVindas();
  inicializarFormulario();
  renderizar();
});
