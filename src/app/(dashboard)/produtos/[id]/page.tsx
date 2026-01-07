import { notFound } from "next/navigation"
import { ProdutoForm } from "@/components/forms/produto-form"
import prisma from "@/lib/prisma"

interface EditarProdutoPageProps {
  params: Promise<{ id: string }>
}

export default async function EditarProdutoPage({ params }: EditarProdutoPageProps) {
  const { id } = await params

  const produto = await prisma.produto.findUnique({
    where: { id },
    include: {
      categoria: true,
      subcategoria: true,
    },
  })

  if (!produto) {
    notFound()
  }

  // Converter Decimal para number
  const produtoData = {
    id: produto.id,
    nome: produto.nome,
    descricao: produto.descricao,
    codigoBarras: produto.codigoBarras,
    categoriaId: produto.categoriaId,
    subcategoriaId: produto.subcategoriaId,
    marca: produto.marca,
    precoCusto: Number(produto.precoCusto),
    precoVenda: Number(produto.precoVenda),
    estoqueAtual: produto.estoqueAtual,
    estoqueMinimo: produto.estoqueMinimo,
    unidade: produto.unidade,
    ncm: produto.ncm,
    ativo: produto.ativo,
  }

  return (
    <div className="container max-w-4xl py-6">
      <ProdutoForm produto={produtoData} />
    </div>
  )
}
