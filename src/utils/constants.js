export const PERFIL = {
  GERADOR: 'GERADOR',
  RECEPTOR: 'RECEPTOR',
  ADMIN: 'ADMIN',
}

export const PERFIL_LABEL = {
  GERADOR: 'Gerador',
  RECEPTOR: 'Receptor',
  ADMIN: 'Administrador',
}

export const PERFIL_DESCRIPTION = {
  GERADOR: 'Feirante, mercado ou CEASA que tem resíduo orgânico para doar.',
  RECEPTOR: 'Produtor rural ou horta comunitária que aproveita o resíduo.',
  ADMIN: 'Gestor que acompanha os indicadores da plataforma.',
}

export const HOME_BY_PERFIL = {
  GERADOR: '/ofertas',
  RECEPTOR: '/mapa',
  ADMIN: '/indicadores',
}

export const TIPO_PONTO = [
  { value: 'FEIRA', label: 'Feira livre' },
  { value: 'MERCADO', label: 'Mercado público' },
  { value: 'CEASA', label: 'CEASA' },
  { value: 'OUTRO', label: 'Outro ponto' },
]

export const TIPO_PONTO_LABEL = Object.fromEntries(TIPO_PONTO.map((tipo) => [tipo.value, tipo.label]))

export const TIPO_RESIDUO = [
  { value: 'FRUTAS', label: 'Frutas', hint: 'Mamão, banana, manga e outras frutas' },
  { value: 'VERDURAS_LEGUMES', label: 'Verduras e legumes', hint: 'Folhas, tomate, cenoura e similares' },
  { value: 'CASCAS_FOLHAS', label: 'Cascas e folhas', hint: 'Restos de preparo e folhagens' },
  { value: 'PODA', label: 'Restos de poda', hint: 'Galhos e material vegetal de poda' },
  { value: 'OUTROS', label: 'Outros orgânicos', hint: 'Outro resíduo orgânico separado' },
]

export const TIPO_RESIDUO_LABEL = Object.fromEntries(
  TIPO_RESIDUO.map((tipo) => [tipo.value, tipo.label]),
)

export const STATUS_OFERTA_LABEL = {
  ABERTA: 'Aberta',
  RESERVADA: 'Reservada',
  CONCLUIDA: 'Concluída',
  EXPIRADA: 'Expirada',
  CANCELADA: 'Cancelada',
}

export const STATUS_OFERTA_TONE = {
  ABERTA: 'green',
  RESERVADA: 'amber',
  CONCLUIDA: 'blue',
  EXPIRADA: 'grey',
  CANCELADA: 'red',
}

export const STATUS_SOLICITACAO_LABEL = {
  PENDENTE: 'Pendente',
  ACEITA: 'Aceita',
  RECUSADA: 'Recusada',
  CANCELADA: 'Cancelada',
}

export const STATUS_SOLICITACAO_TONE = {
  PENDENTE: 'amber',
  ACEITA: 'green',
  RECUSADA: 'red',
  CANCELADA: 'grey',
}

export const RAIOS_KM = [5, 10, 20, 50]

export const TERESINA_CENTER = [-5.0892, -42.8019]
