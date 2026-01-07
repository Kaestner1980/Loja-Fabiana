import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET /api/produtos/[id] - Buscar produto por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const produto = await prisma.produto.findUnique({
      where: { id },
      include: {
        categoria: true,
        subcategoria: true,
        fornecedor: true,
      },
    })

    if (!produto) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json(produto)
  } catch (error) {
    console.error("Erro ao buscar produto:", error)
    return NextResponse.json(
      { error: "Erro ao buscar produto" },
      { status: 500 }
    )
  }
}

// PATCH /api/produtos/[id] - Atualizar produto
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Verificar se produto existe
    const produtoExistente = await prisma.produto.findUnique({
      where: { id },
    })

    if (!produtoExistente) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    // Verificar se código de barras já existe em outro produto
    if (codigoBarras && codigoBarras !== produtoExistente.codigoBarras) {
      const codigoExistente = await prisma.produto.findUnique({
        where: { codigoBarras },
      })
      if (codigoExistente) {
        return NextResponse.json(
          { error: "Código de barras já cadastrado em outro produto" },
          { status: 400 }
        )
      }
    }

    const produto = await prisma.produto.update({
      where: { id },
      data: {
        nome: nome ?? produtoExistente.nome,
        descricao: descricao !== undefined ? descricao : produtoExistente.descricao,
        codigoBarras: codigoBarras !== undefined ? codigoBarras : produtoExistente.codigoBarras,
        categoriaId: categoriaId ?? produtoExistente.categoriaId,
        subcategoriaId: subcategoriaId !== undefined ? subcategoriaId : produtoExistente.subcategoriaId,
        marca: marca !== undefined ? marca : produtoExistente.marca,
        fornecedorId: fornecedorId !== undefined ? fornecedorId : produtoExistente.fornecedorId,
        precoCusto: precoCusto !== undefined ? Number(precoCusto) : produtoExistente.precoCusto,
        precoVenda: precoVenda !== undefined ? Number(precoVenda) : produtoExistente.precoVenda,
        estoqueAtual: estoqueAtual !== undefined ? Number(estoqueAtual) : produtoExistente.estoqueAtual,
        estoqueMinimo: estoqueMinimo !== undefined ? Number(estoqueMinimo) : produtoExistente.estoqueMinimo,
        unidade: unidade ?? produtoExistente.unidade,
        ncm: ncm !== undefined ? ncm : produtoExistente.ncm,
        imagemUrl: imagemUrl !== undefined ? imagemUrl : produtoExistente.imagemUrl,
        ativo: ativo !== undefined ? ativo : produtoExistente.ativo,
      },
      include: {
        categoria: true,
        subcategoria: true,
      },
    })

    return NextResponse.json(produto)
  } catch (error) {
    console.error("Erro ao atualizar produto:", error)
    return NextResponse.json(
      { error: "Erro ao atualizar produto" },
      { status: 500 }
    )
  }
}

// DELETE /api/produtos/[id] - Excluir produto
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Verificar se produto existe
    const produto = await prisma.produto.findUnique({
      where: { id },
    })

    if (!produto) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    // Desativar ao invés de excluir (soft delete)
    await prisma.produto.update({
      where: { id },
      data: { ativo: false },
    })

    return NextResponse.json({ message: "Produto desativado com sucesso" })
  } catch (error) {
    console.error("Erro ao excluir produto:", error)
    return NextResponse.json(
      { error: "Erro ao excluir produto" },
      { status: 500 }
    )
  }
}
