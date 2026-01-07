"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Search,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Plus,
  Minus,
} from "lucide-react"
import { formatarMoeda, formatarDataHora } from "@/lib/formatters"
import { TipoMovimentacaoLabels } from "@/types"

// Dados mock
const produtosEstoque = [
  { id: "1", nome: "Brinco Argola Dourada", estoqueAtual: 50, estoqueMinimo: 10, precoCusto: 12.00, precoVenda: 25.90 },
  { id: "2", nome: "Batom Matte Vermelho", estoqueAtual: 8, estoqueMinimo: 15, precoCusto: 18.00, precoVenda: 35.00 },
  { id: "3", nome: "Colar Pérolas", estoqueAtual: 15, estoqueMinimo: 5, precoCusto: 45.00, precoVenda: 89.90 },
  { id: "4", nome: "Paleta Sombras Nude", estoqueAtual: 3, estoqueMinimo: 10, precoCusto: 35.00, precoVenda: 79.90 },
  { id: "5", nome: "Base Líquida", estoqueAtual: 0, estoqueMinimo: 8, precoCusto: 28.00, precoVenda: 55.00 },
]

const movimentacoesMock = [
  { id: "1", produto: "Brinco Argola Dourada", tipo: "SAIDA", quantidade: 2, motivo: "Venda #123", data: new Date() },
  { id: "2", produto: "Batom Matte Vermelho", tipo: "ENTRADA", quantidade: 20, motivo: "NF 456", data: new Date(Date.now() - 3600000) },
  { id: "3", produto: "Colar Pérolas", tipo: "SAIDA", quantidade: 1, motivo: "Venda #122", data: new Date(Date.now() - 7200000) },
  { id: "4", produto: "Paleta Sombras Nude", tipo: "AJUSTE_NEGATIVO", quantidade: 2, motivo: "Inventário - Quebra", data: new Date(Date.now() - 86400000) },
]

export default function EstoquePage() {
  const [busca, setBusca] = useState("")
  const [ajusteAberto, setAjusteAberto] = useState(false)
  const [produtoSelecionado, setProdutoSelecionado] = useState("")
  const [tipoAjuste, setTipoAjuste] = useState<"ENTRADA" | "AJUSTE_POSITIVO" | "AJUSTE_NEGATIVO">("ENTRADA")
  const [quantidade, setQuantidade] = useState("")
  const [motivo, setMotivo] = useState("")

  const produtosFiltrados = produtosEstoque.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  )

  const totalItens = produtosEstoque.reduce((acc, p) => acc + p.estoqueAtual, 0)
  const valorEstoqueCusto = produtosEstoque.reduce(
    (acc, p) => acc + p.estoqueAtual * p.precoCusto,
    0
  )
  const valorEstoqueVenda = produtosEstoque.reduce(
    (acc, p) => acc + p.estoqueAtual * p.precoVenda,
    0
  )
  const produtosBaixoEstoque = produtosEstoque.filter(
    (p) => p.estoqueAtual <= p.estoqueMinimo
  ).length

  const handleAjuste = () => {
    // TODO: Implementar ajuste de estoque
    console.log({ produtoSelecionado, tipoAjuste, quantidade, motivo })
    setAjusteAberto(false)
    setProdutoSelecionado("")
    setQuantidade("")
    setMotivo("")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Estoque</h1>
          <p className="text-muted-foreground">
            Monitore e gerencie o estoque da loja
          </p>
        </div>
        <Dialog open={ajusteAberto} onOpenChange={setAjusteAberto}>
          <DialogTrigger asChild>
            <Button>
              <ArrowUpDown className="mr-2 h-4 w-4" />
              Ajustar Estoque
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajuste de Estoque</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Produto</Label>
                <Select value={produtoSelecionado} onValueChange={setProdutoSelecionado}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {produtosEstoque.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome} (Atual: {p.estoqueAtual})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo de Movimentação</Label>
                <Select value={tipoAjuste} onValueChange={(v) => setTipoAjuste(v as typeof tipoAjuste)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ENTRADA">
                      <div className="flex items-center gap-2">
                        <Plus className="h-4 w-4 text-green-600" />
                        Entrada (Compra)
                      </div>
                    </SelectItem>
                    <SelectItem value="AJUSTE_POSITIVO">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        Ajuste Positivo
                      </div>
                    </SelectItem>
                    <SelectItem value="AJUSTE_NEGATIVO">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-red-600" />
                        Ajuste Negativo (Perda/Quebra)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Quantidade</Label>
                <Input
                  type="number"
                  min="1"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label>Motivo/Observação</Label>
                <Textarea
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex: Inventário mensal, Quebra de produto..."
                />
              </div>
              <Button onClick={handleAjuste} className="w-full">
                Confirmar Ajuste
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Itens</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItens}</div>
            <p className="text-xs text-muted-foreground">unidades em estoque</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor (Custo)</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatarMoeda(valorEstoqueCusto)}</div>
            <p className="text-xs text-muted-foreground">investido em estoque</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor (Venda)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatarMoeda(valorEstoqueVenda)}</div>
            <p className="text-xs text-muted-foreground">potencial de vendas</p>
          </CardContent>
        </Card>
        <Card className={produtosBaixoEstoque > 0 ? "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium ${produtosBaixoEstoque > 0 ? "text-orange-800 dark:text-orange-200" : ""}`}>
              Alertas
            </CardTitle>
            <AlertTriangle className={`h-4 w-4 ${produtosBaixoEstoque > 0 ? "text-orange-600" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${produtosBaixoEstoque > 0 ? "text-orange-800 dark:text-orange-200" : ""}`}>
              {produtosBaixoEstoque}
            </div>
            <p className={`text-xs ${produtosBaixoEstoque > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"}`}>
              produtos com estoque baixo
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Produtos com estoque baixo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Produtos com Estoque Baixo
            </CardTitle>
            <CardDescription>Produtos abaixo do estoque mínimo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produto..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="pl-10"
              />
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Atual</TableHead>
                  <TableHead className="text-right">Mínimo</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {produtosFiltrados
                  .filter((p) => p.estoqueAtual <= p.estoqueMinimo)
                  .map((produto) => (
                    <TableRow key={produto.id}>
                      <TableCell className="font-medium">{produto.nome}</TableCell>
                      <TableCell className="text-right">
                        <span className={produto.estoqueAtual === 0 ? "text-red-600" : "text-orange-600"}>
                          {produto.estoqueAtual}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {produto.estoqueMinimo}
                      </TableCell>
                      <TableCell>
                        {produto.estoqueAtual === 0 ? (
                          <Badge variant="destructive">Sem estoque</Badge>
                        ) : (
                          <Badge variant="outline" className="border-orange-300 text-orange-600">
                            Baixo
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Últimas movimentações */}
        <Card>
          <CardHeader>
            <CardTitle>Últimas Movimentações</CardTitle>
            <CardDescription>Histórico recente de entrada e saída</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimentacoesMock.map((mov) => (
                  <TableRow key={mov.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{mov.produto}</p>
                        <p className="text-xs text-muted-foreground">{mov.motivo}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          mov.tipo === "ENTRADA" || mov.tipo === "AJUSTE_POSITIVO"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          mov.tipo === "ENTRADA" || mov.tipo === "AJUSTE_POSITIVO"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : mov.tipo === "SAIDA"
                            ? ""
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }
                      >
                        {mov.tipo === "ENTRADA" && <Plus className="mr-1 h-3 w-3" />}
                        {mov.tipo === "SAIDA" && <Minus className="mr-1 h-3 w-3" />}
                        {TipoMovimentacaoLabels[mov.tipo as keyof typeof TipoMovimentacaoLabels]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{mov.quantidade}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatarDataHora(mov.data)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
