"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Loader2, Save, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { formatarMoeda, calcularMargemLucro } from "@/lib/formatters"

const produtoSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(255),
  descricao: z.string().optional(),
  codigoBarras: z.string().optional(),
  categoriaId: z.string().min(1, "Categoria é obrigatória"),
  subcategoriaId: z.string().optional(),
  marca: z.string().optional(),
  precoCusto: z.coerce.number().min(0, "Custo deve ser positivo"),
  precoVenda: z.coerce.number().min(0.01, "Preço de venda deve ser maior que zero"),
  estoqueAtual: z.coerce.number().min(0).default(0),
  estoqueMinimo: z.coerce.number().min(0).default(5),
  unidade: z.string().default("UN"),
  ncm: z.string().optional(),
  ativo: z.boolean().default(true),
})

type ProdutoFormData = z.infer<typeof produtoSchema>

interface Categoria {
  id: string
  nome: string
  subcategorias: { id: string; nome: string }[]
}

interface ProdutoFormProps {
  produto?: {
    id: string
    nome: string
    descricao: string | null
    codigoBarras: string | null
    categoriaId: string
    subcategoriaId: string | null
    marca: string | null
    precoCusto: number
    precoVenda: number
    estoqueAtual: number
    estoqueMinimo: number
    unidade: string
    ncm: string | null
    ativo: boolean
  }
}

export function ProdutoForm({ produto }: ProdutoFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [subcategorias, setSubcategorias] = useState<{ id: string; nome: string }[]>([])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProdutoFormData>({
    resolver: zodResolver(produtoSchema),
    defaultValues: produto
      ? {
          nome: produto.nome,
          descricao: produto.descricao || "",
          codigoBarras: produto.codigoBarras || "",
          categoriaId: produto.categoriaId,
          subcategoriaId: produto.subcategoriaId || "",
          marca: produto.marca || "",
          precoCusto: Number(produto.precoCusto),
          precoVenda: Number(produto.precoVenda),
          estoqueAtual: produto.estoqueAtual,
          estoqueMinimo: produto.estoqueMinimo,
          unidade: produto.unidade,
          ncm: produto.ncm || "",
          ativo: produto.ativo,
        }
      : {
          nome: "",
          descricao: "",
          codigoBarras: "",
          categoriaId: "",
          subcategoriaId: "",
          marca: "",
          precoCusto: 0,
          precoVenda: 0,
          estoqueAtual: 0,
          estoqueMinimo: 5,
          unidade: "UN",
          ncm: "",
          ativo: true,
        },
  })

  const precoCusto = watch("precoCusto")
  const precoVenda = watch("precoVenda")
  const categoriaId = watch("categoriaId")
  const ativo = watch("ativo")

  // Calcular margem de lucro
  const margem = precoCusto > 0 ? calcularMargemLucro(precoCusto, precoVenda) : 0

  // Buscar categorias
  useEffect(() => {
    async function fetchCategorias() {
      try {
        const res = await fetch("/api/categorias")
        if (res.ok) {
          const data = await res.json()
          setCategorias(data)
        }
      } catch (error) {
        console.error("Erro ao buscar categorias:", error)
      }
    }
    fetchCategorias()
  }, [])

  // Atualizar subcategorias quando categoria mudar
  useEffect(() => {
    if (categoriaId) {
      const categoria = categorias.find((c) => c.id === categoriaId)
      setSubcategorias(categoria?.subcategorias || [])
    } else {
      setSubcategorias([])
    }
  }, [categoriaId, categorias])

  async function onSubmit(data: ProdutoFormData) {
    setLoading(true)
    try {
      const url = produto ? `/api/produtos/${produto.id}` : "/api/produtos"
      const method = produto ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          subcategoriaId: data.subcategoriaId || null,
          descricao: data.descricao || null,
          codigoBarras: data.codigoBarras || null,
          marca: data.marca || null,
          ncm: data.ncm || null,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Erro ao salvar produto")
      }

      toast.success(produto ? "Produto atualizado com sucesso!" : "Produto cadastrado com sucesso!")
      router.push("/produtos")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar produto")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/produtos">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {produto ? "Editar Produto" : "Novo Produto"}
          </h1>
          <p className="text-muted-foreground">
            {produto ? "Atualize as informações do produto" : "Cadastre um novo produto no sistema"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Informações Básicas */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome do Produto *</Label>
              <Input
                id="nome"
                {...register("nome")}
                placeholder="Ex: Brinco Argola Dourada"
              />
              {errors.nome && (
                <p className="text-sm text-destructive">{errors.nome.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Input
                id="descricao"
                {...register("descricao")}
                placeholder="Descrição detalhada do produto"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="codigoBarras">Código de Barras</Label>
              <Input
                id="codigoBarras"
                {...register("codigoBarras")}
                placeholder="Ex: 7891234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="marca">Marca</Label>
              <Input
                id="marca"
                {...register("marca")}
                placeholder="Ex: Fashion Gold"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="ativo"
                checked={ativo}
                onCheckedChange={(checked) => setValue("ativo", checked as boolean)}
              />
              <Label htmlFor="ativo">Produto ativo</Label>
            </div>
          </CardContent>
        </Card>

        {/* Categoria e Classificação */}
        <Card>
          <CardHeader>
            <CardTitle>Categoria e Classificação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Select
                value={categoriaId}
                onValueChange={(value) => {
                  setValue("categoriaId", value)
                  setValue("subcategoriaId", "")
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoriaId && (
                <p className="text-sm text-destructive">{errors.categoriaId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Subcategoria</Label>
              <Select
                value={watch("subcategoriaId") || ""}
                onValueChange={(value) => setValue("subcategoriaId", value)}
                disabled={!categoriaId || subcategorias.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a subcategoria" />
                </SelectTrigger>
                <SelectContent>
                  {subcategorias.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unidade">Unidade</Label>
                <Select
                  value={watch("unidade")}
                  onValueChange={(value) => setValue("unidade", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UN">UN - Unidade</SelectItem>
                    <SelectItem value="CX">CX - Caixa</SelectItem>
                    <SelectItem value="KG">KG - Quilograma</SelectItem>
                    <SelectItem value="PC">PC - Peça</SelectItem>
                    <SelectItem value="PAR">PAR - Par</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ncm">NCM (Fiscal)</Label>
                <Input
                  id="ncm"
                  {...register("ncm")}
                  placeholder="Ex: 7117.19.00"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preços */}
        <Card>
          <CardHeader>
            <CardTitle>Preços</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="precoCusto">Preço de Custo *</Label>
                <Input
                  id="precoCusto"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register("precoCusto")}
                  placeholder="0,00"
                />
                {errors.precoCusto && (
                  <p className="text-sm text-destructive">{errors.precoCusto.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="precoVenda">Preço de Venda *</Label>
                <Input
                  id="precoVenda"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register("precoVenda")}
                  placeholder="0,00"
                />
                {errors.precoVenda && (
                  <p className="text-sm text-destructive">{errors.precoVenda.message}</p>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Margem de Lucro:</span>
                <span className={`text-lg font-bold ${margem > 0 ? "text-green-600" : "text-red-600"}`}>
                  {margem.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Lucro por unidade:</span>
                <span className="font-medium">
                  {formatarMoeda(precoVenda - precoCusto)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Estoque */}
        <Card>
          <CardHeader>
            <CardTitle>Estoque</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="estoqueAtual">Estoque Atual</Label>
                <Input
                  id="estoqueAtual"
                  type="number"
                  min="0"
                  {...register("estoqueAtual")}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estoqueMinimo">Estoque Mínimo</Label>
                <Input
                  id="estoqueMinimo"
                  type="number"
                  min="0"
                  {...register("estoqueMinimo")}
                  placeholder="5"
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              O sistema alertará quando o estoque ficar abaixo do mínimo configurado.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/produtos">Cancelar</Link>
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {produto ? "Atualizar Produto" : "Cadastrar Produto"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
