"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Search, Barcode, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { formatarMoeda } from "@/lib/formatters"

interface Produto {
  id: string
  nome: string
  codigoBarras: string | null
  precoVenda: number
  estoqueAtual: number
}

interface BuscaProdutoProps {
  onSelectProduto: (produto: Produto) => void
}

export function BuscaProduto({ onSelectProduto }: BuscaProdutoProps) {
  const [busca, setBusca] = useState("")
  const [resultados, setResultados] = useState<Produto[]>([])
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout>()

  // Buscar produtos na API com debounce
  const buscarProdutos = useCallback(async (termo: string) => {
    if (termo.length < 1) {
      setResultados([])
      setShowResults(false)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/produtos?busca=${encodeURIComponent(termo)}&ativo=true`)
      if (res.ok) {
        const data = await res.json()
        const produtosFormatados = data.map((p: Record<string, unknown>) => ({
          id: p.id,
          nome: p.nome,
          codigoBarras: p.codigoBarras,
          precoVenda: Number(p.precoVenda),
          estoqueAtual: p.estoqueAtual,
        }))
        setResultados(produtosFormatados)
        setShowResults(true)
      }
    } catch (error) {
      console.error("Erro ao buscar produtos:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Limpar timeout anterior
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Debounce de 300ms
    timeoutRef.current = setTimeout(() => {
      buscarProdutos(busca)
    }, 300)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [busca, buscarProdutos])

  const handleSelect = (produto: Produto) => {
    if (produto.estoqueAtual > 0) {
      onSelectProduto(produto)
      setBusca("")
      setShowResults(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && resultados.length === 1) {
      handleSelect(resultados[0])
    }
    if (e.key === "Escape") {
      setShowResults(false)
      setBusca("")
    }
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Buscar produto por nome ou código de barras..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => busca.length >= 1 && setShowResults(true)}
            className="pl-10 h-12 text-lg"
            autoComplete="off"
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>
        <Button variant="outline" size="icon" className="h-12 w-12">
          <Barcode className="h-5 w-5" />
        </Button>
      </div>

      {showResults && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg">
          <Command>
            <CommandList>
              {loading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : resultados.length === 0 ? (
                <CommandEmpty>Nenhum produto encontrado</CommandEmpty>
              ) : (
                <CommandGroup>
                  {resultados.map((produto) => (
                    <CommandItem
                      key={produto.id}
                      onSelect={() => handleSelect(produto)}
                      className="cursor-pointer"
                      disabled={produto.estoqueAtual === 0}
                    >
                      <div className="flex w-full items-center justify-between">
                        <div>
                          <p className="font-medium">{produto.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            Cód: {produto.codigoBarras || "N/A"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">
                            {formatarMoeda(produto.precoVenda)}
                          </p>
                          <p className={`text-sm ${produto.estoqueAtual <= 5 ? "text-destructive" : "text-muted-foreground"}`}>
                            Estoque: {produto.estoqueAtual}
                          </p>
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </div>
      )}
    </div>
  )
}
