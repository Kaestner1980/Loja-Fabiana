"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { formatarMoeda } from "@/lib/formatters"
import { toast } from "sonner"

interface Produto {
  id: string
  nome: string
  codigoBarras: string | null
  categoria: { id: string; nome: string }
  subcategoria: { id: string; nome: string } | null
  precoCusto: number
  precoVenda: number
  estoqueAtual: number
  estoqueMinimo: number
  ativo: boolean
}

interface Categoria {
  id: string
  nome: string
}

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState("")
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>("todas")

  // Buscar produtos
  useEffect(() => {
    async function fetchProdutos() {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (busca) params.set("busca", busca)
        if (categoriaFiltro !== "todas") params.set("categoria", categoriaFiltro)

        const res = await fetch(`/api/produtos?${params}`)
        if (res.ok) {
          const data = await res.json()
          setProdutos(data)
        }
      } catch (error) {
        console.error("Erro ao buscar produtos:", error)
        toast.error("Erro ao carregar produtos")
      } finally {
        setLoading(false)
      }
    }
    fetchProdutos()
  }, [busca, categoriaFiltro])

  // Buscar categorias
  useEffect(() => {
    async function fetchCategorias() {
      try {
        const res = await fetch("/api/categorias")
        if (res.ok) {
          const data = await res.json()
          setCategorias(data)
        }
      } catch (error) {
        console.error("Erro ao buscar categorias:", error)
      }
    }
    fetchCategorias()
  }, [])

  // Excluir produto
  async function handleExcluir(id: string) {
    if (!confirm("Deseja realmente desativar este produto?")) return

    try {
      const res = await fetch(`/api/produtos/${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Produto desativado com sucesso")
        setProdutos(produtos.map(p => p.id === id ? { ...p, ativo: false } : p))
      } else {
        toast.error("Erro ao desativar produto")
      }
    } catch (error) {
      toast.error("Erro ao desativar produto")
    }
  }

  const totalProdutos = produtos.length
  const produtosBaixoEstoque = produtos.filter(
    (p) => p.estoqueAtual <= p.estoqueMinimo && p.estoqueAtual > 0
  ).length
  const produtosSemEstoque = produtos.filter(
    (p) => p.estoqueAtual === 0
  ).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground">
            Gerencie o catálogo de produtos da loja
          </p>
        </div>
        <Button asChild>
          <Link href="/produtos/novo">
            <Plus className="mr-2 h-4 w-4" />
            Novo Produto
          </Link>
        </Button>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProdutos}</div>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">
              Estoque Baixo
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-800 dark:text-orange-200">
              {produtosBaixoEstoque}
            </div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">
              Sem Estoque
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-800 dark:text-red-200">
              {produtosSemEstoque}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou código de barras..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as categorias</SelectItem>
                {categorias.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : produtos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Nenhum produto encontrado</h3>
              <p className="text-muted-foreground mb-4">
                {busca || categoriaFiltro !== "todas"
                  ? "Tente ajustar os filtros de busca"
                  : "Comece cadastrando seu primeiro produto"}
              </p>
              <Button asChild>
                <Link href="/produtos/novo">
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Produto
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Custo</TableHead>
                  <TableHead className="text-right">Venda</TableHead>
                  <TableHead className="text-right">Estoque</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {produtos.map((produto) => (
                  <TableRow key={produto.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{produto.nome}</p>
                        <p className="text-sm text-muted-foreground">
                          {produto.codigoBarras || "Sem código"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{produto.categoria?.nome}</p>
                        <p className="text-sm text-muted-foreground">
                          {produto.subcategoria?.nome || "-"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatarMoeda(Number(produto.precoCusto))}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatarMoeda(Number(produto.precoVenda))}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          produto.estoqueAtual === 0
                            ? "text-red-600 font-medium"
                            : produto.estoqueAtual <= produto.estoqueMinimo
                            ? "text-orange-600 font-medium"
                            : ""
                        }
                      >
                        {produto.estoqueAtual}
                      </span>
                      <span className="text-muted-foreground">
                        {" "}/ mín: {produto.estoqueMinimo}
                      </span>
                    </TableCell>
                    <TableCell>
                      {produto.ativo ? (
                        <Badge variant="default">Ativo</Badge>
                      ) : (
                        <Badge variant="secondary">Inativo</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/produtos/${produto.id}`}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleExcluir(produto.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Desativar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
