import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET /api/relatorios/vendas - Relatório de vendas por período
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dataInicio = searchParams.get("dataInicio")
    const dataFim = searchParams.get("dataFim")
    const tipo = searchParams.get("tipo") || "periodo"

    const where: Record<string, unknown> = {
      status: "FINALIZADA",
    }

    if (dataInicio) {
      where.createdAt = {
        ...(where.createdAt as object || {}),
        gte: new Date(dataInicio),
      }
    }

    if (dataFim) {
      const fim = new Date(dataFim)
      fim.setHours(23, 59, 59, 999)
      where.createdAt = {
        ...(where.createdAt as object || {}),
        lte: fim,
      }
    }

    // Buscar vendas no período
    const vendas = await prisma.venda.findMany({
      where,
      include: {
        cliente: true,
        vendedor: true,
        itens: {
          include: {
            produto: true,
          },
        },
        pagamentos: true,
      },
      orderBy: { createdAt: "desc" },
    })

    // Calcular métricas
    const totalVendas = vendas.length
    const faturamento = vendas.reduce((acc, v) => acc + Number(v.total), 0)
    const ticketMedio = totalVendas > 0 ? faturamento / totalVendas : 0

    // Agrupar por dia
    const vendasPorDia = vendas.reduce((acc, venda) => {
      const data = new Date(venda.createdAt).toLocaleDateString("pt-BR")
      if (!acc[data]) {
        acc[data] = { data, vendas: 0, total: 0 }
      }
      acc[data].vendas++
      acc[data].total += Number(venda.total)
      return acc
    }, {} as Record<string, { data: string; vendas: number; total: number }>)

    const dadosDiarios = Object.values(vendasPorDia).map((d) => ({
      ...d,
      ticketMedio: d.vendas > 0 ? d.total / d.vendas : 0,
    }))

    // Produtos mais vendidos
    const produtosVendidos: Record<string, { nome: string; quantidade: number; total: number }> = {}
    vendas.forEach((venda) => {
      venda.itens.forEach((item) => {
        const id = item.produtoId
        if (!produtosVendidos[id]) {
          produtosVendidos[id] = {
            nome: item.produto.nome,
            quantidade: 0,
            total: 0,
          }
        }
        produtosVendidos[id].quantidade += item.quantidade
        produtosVendidos[id].total += Number(item.total)
      })
    })

    const topProdutos = Object.values(produtosVendidos)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10)

    // Vendas por forma de pagamento
    const porFormaPagamento: Record<string, { forma: string; quantidade: number; total: number }> = {}
    vendas.forEach((venda) => {
      venda.pagamentos.forEach((pag) => {
        const forma = pag.formaPagamento
        if (!porFormaPagamento[forma]) {
          porFormaPagamento[forma] = { forma, quantidade: 0, total: 0 }
        }
        porFormaPagamento[forma].quantidade++
        porFormaPagamento[forma].total += Number(pag.valor)
      })
    })

    return NextResponse.json({
      resumo: {
        totalVendas,
        faturamento,
        ticketMedio,
      },
      dadosDiarios,
      topProdutos,
      porFormaPagamento: Object.values(porFormaPagamento),
      vendas: vendas.slice(0, 50), // Limitar a 50 para performance
    })
  } catch (error) {
    console.error("Erro ao gerar relatório:", error)
    return NextResponse.json(
      { error: "Erro ao gerar relatório" },
      { status: 500 }
    )
  }
}
