"use client"

import { useState } from "react"
import { useCarrinhoStore } from "@/store/carrinho-store"
import { formatarMoeda } from "@/lib/formatters"
import { FormaPagamento, FormaPagamentoLabels, PagamentoItem } from "@/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Banknote,
  CreditCard,
  Smartphone,
  X,
  Check,
  Printer,
} from "lucide-react"
import { toast } from "sonner"

interface PagamentoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const formasPagamento: { tipo: FormaPagamento; icon: React.ReactNode }[] = [
  { tipo: "DINHEIRO", icon: <Banknote className="h-5 w-5" /> },
  { tipo: "PIX", icon: <Smartphone className="h-5 w-5" /> },
  { tipo: "CARTAO_DEBITO", icon: <CreditCard className="h-5 w-5" /> },
  { tipo: "CARTAO_CREDITO", icon: <CreditCard className="h-5 w-5" /> },
]

export function PagamentoModal({ open, onOpenChange }: PagamentoModalProps) {
  const { total, totalPago, troco, pagamentos, adicionarPagamento, removerPagamento, limparCarrinho } = useCarrinhoStore()

  const [formaSelecionada, setFormaSelecionada] = useState<FormaPagamento>("DINHEIRO")
  const [valorPagamento, setValorPagamento] = useState("")
  const [vendaFinalizada, setVendaFinalizada] = useState(false)

  const valorRestante = Math.max(0, total() - totalPago())

  const handleAdicionarPagamento = () => {
    const valor = parseFloat(valorPagamento.replace(",", "."))
    if (isNaN(valor) || valor <= 0) {
      toast.error("Digite um valor válido")
      return
    }

    const pagamento: PagamentoItem = {
      formaPagamento: formaSelecionada,
      valor,
      troco: formaSelecionada === "DINHEIRO" && valor > valorRestante
        ? valor - valorRestante
        : undefined,
    }

    adicionarPagamento(pagamento)
    setValorPagamento("")

    if (totalPago() + valor >= total()) {
      // Pagamento completo
    }
  }

  const handleFinalizarVenda = () => {
    if (totalPago() < total()) {
      toast.error("Valor pago insuficiente")
      return
    }

    setVendaFinalizada(true)
    toast.success("Venda finalizada com sucesso!")
  }

  const handleNovaVenda = () => {
    limparCarrinho()
    setVendaFinalizada(false)
    setValorPagamento("")
    onOpenChange(false)
  }

  const handleImprimirCupom = () => {
    toast.success("Cupom enviado para impressão!")
  }

  if (vendaFinalizada) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center py-6 text-center">
            <div className="rounded-full bg-green-100 p-4">
              <Check className="h-12 w-12 text-green-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold">Venda Finalizada!</h2>

            <div className="mt-4 w-full space-y-2 rounded-lg bg-muted p-4">
              <div className="flex justify-between">
                <span>Total da Venda</span>
                <span className="font-bold">{formatarMoeda(total())}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Pago</span>
                <span className="font-bold">{formatarMoeda(totalPago())}</span>
              </div>
              {troco() > 0 && (
                <div className="flex justify-between text-lg text-green-600">
                  <span className="font-semibold">Troco</span>
                  <span className="font-bold">{formatarMoeda(troco())}</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex w-full gap-2">
              <Button variant="outline" className="flex-1" onClick={handleImprimirCupom}>
                <Printer className="mr-2 h-4 w-4" />
                Imprimir Cupom
              </Button>
              <Button className="flex-1" onClick={handleNovaVenda}>
                Nova Venda
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Pagamento</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Resumo */}
          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total da Venda</span>
              <span className="text-2xl font-bold">{formatarMoeda(total())}</span>
            </div>
            {totalPago() > 0 && (
              <>
                <Separator className="my-2" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Já pago</span>
                  <span className="text-green-600">{formatarMoeda(totalPago())}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Restante</span>
                  <span className="font-bold text-primary">{formatarMoeda(valorRestante)}</span>
                </div>
              </>
            )}
          </div>

          {/* Pagamentos adicionados */}
          {pagamentos.length > 0 && (
            <div className="space-y-2">
              <Label>Pagamentos</Label>
              <div className="space-y-2">
                {pagamentos.map((p, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border p-2"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {FormaPagamentoLabels[p.formaPagamento]}
                      </Badge>
                      <span className="font-medium">{formatarMoeda(p.valor)}</span>
                      {p.troco && p.troco > 0 && (
                        <span className="text-sm text-muted-foreground">
                          (troco: {formatarMoeda(p.troco)})
                        </span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => removerPagamento(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Adicionar pagamento */}
          {valorRestante > 0 && (
            <>
              <div className="space-y-2">
                <Label>Forma de Pagamento</Label>
                <div className="grid grid-cols-2 gap-2">
                  {formasPagamento.map(({ tipo, icon }) => (
                    <Button
                      key={tipo}
                      variant={formaSelecionada === tipo ? "default" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => setFormaSelecionada(tipo)}
                    >
                      {icon}
                      {FormaPagamentoLabels[tipo]}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Valor</Label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="0,00"
                    value={valorPagamento}
                    onChange={(e) => setValorPagamento(e.target.value)}
                    className="text-lg"
                    autoFocus
                  />
                  <Button onClick={handleAdicionarPagamento}>
                    Adicionar
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setValorPagamento(valorRestante.toFixed(2).replace(".", ","))}
                  >
                    Valor exato
                  </Button>
                  {formaSelecionada === "DINHEIRO" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setValorPagamento("50,00")}
                      >
                        R$ 50
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setValorPagamento("100,00")}
                      >
                        R$ 100
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Botão finalizar */}
          <Button
            className="w-full h-12 text-lg"
            disabled={totalPago() < total()}
            onClick={handleFinalizarVenda}
          >
            {totalPago() >= total() ? (
              <>
                <Check className="mr-2 h-5 w-5" />
                Finalizar Venda
              </>
            ) : (
              `Falta ${formatarMoeda(valorRestante)}`
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
