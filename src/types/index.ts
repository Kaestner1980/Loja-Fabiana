// Tipos para o carrinho de compras (PDV)
export interface ItemCarrinho {
  produtoId: string
  nome: string
  precoUnitario: number
  quantidade: number
  desconto: number
  subtotal: number
}

export interface Carrinho {
  itens: ItemCarrinho[]
  subtotal: number
  desconto: number
  total: number
  clienteId?: string
  clienteNome?: string
}

// Tipos para formas de pagamento
export type FormaPagamento = "DINHEIRO" | "PIX" | "CARTAO_DEBITO" | "CARTAO_CREDITO"

export interface PagamentoItem {
  formaPagamento: FormaPagamento
  valor: number
  troco?: number
  bandeira?: string
}

// Labels para formas de pagamento
export const FormaPagamentoLabels: Record<FormaPagamento, string> = {
  DINHEIRO: "Dinheiro",
  PIX: "PIX",
  CARTAO_DEBITO: "Cartão de Débito",
  CARTAO_CREDITO: "Cartão de Crédito",
}

// Tipos para status
export type StatusVenda = "PENDENTE" | "FINALIZADA" | "CANCELADA"
export type StatusConta = "PENDENTE" | "PAGO" | "VENCIDO" | "CANCELADO"
export type TipoMovimentacao = "ENTRADA" | "SAIDA" | "AJUSTE_POSITIVO" | "AJUSTE_NEGATIVO"
export type Role = "ADMIN" | "GERENTE" | "VENDEDOR"

// Labels para status
export const StatusVendaLabels: Record<StatusVenda, string> = {
  PENDENTE: "Pendente",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
}

export const TipoMovimentacaoLabels: Record<TipoMovimentacao, string> = {
  ENTRADA: "Entrada",
  SAIDA: "Saída",
  AJUSTE_POSITIVO: "Ajuste Positivo",
  AJUSTE_NEGATIVO: "Ajuste Negativo",
}

// Tipo para navegação
export interface NavItem {
  title: string
  href: string
  icon: string
  badge?: number
}

// Tipo para resumo do dashboard
export interface ResumoDashboard {
  vendasDia: number
  vendasSemana: number
  vendasMes: number
  ticketMedio: number
  produtosBaixoEstoque: number
  contasPendentes: number
}
