const descricoesPorCategoria = {
  Bicicletas: 'Bike pronta para pedalar com conforto e segurança.',
  Roupas: 'Peça confortável para usar nos seus pedais.',
  Peças: 'Componente ideal para manutenção da sua bike.',
  Pecas: 'Componente ideal para manutenção da sua bike.',
  Acessórios: 'Acessório prático para melhorar seus passeios.',
  Acessorios: 'Acessório prático para melhorar seus passeios.',
};

export function descricaoProduto(produto) {
  const descricao = produto?.descricao?.trim();

  if (descricao) {
    return descricao;
  }

  return descricoesPorCategoria[produto?.categoria] || 'Produto selecionado para deixar seu pedal melhor.';
}
