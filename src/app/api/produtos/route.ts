import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET /api/produtos - Listar produtos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const busca = searchParams.get("busca") || ""
    const categoria = searchParams.get("categoria") || ""
    const ativo = searchParams.get("ativo")

    const where: Record<string, unknown> = {}

    if (busca) {
      where.OR = [
        { nome: { contains: busca, mode: "insensitive" } },
        { codigoBarras: { contains: busca, mode: "insensitive" } },
        { marca: { contains: busca, mode: "insensitive" } },
      ]
    }

    if (categoria) {
      where.categoriaId = categoria
    }

    if (ativo !== null && ativo !== "") {
      where.ativo = ativo === "true"
    }

    const produtos = await prisma.produto.findMany({
      where,
      include: {
        categoria: true,
        subcategoria: true,
        fornecedor: true,
      },
      orderBy: { nome: "asc" },
    })

    return NextResponse.json(produtos)
  } catch (error) {
    console.error("Erro ao buscar produtos:", error)
    return NextResponse.json(
      { error: "Erro ao buscar produtos" },
      { status: 500 }
    )
  }
}

// POST /api/produtos - Criar produto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      nome,
      descricao,
      codigoBarras,
      categoriaId,
      subcategoriaId,
      marca,
      fornecedorId,
      precoCusto,
      precoVenda,
      estoqueAtual,
      estoqueMinimo,
      unidade,
      ncm,
      imagemUrl,
      ativo,
    } = body

    if (!nome || !categoriaId || precoCusto === undefined || precoVenda === undefined) {
      return NextResponse.json(
        { error: "Campos obrigatórios: nome, categoriaId, precoCusto, precoVenda" },
        { status: 400 }
      )
    }

    // Verificar se código de barras já existe
    if (codigoBarras) {
      const existente = await prisma.produto.findUnique({
        where: { codigoBarras },
      })
      if (existente) {
        return NextResponse.json(
          { error: "Código de barras já cadastrado" },
          { status: 400 }
        )
      }
    }

    const produto = await prisma.produto.create({
      data: {
        nome,
        descricao: descricao || null,
        codigoBarras: codigoBarras || null,
        categoriaId,
        subcategoriaId: subcategoriaId || null,
        marca: marca || null,
        fornecedorId: fornecedorId || null,
        precoCusto: Number(precoCusto),
        precoVenda: Number(precoVenda),
        estoqueAtual: estoqueAtual ? Number(estoqueAtual) : 0,
        estoqueMinimo: estoqueMinimo ? Number(estoqueMinimo) : 5,
        unidade: unidade || "UN",
        ncm: ncm || null,
        imagemUrl: imagemUrl || null,
        ativo: ativo !== false,
      },
      include: {
        categoria: true,
        subcategoria: true,
      },
    })

    return NextResponse.json(produto, { status: 201 })
  } catch (error) {
    console.error("Erro ao criar produto:", error)
    return NextResponse.json(
      { error: "Erro ao criar produto" },
      { status: 500 }
    )
  }
}
