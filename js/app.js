'use strict';

const canvas = document.getElementById('certificado');
const ctx = canvas.getContext('2d');
const imagemBase = new Image();
imagemBase.src = 'assets/certificado-base.png';

const campoNome = document.getElementById('nome');
const campoCpf = document.getElementById('cpf');
const campoData = document.getElementById('data');
const status = document.getElementById('status');

// Coordenadas em pixels da arte original (1536 x 1024).
// CPF: fica imediatamente depois do texto fixo "Portadora do CPF:".
// Data: fica depois do texto fixo "Natal/RN,".
const POSICOES = {
  nome: { x: 965, y: 470, largura: 965, fonte: 70 },
  cpf:  { x: 1100, y: 525, largura: 315, fonte: 36 },
  data: { x: 1210, y: 889, largura: 190, fonte: 42 }
};

function formatarCPF(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);
  return numeros
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function ajustarFonte(texto, familia, tamanhoInicial, larguraMaxima, peso = '') {
  let tamanho = tamanhoInicial;
  ctx.font = `${peso} ${tamanho}px ${familia}`.trim();

  while (ctx.measureText(texto).width > larguraMaxima && tamanho > 18) {
    tamanho -= 1;
    ctx.font = `${peso} ${tamanho}px ${familia}`.trim();
  }
  return ctx.font;
}

function desenharTexto(texto, configuracao, familia, peso = '') {
  if (!texto) return;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#100c08';
  ctx.font = ajustarFonte(
    texto,
    familia,
    configuracao.fonte,
    configuracao.largura,
    peso
  );
  ctx.fillText(texto, configuracao.x, configuracao.y);
  ctx.restore();
}

function dataBrasileira(valor) {
  if (!valor) return '';
  const [ano, mes, dia] = valor.split('-');
  return `${dia}/${mes}/${ano}`;
}

function renderizarCertificado() {
  if (!imagemBase.complete || !imagemBase.naturalWidth) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imagemBase, 0, 0, canvas.width, canvas.height);

  const nome = campoNome.value.trim();
  const cpf = campoCpf.value.trim();
  const data = dataBrasileira(campoData.value);

  // Nome manuscrito, mantendo a linha dourada original abaixo.
  desenharTexto(nome, POSICOES.nome, '"Great Vibes", "Brush Script MT", cursive');

  // CPF em fonte serifada regular e menor, alinhado à continuação do rótulo fixo.
  desenharTexto(cpf, POSICOES.cpf, 'Georgia, "Times New Roman", serif', '400');

  // Data em fonte serifada regular, centralizada sobre o espaço reservado após Natal/RN.
  desenharTexto(data, POSICOES.data, 'Georgia, "Times New Roman", serif', '400');
}

campoCpf.addEventListener('input', () => {
  campoCpf.value = formatarCPF(campoCpf.value);
  renderizarCertificado();
});

[campoNome, campoData].forEach((campo) => {
  campo.addEventListener('input', renderizarCertificado);
  campo.addEventListener('change', renderizarCertificado);
});

document.getElementById('atualizar').addEventListener('click', () => {
  renderizarCertificado();
  status.textContent = 'Visualização atualizada.';
});

document.getElementById('pdf').addEventListener('click', async () => {
  const cpfNumerico = campoCpf.value.replace(/\D/g, '');

  if (!campoNome.value.trim() || cpfNumerico.length !== 11 || !campoData.value) {
    status.textContent = 'Preencha o nome, os 11 dígitos do CPF e a data de emissão.';
    return;
  }

  renderizarCertificado();

  // Aguarda a fonte manuscrita antes de abrir a impressão.
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
    renderizarCertificado();
  }

  status.textContent = 'Na impressão, selecione “Salvar como PDF”.';
  window.print();
});

imagemBase.addEventListener('load', renderizarCertificado);
imagemBase.addEventListener('error', () => {
  status.textContent = 'Não foi possível carregar a arte. Verifique a pasta assets.';
});
