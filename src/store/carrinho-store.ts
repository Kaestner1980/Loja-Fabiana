import { create } from "zustand"
import { persist } from "zustand/middleware"
import { ItemCarrinho, PagamentoItem } from "@/types"

interface CarrinhoState {
  itens: ItemCarrinho[]
  clienteId: string | null
  clienteNome: string | null
  desconto: number
  pagamentos: PagamentoItem[]

  // Computed values
  subtotal: () => number
  total: () => number
  totalPago: () => number
  troco: () => number

  // Actions
  adicionarItem: (item: Omit<ItemCarrinho, "subtotal">) => void
  removerItem: (produtoId: string) => void
  atualizarQuantidade: (produtoId: string, quantidade: number) => void
  aplicarDescontoItem: (produtoId: string, desconto: number) => void
  setDesconto: (desconto: number) => void
  setCliente: (clienteId: string | null, clienteNome: string | null) => void
  adicionarPagamento: (pagamento: PagamentoItem) => void
  removerPagamento: (index: number) => void
  limparPagamentos: () => void
  limparCarrinho: () => void
}

export const useCarrinhoStore = create<CarrinhoState>()(
  persist(
    (set, get) => ({
      itens: [],
      clienteId: null,
      clienteNome: null,
      desconto: 0,
      pagamentos: [],

      subtotal: () => {
        return get().itens.reduce((acc, item) => acc + item.subtotal, 0)
      },

      total: () => {
        const subtotal = get().subtotal()
        const desconto = get().desconto
        return Math.max(0, subtotal - desconto)
      },

      totalPago: () => {
        return get().pagamentos.reduce((acc, p) => acc + p.valor, 0)
      },

      troco: () => {
        const totalPago = get().totalPago()
        const total = get().total()
        return Math.max(0, totalPago - total)
      },

      adicionarItem: (item) => {
        set((state) => {
          const existingIndex = state.itens.findIndex(
            (i) => i.produtoId === item.produtoId
          )

          if (existingIndex >= 0) {
            const novaQuantidade = state.itens[existingIndex].quantidade + item.quantidade
            const novoSubtotal =
              (item.precoUnitario - state.itens[existingIndex].desconto) * novaQuantidade

            const novosItens = [...state.itens]
            novosItens[existingIndex] = {
              ...novosItens[existingIndex],
              quantidade: novaQuantidade,
              subtotal: novoSubtotal,
            }
            return { itens: novosItens }
          }

          const subtotal = (item.precoUnitario - item.desconto) * item.quantidade
          return {
            itens: [...state.itens, { ...item, subtotal }],
          }
        })
      },

      removerItem: (produtoId) => {
        set((state) => ({
          itens: state.itens.filter((i) => i.produtoId !== produtoId),
        }))
      },

      atualizarQuantidade: (produtoId, quantidade) => {
        if (quantidade <= 0) {
          get().removerItem(produtoId)
          return
        }

        set((state) => ({
          itens: state.itens.map((item) =>
            item.produtoId === produtoId
              ? {
                  ...item,
                  quantidade,
                  subtotal: (item.precoUnitario - item.desconto) * quantidade,
                }
              : item
          ),
        }))
      },

      aplicarDescontoItem: (produtoId, desconto) => {
        set((state) => ({
          itens: state.itens.map((item) =>
            item.produtoId === produtoId
              ? {
                  ...item,
                  desconto,
                  subtotal: (item.precoUnitario - desconto) * item.quantidade,
                }
              : item
          ),
        }))
      },

      setDesconto: (desconto) => {
        set({ desconto })
      },

      setCliente: (clienteId, clienteNome) => {
        set({ clienteId, clienteNome })
      },

      adicionarPagamento: (pagamento) => {
        set((state) => ({
          pagamentos: [...state.pagamentos, pagamento],
        }))
      },

      removerPagamento: (index) => {
        set((state) => ({
          pagamentos: state.pagamentos.filter((_, i) => i !== index),
        }))
      },

      limparPagamentos: () => {
        set({ pagamentos: [] })
      },

      limparCarrinho: () => {
        set({
          itens: [],
          clienteId: null,
          clienteNome: null,
          desconto: 0,
          pagamentos: [],
        })
      },
    }),
    {
      name: "carrinho-storage",
    }
  )
)
