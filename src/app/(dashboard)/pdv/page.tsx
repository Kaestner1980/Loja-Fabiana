"use client"

import { useEffect, useState } from "react"
import { BuscaProduto } from "@/components/pdv/busca-produto"
import { Carrinho } from "@/components/pdv/carrinho"
import { PagamentoModal } from "@/components/pdv/pagamento-modal"
import { useCarrinhoStore } from "@/store/carrinho-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  CreditCard,
  Trash2,
  User,
  Keyboard,
} from "lucide-react"
import { toast } from "sonner"

export default function PDVPage() {
  const { itens, total, adicionarItem, limparCarrinho, setCliente } = useCarrinhoStore()
  const [pagamentoAberto, setPagamentoAberto] = useState(false)
  const [cancelarAberto, setCancelarAberto] = useState(false)
  const [mostrarAtalhos, setMostrarAtalhos] = useState(false)

  const handleSelectProduto = (produto: {
    id: string
    nome: string
    precoVenda: number
  }) => {
    adicionarItem({
      produtoId: produto.id,
      nome: produto.nome,
      precoUnitario: produto.precoVenda,
      quantidade: 1,
      desconto: 0,
    })
    toast.success(`${produto.nome} adicionado`)
  }

  const handleCancelarVenda = () => {
    limparCarrinho()
    setCancelarAberto(false)
    toast.info("Venda cancelada")
  }

  // Atalhos de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Não ativar atalhos se estiver digitando em um input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        if (e.key === "Escape") {
          (e.target as HTMLElement).blur()
        }
        return
      }

      switch (e.key) {
        case "F2":
          e.preventDefault()
          // Focar no campo de busca
          const searchInput = document.querySelector(
            'input[type="text"]'
          ) as HTMLInputElement
          searchInput?.focus()
          break
        case "F3":
          e.preventDefault()
          // Abrir desconto (implementar)
          toast.info("Pressione F3 no carrinho para desconto")
          break
        case "F4":
          e.preventDefault()
          if (itens.length > 0) {
            setPagamentoAberto(true)
          } else {
            toast.error("Carrinho vazio")
          }
          break
        case "F5":
          e.preventDefault()
          // Buscar cliente (implementar)
          toast.info("Busca de cliente - Em desenvolvimento")
          break
        case "F6":
          e.preventDefault()
          if (itens.length > 0) {
            setCancelarAberto(true)
          }
          break
        case "F1":
          e.preventDefault()
          setMostrarAtalhos(!mostrarAtalhos)
          break
        case "Escape":
          e.preventDefault()
          setPagamentoAberto(false)
          setCancelarAberto(false)
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [itens.length, mostrarAtalhos])

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col gap-4">
      {/* Header do PDV */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ponto de Venda</h1>
          <p className="text-sm text-muted-foreground">
            Pressione F1 para ver atalhos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Keyboard className="h-3 w-3" />
            F1 - Atalhos
          </Badge>
        </div>
      </div>

      {/* Atalhos (visível quando F1 é pressionado) */}
      {mostrarAtalhos && (
        <Card className="bg-muted/50">
          <CardContent className="py-3">
            <div className="flex flex-wrap gap-4 text-sm">
              <div><kbd className="rounded bg-muted px-2 py-1">F2</kbd> Buscar produto</div>
              <div><kbd className="rounded bg-muted px-2 py-1">F3</kbd> Desconto</div>
              <div><kbd className="rounded bg-muted px-2 py-1">F4</kbd> Pagamento</div>
              <div><kbd className="rounded bg-muted px-2 py-1">F5</kbd> Cliente</div>
              <div><kbd className="rounded bg-muted px-2 py-1">F6</kbd> Cancelar</div>
              <div><kbd className="rounded bg-muted px-2 py-1">ESC</kbd> Fechar</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conteúdo principal */}
      <div className="grid flex-1 gap-4 lg:grid-cols-3">
        {/* Área de busca e produtos */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Buscar Produto</CardTitle>
            </CardHeader>
            <CardContent>
              <BuscaProduto onSelectProduto={handleSelectProduto} />

              {/* Produtos rápidos / favoritos */}
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                  Produtos Rápidos
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {[
                    { id: "1", nome: "Brinco Argola", preco: 25.90 },
                    { id: "7", nome: "Batom Matte", preco: 35.00 },
                    { id: "3", nome: "Colar Pérolas", preco: 89.90 },
                    { id: "11", nome: "Máscara Cílios", preco: 42.00 },
                  ].map((p) => (
                    <Button
                      key={p.id}
                      variant="outline"
                      className="h-auto flex-col items-start p-3"
                      onClick={() =>
                        handleSelectProduto({
                          id: p.id,
                          nome: p.nome,
                          precoVenda: p.preco,
                        })
                      }
                    >
                      <span className="text-sm font-medium">{p.nome}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(p.preco)}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Carrinho */}
        <div className="flex flex-col">
          <Card className="flex flex-1 flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Carrinho</CardTitle>
                {itens.length > 0 && (
                  <Badge>{itens.length} {itens.length === 1 ? "item" : "itens"}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <Carrinho />
            </CardContent>
          </Card>

          {/* Botões de ação */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-12"
              disabled={itens.length === 0}
              onClick={() => setCancelarAberto(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Cancelar (F6)
            </Button>
            <Button
              className="h-12"
              disabled={itens.length === 0}
              onClick={() => setPagamentoAberto(true)}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Pagar (F4)
            </Button>
          </div>
        </div>
      </div>

      {/* Modal de pagamento */}
      <PagamentoModal
        open={pagamentoAberto}
        onOpenChange={setPagamentoAberto}
      />

      {/* Diálogo de cancelamento */}
      <AlertDialog open={cancelarAberto} onOpenChange={setCancelarAberto}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Venda?</AlertDialogTitle>
            <AlertDialogDescription>
              Todos os itens do carrinho serão removidos. Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelarVenda}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancelar Venda
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
