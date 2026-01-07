"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Loader2,
} from "lucide-react"
import { formatarMoeda } from "@/lib/formatters"
import { toast } from "sonner"

const relatoriosDisponiveis = [
  {
    id: "vendas-periodo",
    nome: "Vendas por Período",
    descricao: "Resumo de vendas com totais e médias",
    icon: TrendingUp,
  },
  {
    id: "vendas-vendedor",
    nome: "Vendas por Vendedor",
    descricao: "Performance de cada vendedor",
    icon: Users,
  },
  {
    id: "vendas-pagamento",
    nome: "Vendas por Forma de Pagamento",
    descricao: "Distribuição por tipo de pagamento",
    icon: DollarSign,
  },
  {
    id: "estoque-atual",
    nome: "Estoque Atual",
    descricao: "Posição atual do estoque",
    icon: Package,
  },
  {
    id: "produtos-vendidos",
    nome: "Produtos Mais Vendidos",
    descricao: "Ranking de produtos por quantidade",
    icon: BarChart3,
  },
  {
    id: "lucro-bruto",
    nome: "Lucro Bruto",
    descricao: "Análise de margem e lucro",
    icon: TrendingUp,
  },
]

interface DadosRelatorio {
  resumo: {
    totalVendas: number
    faturamento: number
    ticketMedio: number
  }
  dadosDiarios: {
    data: string
    vendas: number
    total: number
    ticketMedio: number
  }[]
  topProdutos: {
    nome: string
    quantidade: number
    total: number
  }[]
  porFormaPagamento: {
    forma: string
    quantidade: number
    total: number
  }[]
}

export default function RelatoriosPage() {
  const [relatorioSelecionado, setRelatorioSelecionado] = useState<string | null>(null)
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")
  const [loading, setLoading] = useState(false)
  const [dados, setDados] = useState<DadosRelatorio | null>(null)

  const handleGerarRelatorio = async () => {
    if (!relatorioSelecionado) {
      toast.error("Selecione um tipo de relatório")
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (dataInicio) params.set("dataInicio", dataInicio)
      if (dataFim) params.set("dataFim", dataFim)
      params.set("tipo", relatorioSelecionado)

      const res = await fetch(`/api/relatorios/vendas?${params}`)
      if (res.ok) {
        const data = await res.json()
        setDados(data)
        toast.success("Relatório gerado com sucesso!")
      } else {
        toast.error("Erro ao gerar relatório")
      }
    } catch (error) {
      console.error("Erro ao gerar relatório:", error)
      toast.error("Erro ao gerar relatório")
    } finally {
      setLoading(false)
    }
  }

  const handleExportar = (formato: "pdf" | "excel" | "csv") => {
    if (!dados) {
      toast.error("Gere o relatório primeiro")
      return
    }

    // Exportar CSV (implementação básica)
    if (formato === "csv") {
      const headers = "Data,Vendas,Total,Ticket Médio\n"
      const rows = dados.dadosDiarios
        .map((d) => `${d.data},${d.vendas},${d.total.toFixed(2)},${d.ticketMedio.toFixed(2)}`)
        .join("\n")
      const csv = headers + rows

      const blob = new Blob([csv], { type: "text/csv" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `relatorio-${relatorioSelecionado}-${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success("CSV exportado!")
      return
    }

    toast.info(`Exportação ${formato.toUpperCase()} em desenvolvimento`)
  }

  const formatarFormaPagamento = (forma: string) => {
    const nomes: Record<string, string> = {
      DINHEIRO: "Dinheiro",
      PIX: "PIX",
      CARTAO_DEBITO: "Cartão Débito",
      CARTAO_CREDITO: "Cartão Crédito",
    }
    return nomes[forma] || forma
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-muted-foreground">
          Analise os dados da sua loja
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Seleção de relatório */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Selecione o Relatório</CardTitle>
            <CardDescription>
              Escolha o tipo de relatório que deseja gerar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {relatoriosDisponiveis.map((rel) => (
              <button
                key={rel.id}
                onClick={() => setRelatorioSelecionado(rel.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-colors ${
                  relatorioSelecionado === rel.id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent"
                }`}
              >
                <rel.icon className="h-5 w-5 mt-0.5" />
                <div>
                  <p className="font-medium">{rel.nome}</p>
                  <p className={`text-sm ${
                    relatorioSelecionado === rel.id
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  }`}>
                    {rel.descricao}
                  </p>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Filtros e resultado */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[150px]">
                  <Label>Data Início</Label>
                  <Input
                    type="date"
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                  />
                </div>
                <div className="flex-1 min-w-[150px]">
                  <Label>Data Fim</Label>
                  <Input
                    type="date"
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleGerarRelatorio} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Gerando...
                      </>
                    ) : (
                      "Gerar Relatório"
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resultado */}
          {dados && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>
                      {relatoriosDisponiveis.find((r) => r.id === relatorioSelecionado)?.nome}
                    </CardTitle>
                    <CardDescription>
                      {dataInicio && dataFim
                        ? `Período: ${new Date(dataInicio).toLocaleDateString("pt-BR")} a ${new Date(dataFim).toLocaleDateString("pt-BR")}`
                        : "Todo o período"}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleExportar("pdf")}>
                      <FileText className="mr-2 h-4 w-4" />
                      PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleExportar("excel")}>
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Excel
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleExportar("csv")}>
                      <Download className="mr-2 h-4 w-4" />
                      CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Cards de resumo */}
                <div className="grid gap-4 md:grid-cols-3 mb-6">
                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Total de Vendas</p>
                    <p className="text-2xl font-bold">{dados.resumo.totalVendas}</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Faturamento</p>
                    <p className="text-2xl font-bold">{formatarMoeda(dados.resumo.faturamento)}</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Ticket Médio</p>
                    <p className="text-2xl font-bold">{formatarMoeda(dados.resumo.ticketMedio)}</p>
                  </div>
                </div>

                {/* Tabela de vendas diárias */}
                {dados.dadosDiarios.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium mb-2">Vendas por Dia</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Data</TableHead>
                          <TableHead className="text-right">Vendas</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Ticket Médio</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dados.dadosDiarios.map((linha, index) => (
                          <TableRow key={index}>
                            <TableCell>{linha.data}</TableCell>
                            <TableCell className="text-right">{linha.vendas}</TableCell>
                            <TableCell className="text-right">{formatarMoeda(linha.total)}</TableCell>
                            <TableCell className="text-right">{formatarMoeda(linha.ticketMedio)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {/* Top Produtos */}
                {dados.topProdutos.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium mb-2">Produtos Mais Vendidos</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>#</TableHead>
                          <TableHead>Produto</TableHead>
                          <TableHead className="text-right">Quantidade</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dados.topProdutos.map((produto, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{produto.nome}</TableCell>
                            <TableCell className="text-right">{produto.quantidade}</TableCell>
                            <TableCell className="text-right">{formatarMoeda(produto.total)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {/* Por Forma de Pagamento */}
                {dados.porFormaPagamento.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Por Forma de Pagamento</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Forma</TableHead>
                          <TableHead className="text-right">Quantidade</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dados.porFormaPagamento.map((pagamento, index) => (
                          <TableRow key={index}>
                            <TableCell>{formatarFormaPagamento(pagamento.forma)}</TableCell>
                            <TableCell className="text-right">{pagamento.quantidade}</TableCell>
                            <TableCell className="text-right">{formatarMoeda(pagamento.total)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {dados.dadosDiarios.length === 0 && dados.topProdutos.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma venda encontrada no período selecionado
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
