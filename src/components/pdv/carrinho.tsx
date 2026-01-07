"use client"

import { Minus, Plus, Trash2, Percent } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useCarrinhoStore } from "@/store/carrinho-store"
import { formatarMoeda } from "@/lib/formatters"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useState } from "react"
import { Label } from "@/components/ui/label"

export function Carrinho() {
  const {
    itens,
    subtotal,
    desconto,
    total,
    clienteNome,
    atualizarQuantidade,
    removerItem,
    aplicarDescontoItem,
    setDesconto,
  } = useCarrinhoStore()

  const [descontoGeral, setDescontoGeral] = useState("")
  const [itemDescontoId, setItemDescontoId] = useState<string | null>(null)
  const [itemDesconto, setItemDesconto] = useState("")

  const handleDescontoGeral = () => {
    const valor = parseFloat(descontoGeral.replace(",", "."))
    if (!isNaN(valor) && valor >= 0) {
      setDesconto(valor)
    }
    setDescontoGeral("")
  }

  const handleDescontoItem = (produtoId: string) => {
    const valor = parseFloat(itemDesconto.replace(",", "."))
    if (!isNaN(valor) && valor >= 0) {
      aplicarDescontoItem(produtoId, valor)
    }
    setItemDescontoId(null)
    setItemDesconto("")
  }

  if (itens.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="rounded-full bg-muted p-6">
          <svg
            className="h-12 w-12 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-semibold">Carrinho vazio</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Busque produtos usando F2 ou o campo de busca
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {clienteNome && (
        <div className="mb-3 rounded-lg bg-primary/10 px-3 py-2">
          <p className="text-sm">
            <span className="text-muted-foreground">Cliente:</span>{" "}
            <span className="font-medium">{clienteNome}</span>
          </p>
        </div>
      )}

      <ScrollArea className="flex-1 -mx-2 px-2">
        <div className="space-y-3">
          {itens.map((item) => (
            <div
              key={item.produtoId}
              className="rounded-lg border bg-card p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.nome}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatarMoeda(item.precoUnitario)} un
                    {item.desconto > 0 && (
                      <span className="ml-2 text-green-600">
                        (-{formatarMoeda(item.desconto)})
                      </span>
                    )}
                  </p>
                </div>
                <p className="font-bold">{formatarMoeda(item.subtotal)}</p>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      atualizarQuantidade(item.produtoId, item.quantidade - 1)
                    }
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantidade}
                    onChange={(e) =>
                      atualizarQuantidade(
                        item.produtoId,
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="h-8 w-14 text-center"
                    min={1}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      atualizarQuantidade(item.produtoId, item.quantidade + 1)
                    }
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                <div className="flex gap-1">
                  <Dialog
                    open={itemDescontoId === item.produtoId}
                    onOpenChange={(open) => {
                      if (!open) setItemDescontoId(null)
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setItemDescontoId(item.produtoId)}
                      >
                        <Percent className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Desconto no Item</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Valor do desconto (R$)</Label>
                          <Input
                            type="text"
                            placeholder="0,00"
                            value={itemDesconto}
                            onChange={(e) => setItemDesconto(e.target.value)}
                            autoFocus
                          />
                        </div>
                        <Button
                          onClick={() => handleDescontoItem(item.produtoId)}
                          className="w-full"
                        >
                          Aplicar Desconto
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => removerItem(item.produtoId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="mt-4 space-y-3">
        <Separator />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatarMoeda(subtotal())}</span>
          </div>

          {desconto > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Desconto</span>
              <span>-{formatarMoeda(desconto)}</span>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">Total</span>
          <span className="text-2xl font-bold text-primary">
            {formatarMoeda(total())}
          </span>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full">
              <Percent className="mr-2 h-4 w-4" />
              Aplicar Desconto Geral
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Desconto na Venda</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Valor do desconto (R$)</Label>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={descontoGeral}
                  onChange={(e) => setDescontoGeral(e.target.value)}
                  autoFocus
                />
              </div>
              <Button onClick={handleDescontoGeral} className="w-full">
                Aplicar Desconto
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
