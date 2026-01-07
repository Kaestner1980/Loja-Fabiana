"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatarMoeda } from "@/lib/formatters"
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Package
} from "lucide-react"

interface CardsResumoProps {
  vendasDia: number
  vendasSemana: number
  vendasMes: number
  ticketMedio: number
  produtosBaixoEstoque: number
  totalVendasDia: number
}

export function CardsResumo({
  vendasDia,
  vendasSemana,
  vendasMes,
  ticketMedio,
  produtosBaixoEstoque,
  totalVendasDia,
}: CardsResumoProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Vendas Hoje</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatarMoeda(vendasDia)}</div>
          <p className="text-xs text-muted-foreground">
            {totalVendasDia} vendas realizadas
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Vendas da Semana</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatarMoeda(vendasSemana)}</div>
          <p className="text-xs text-muted-foreground">
            Últimos 7 dias
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Vendas do Mês</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatarMoeda(vendasMes)}</div>
          <p className="text-xs text-muted-foreground">
            Mês atual
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatarMoeda(ticketMedio)}</div>
          <p className="text-xs text-muted-foreground">
            Por venda
          </p>
        </CardContent>
      </Card>

      {produtosBaixoEstoque > 0 && (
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
            <p className="text-xs text-orange-600 dark:text-orange-400">
              produtos abaixo do mínimo
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
