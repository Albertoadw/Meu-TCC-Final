const PALAVRAS_PROIBIDAS = [
  'idiota',
  'burro',
  'imbecil',
  'otario',
  'lixo',
  'babaca',
  'escroto',
  'arrombado',
  'corno',
  'vagabundo',
  'safado',
  'canalha',
  'trouxa',

  'merda',
  'porra',
  'caralho',
  'fdp',
  'desgracado',
  'desgraçado',
  'puta',
  'putaria',
  'foder',
  'foda',
  'cacete',
  'buceta',
  'pau',

  'racista',
  'preconceito',
  'odio',
  'ódio',
  'macaco',
  'viado',
  'bicha',
  'sapatao',
  'retardado',
  'nazista',
  'homofobia',

  'assédio',
  'assedio',
  'sexo',
  'pornografia',
  'nudez',
  'tesao',
  'prostituta',
  'estupro',
  'pedofilia',

  'matar',
  'morte',
  'ameaça',
  'ameaca',
  'assassino',
  'assassinato',
  'suicidio',
  'suicídio',
  'arma',
  'tiro',
  'espancar',

  'droga',
  'drogas',
  'maconha',
  'cocaina',
  'crack',
  'trafico',
  'roubo',
  'fraude',
  'golpe',
];

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function encontrarPalavraProibida(texto) {
  const textoNormalizado = normalizarTexto(texto);

  return PALAVRAS_PROIBIDAS.find((palavra) => {
    const palavraNormalizada = normalizarTexto(palavra);
    const regex = new RegExp('(^|\\W)' + palavraNormalizada + '(\\W|$)', 'i');

    return regex.test(textoNormalizado);
  });
}
