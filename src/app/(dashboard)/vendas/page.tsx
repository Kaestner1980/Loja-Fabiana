"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Search,
  MoreHorizontal,
  Eye,
  Printer,
  Receipt,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Calendar,
} from "lucide-react"
import { formatarMoeda, formatarDataHora } from "@/lib/formatters"
import { FormaPagamentoLabels, StatusVendaLabels } from "@/types"

// Dados mock
const vendasMock = [
  {
    id: "1",
    numero: 123,
    cliente: "Maria Silva",
    vendedor: "João",
    itens: 3,
    subtotal: 174.90,
    desconto: 0,
    total: 174.90,
    formaPagamento: "PIX",
    status: "FINALIZADA",
    createdAt: new Date(2026, 0, 6, 14, 30),
  },
  {
    id: "2",
    numero: 122,
    cliente: "Ana Oliveira",
    vendedor: "Maria",
    itens: 2,
    subtotal: 95.00,
    desconto: 5.00,
    total: 90.00,
    formaPagamento: "CARTAO_CREDITO",
    status: "FINALIZADA",
    createdAt: new Date(2026, 0, 6, 13, 45),
  },
  {
    id: "3",
    numero: 121,
    cliente: null,
    vendedor: "João",
    itens: 5,
    subtotal: 250.80,
    desconto: 10.80,
    total: 240.00,
    formaPagamento: "DINHEIRO",
    status: "FINALIZADA",
    createdAt: new Date(2026, 0, 6, 12, 20),
  },
  {
    id: "4",
    numero: 120,
    cliente: "Carla Santos",
    vendedor: "Maria",
    itens: 1,
    subtotal: 55.90,
    desconto: 0,
    total: 55.90,
    formaPagamento: "CARTAO_DEBITO",
    status: "FINALIZADA",
    createdAt: new Date(2026, 0, 6, 11, 15),
  },
  {
    id: "5",
    numero: 119,
    cliente: "Juliana Costa",
    vendedor: "João",
    itens: 4,
    subtotal: 320.00,
    desconto: 0,
    total: 320.00,
    formaPagamento: "PIX",
    status: "CANCELADA",
    createdAt: new Date(2026, 0, 6, 10, 30),
  },
]

export default function VendasPage() {
  const [busca, setBusca] = useState("")
  const [statusFiltro, setStatusFiltro] = useState<string>("todas")
  const [pagamentoFiltro, setPagamentoFiltro] = useState<string>("todas")

  const vendasFiltradas = vendasMock.filter((venda) => {
    const matchBusca =
      venda.numero.toString().includes(busca) ||
      venda.cliente?.toLowerCase().includes(busca.toLowerCase())
    const matchStatus = statusFiltro === "todas" || venda.status === statusFiltro
    const matchPagamento = pagamentoFiltro === "todas" || venda.formaPagamento === pagamentoFiltro
    return matchBusca && matchStatus && matchPagamento
  })

  const vendasHoje = vendasMock.filter(
    (v) => v.status === "FINALIZADA"
  )
  const totalHoje = vendasHoje.reduce((acc, v) => acc + v.total, 0)
  const ticketMedio = vendasHoje.length > 0 ? totalHoje / vendasHoje.length : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendas</h1>
          <p className="text-muted-foreground">
            Histórico de vendas realizadas
          </p>
        </div>
        <Button asChild>
          <Link href="/pdv">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Nova Venda
          </Link>
        </Button>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendas Hoje</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vendasHoje.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total do Dia</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatarMoeda(totalHoje)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatarMoeda(ticketMedio)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Itens Vendidos</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {vendasHoje.reduce((acc, v) => acc + v.itens, 0)}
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
                placeholder="Buscar por número ou cliente..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFiltro} onValueChange={setStatusFiltro}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todos</SelectItem>
                <SelectItem value="FINALIZADA">Finalizadas</SelectItem>
                <SelectItem value="CANCELADA">Canceladas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={pagamentoFiltro} onValueChange={setPagamentoFiltro}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Pagamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todos</SelectItem>
                <SelectItem value="DINHEIRO">Dinheiro</SelectItem>
                <SelectItem value="PIX">PIX</SelectItem>
                <SelectItem value="CARTAO_DEBITO">Débito</SelectItem>
                <SelectItem value="CARTAO_CREDITO">Crédito</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Venda</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Itens</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendasFiltradas.map((venda) => (
                <TableRow key={venda.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">#{venda.numero}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatarDataHora(venda.createdAt)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p>{venda.cliente || "Cliente avulso"}</p>
                      <p className="text-sm text-muted-foreground">
                        Vendedor: {venda.vendedor}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{venda.itens} itens</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {FormaPagamentoLabels[venda.formaPagamento as keyof typeof FormaPagamentoLabels]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div>
                      <p className="font-medium">{formatarMoeda(venda.total)}</p>
                      {venda.desconto > 0 && (
                        <p className="text-sm text-green-600">
                          -{formatarMoeda(venda.desconto)}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={venda.status === "FINALIZADA" ? "default" : "destructive"}
                    >
                      {StatusVendaLabels[venda.status as keyof typeof StatusVendaLabels]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          Ver detalhes
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Printer className="mr-2 h-4 w-4" />
                          Reimprimir cupom
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
