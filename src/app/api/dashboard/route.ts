import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET /api/dashboard - Dados do dashboard
export async function GET() {
  try {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)

    const inicioSemana = new Date(hoje)
    inicioSemana.setDate(hoje.getDate() - hoje.getDay())

    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)

    // Vendas do dia
    const vendasDia = await prisma.venda.findMany({
      where: {
        status: "FINALIZADA",
        createdAt: { gte: hoje },
      },
    })

    // Vendas da semana
    const vendasSemana = await prisma.venda.findMany({
      where: {
        status: "FINALIZADA",
        createdAt: { gte: inicioSemana },
      },
    })

    // Vendas do mês
    const vendasMes = await prisma.venda.findMany({
      where: {
        status: "FINALIZADA",
        createdAt: { gte: inicioMes },
      },
    })

    // Calcular totais
    const totalDia = vendasDia.reduce((acc, v) => acc + Number(v.total), 0)
    const totalSemana = vendasSemana.reduce((acc, v) => acc + Number(v.total), 0)
    const totalMes = vendasMes.reduce((acc, v) => acc + Number(v.total), 0)
    const ticketMedio = vendasDia.length > 0 ? totalDia / vendasDia.length : 0

    // Produtos com estoque baixo
    const produtosBaixoEstoque = await prisma.produto.count({
      where: {
        ativo: true,
        estoqueAtual: { lte: prisma.produto.fields.estoqueMinimo },
      },
    })

    // Buscar produtos mais vendidos (do mês)
    const itensVendidos = await prisma.itemVenda.groupBy({
      by: ["produtoId"],
      _sum: { quantidade: true },
      where: {
        venda: {
          status: "FINALIZADA",
          createdAt: { gte: inicioMes },
        },
      },
      orderBy: { _sum: { quantidade: "desc" } },
      take: 5,
    })

    const produtoIds = itensVendidos.map((i) => i.produtoId)
    const produtos = await prisma.produto.findMany({
      where: { id: { in: produtoIds } },
    })

    const produtosMaisVendidos = itensVendidos.map((item) => {
      const produto = produtos.find((p) => p.id === item.produtoId)
      return {
        nome: produto?.nome || "Produto",
        quantidade: item._sum.quantidade || 0,
      }
    })

    // Vendas recentes (últimas 5)
    const vendasRecentes = await prisma.venda.findMany({
      where: { status: "FINALIZADA" },
      include: { cliente: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    })

    const vendasRecentesFormatadas = vendasRecentes.map((v) => ({
      id: v.id,
      cliente: v.cliente?.nome || "Cliente Avulso",
      total: Number(v.total),
      hora: new Date(v.createdAt).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }))

    return NextResponse.json({
      vendasDia: totalDia,
      vendasSemana: totalSemana,
      vendasMes: totalMes,
      ticketMedio,
      produtosBaixoEstoque,
      totalVendasDia: vendasDia.length,
      produtosMaisVendidos,
      vendasRecentes: vendasRecentesFormatadas,
    })
  } catch (error) {
    console.error("Erro ao buscar dados do dashboard:", error)
    return NextResponse.json(
      { error: "Erro ao buscar dados do dashboard" },
      { status: 500 }
    )
  }
}
