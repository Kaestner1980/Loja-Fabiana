"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CardsResumo } from "@/components/dashboard/cards-resumo"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  ArrowRight,
  Loader2,
} from "lucide-react"
import { formatarMoeda } from "@/lib/formatters"

interface DashboardData {
  vendasDia: number
  vendasSemana: number
  vendasMes: number
  ticketMedio: number
  produtosBaixoEstoque: number
  totalVendasDia: number
  produtosMaisVendidos: { nome: string; quantidade: number }[]
  vendasRecentes: { id: string; cliente: string; total: number; hora: string }[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/dashboard")
        if (res.ok) {
          const dashboardData = await res.json()
          setData(dashboardData)
        }
      } catch (error) {
        console.error("Erro ao buscar dados do dashboard:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const dadosMock = data || {
    vendasDia: 0,
    vendasSemana: 0,
    vendasMes: 0,
    ticketMedio: 0,
    produtosBaixoEstoque: 0,
    totalVendasDia: 0,
    produtosMaisVendidos: [],
    vendasRecentes: [],
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Resumo das operações da loja
          </p>
        </div>
        <Button asChild>
          <Link href="/pdv">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Abrir PDV
          </Link>
        </Button>
      </div>

      <CardsResumo
        vendasDia={dadosMock.vendasDia}
        vendasSemana={dadosMock.vendasSemana}
        vendasMes={dadosMock.vendasMes}
        ticketMedio={dadosMock.ticketMedio}
        produtosBaixoEstoque={dadosMock.produtosBaixoEstoque}
        totalVendasDia={dadosMock.totalVendasDia}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Produtos Mais Vendidos
            </CardTitle>
            <CardDescription>Top 5 do mês</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dadosMock.produtosMaisVendidos.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhuma venda registrada este mês
                </p>
              ) : (
                dadosMock.produtosMaisVendidos.map((produto, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                        {index + 1}
                      </span>
                      <span className="font-medium">{produto.nome}</span>
                    </div>
                    <span className="text-muted-foreground">{produto.quantidade} un</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Vendas Recentes
            </CardTitle>
            <CardDescription>Últimas vendas do dia</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dadosMock.vendasRecentes.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhuma venda hoje
                </p>
              ) : (
                dadosMock.vendasRecentes.map((venda) => (
                  <div key={venda.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{venda.cliente}</p>
                      <p className="text-sm text-muted-foreground">{venda.hora}</p>
                    </div>
                    <span className="font-medium">
                      {formatarMoeda(venda.total)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <Button variant="outline" className="mt-4 w-full" asChild>
              <Link href="/vendas">
                Ver todas as vendas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/produtos">
          <Card className="cursor-pointer transition-colors hover:bg-accent">
            <CardHeader>
              <Package className="h-8 w-8 text-primary" />
              <CardTitle className="mt-2">Produtos</CardTitle>
              <CardDescription>Gerenciar catálogo de produtos</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/clientes">
          <Card className="cursor-pointer transition-colors hover:bg-accent">
            <CardHeader>
              <Users className="h-8 w-8 text-primary" />
              <CardTitle className="mt-2">Clientes</CardTitle>
              <CardDescription>Cadastro e histórico de clientes</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/estoque">
          <Card className="cursor-pointer transition-colors hover:bg-accent">
            <CardHeader>
              <Package className="h-8 w-8 text-primary" />
              <CardTitle className="mt-2">Estoque</CardTitle>
              <CardDescription>Controle de inventário</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  )
}
