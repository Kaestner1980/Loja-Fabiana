import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { neon } from "@neondatabase/serverless"
import * as dotenv from "dotenv"
import { resolve } from "path"

// Carregar .env do diretório raiz PRIMEIRO
dotenv.config({ path: resolve(__dirname, "../.env") })

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error("DATABASE_URL não está definida no arquivo .env")
}

console.log("Conectando ao banco de dados Neon...")
console.log("URL:", connectionString.substring(0, 50) + "...")

// Usar neon() com HTTP (funciona em Node.js sem WebSocket)
const sql = neon(connectionString)
const adapter = new PrismaNeon({ connectionString } as never)
const prisma = new PrismaClient({ adapter })

// Helper para criar ou retornar existente (sem transação)
async function findOrCreateCategoria(nome: string, descricao: string) {
  const existing = await prisma.categoria.findUnique({ where: { nome } })
  if (existing) return existing
  return prisma.categoria.create({ data: { nome, descricao } })
}

async function findOrCreateSubcategoria(nome: string, categoriaId: string) {
  const existing = await prisma.subcategoria.findFirst({
    where: { nome, categoriaId }
  })
  if (existing) return existing
  return prisma.subcategoria.create({ data: { nome, categoriaId } })
}

async function findOrCreateUsuario(email: string, data: { nome: string; senha: string; role: "ADMIN" | "VENDEDOR" }) {
  const existing = await prisma.usuario.findUnique({ where: { email } })
  if (existing) return existing
  return prisma.usuario.create({ data: { ...data, email } })
}

async function findOrCreateProduto(codigoBarras: string, data: Record<string, unknown>) {
  const existing = await prisma.produto.findUnique({ where: { codigoBarras } })
  if (existing) return existing
  return prisma.produto.create({ data: data as never })
}

async function findOrCreateCliente(cpfCnpj: string, data: Record<string, unknown>) {
  const existing = await prisma.cliente.findUnique({ where: { cpfCnpj } })
  if (existing) return existing
  return prisma.cliente.create({ data: data as never })
}

async function findOrCreateConfig(id: string, data: Record<string, unknown>) {
  const existing = await prisma.configuracaoLoja.findUnique({ where: { id } })
  if (existing) return existing
  return prisma.configuracaoLoja.create({ data: { id, ...data } as never })
}

async function main() {
  console.log("Iniciando seed do banco de dados...")

  // Criar categorias
  console.log("Criando categorias...")
  const categoriaBijuterias = await findOrCreateCategoria("Bijuterias", "Bijuterias e acessórios de moda")
  const categoriaMaquiagem = await findOrCreateCategoria("Maquiagem", "Produtos de maquiagem e beleza")
  const categoriaAcessorios = await findOrCreateCategoria("Acessórios", "Acessórios diversos para cabelo e outros")

  // Criar subcategorias - Bijuterias
  console.log("Criando subcategorias...")
  const subBrincos = await findOrCreateSubcategoria("Brincos", categoriaBijuterias.id)
  const subColares = await findOrCreateSubcategoria("Colares", categoriaBijuterias.id)
  const subPulseiras = await findOrCreateSubcategoria("Pulseiras", categoriaBijuterias.id)
  const subAneis = await findOrCreateSubcategoria("Anéis", categoriaBijuterias.id)

  // Criar subcategorias - Maquiagem
  const subLabios = await findOrCreateSubcategoria("Lábios", categoriaMaquiagem.id)
  const subOlhos = await findOrCreateSubcategoria("Olhos", categoriaMaquiagem.id)
  const subRosto = await findOrCreateSubcategoria("Rosto", categoriaMaquiagem.id)
  const subUnhas = await findOrCreateSubcategoria("Unhas", categoriaMaquiagem.id)

  // Criar subcategorias - Acessórios
  const subCabelo = await findOrCreateSubcategoria("Cabelo", categoriaAcessorios.id)
  const subBolsas = await findOrCreateSubcategoria("Bolsas", categoriaAcessorios.id)

  // Criar usuário admin
  console.log("Criando usuários...")
  await findOrCreateUsuario("admin@loja.com", {
    nome: "Administrador",
    senha: "$2b$10$EIXvYjv4gBKrVZi4Rk6LiOVS7jJZvOXyFrUwdTqJqKL8r7vF5.qjW",
    role: "ADMIN",
  })

  const vendedor = await findOrCreateUsuario("vendedor@loja.com", {
    nome: "Vendedor Padrão",
    senha: "$2b$10$EIXvYjv4gBKrVZi4Rk6LiOVS7jJZvOXyFrUwdTqJqKL8r7vF5.qjW",
    role: "VENDEDOR",
  })

  // Criar produtos de exemplo
  console.log("Criando produtos de exemplo...")
  const produtos = [
    {
      nome: "Brinco Argola Dourada",
      codigoBarras: "7891234560001",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subBrincos.id,
      precoCusto: 8.50,
      precoVenda: 25.00,
      estoqueAtual: 50,
      estoqueMinimo: 10,
      marca: "Fashion Gold",
    },
    {
      nome: "Brinco Gota Cristal",
      codigoBarras: "7891234560002",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subBrincos.id,
      precoCusto: 12.00,
      precoVenda: 35.00,
      estoqueAtual: 30,
      estoqueMinimo: 5,
      marca: "Crystal Shine",
    },
    {
      nome: "Colar Corrente Prata",
      codigoBarras: "7891234560003",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subColares.id,
      precoCusto: 15.00,
      precoVenda: 45.00,
      estoqueAtual: 25,
      estoqueMinimo: 5,
      marca: "Silver Style",
    },
    {
      nome: "Colar Choker Veludo",
      codigoBarras: "7891234560004",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subColares.id,
      precoCusto: 6.00,
      precoVenda: 18.00,
      estoqueAtual: 40,
      estoqueMinimo: 8,
      marca: "Velvet Dreams",
    },
    {
      nome: "Pulseira Berloques",
      codigoBarras: "7891234560005",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subPulseiras.id,
      precoCusto: 20.00,
      precoVenda: 55.00,
      estoqueAtual: 20,
      estoqueMinimo: 5,
      marca: "Charm Collection",
    },
    {
      nome: "Anel Ajustável Flor",
      codigoBarras: "7891234560006",
      categoriaId: categoriaBijuterias.id,
      subcategoriaId: subAneis.id,
      precoCusto: 5.00,
      precoVenda: 15.00,
      estoqueAtual: 60,
      estoqueMinimo: 10,
      marca: "Flower Ring",
    },
    {
      nome: "Batom Matte Vermelho",
      codigoBarras: "7891234560011",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subLabios.id,
      precoCusto: 8.00,
      precoVenda: 22.00,
      estoqueAtual: 45,
      estoqueMinimo: 10,
      marca: "Beauty Max",
    },
    {
      nome: "Gloss Labial Rosa",
      codigoBarras: "7891234560012",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subLabios.id,
      precoCusto: 6.00,
      precoVenda: 18.00,
      estoqueAtual: 35,
      estoqueMinimo: 8,
      marca: "Glow Lips",
    },
    {
      nome: "Paleta Sombras Nude",
      codigoBarras: "7891234560013",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subOlhos.id,
      precoCusto: 25.00,
      precoVenda: 65.00,
      estoqueAtual: 15,
      estoqueMinimo: 5,
      marca: "Nude Palette",
    },
    {
      nome: "Máscara Cílios Volume",
      codigoBarras: "7891234560014",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subOlhos.id,
      precoCusto: 12.00,
      precoVenda: 32.00,
      estoqueAtual: 28,
      estoqueMinimo: 8,
      marca: "Lash Pro",
    },
    {
      nome: "Base Líquida Clara",
      codigoBarras: "7891234560015",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subRosto.id,
      precoCusto: 18.00,
      precoVenda: 48.00,
      estoqueAtual: 22,
      estoqueMinimo: 5,
      marca: "Skin Perfect",
    },
    {
      nome: "Pó Compacto Médio",
      codigoBarras: "7891234560016",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subRosto.id,
      precoCusto: 14.00,
      precoVenda: 38.00,
      estoqueAtual: 18,
      estoqueMinimo: 5,
      marca: "Powder Glow",
    },
    {
      nome: "Esmalte Vermelho Clássico",
      codigoBarras: "7891234560017",
      categoriaId: categoriaMaquiagem.id,
      subcategoriaId: subUnhas.id,
      precoCusto: 4.00,
      precoVenda: 12.00,
      estoqueAtual: 80,
      estoqueMinimo: 15,
      marca: "Color Nails",
    },
    {
      nome: "Tiara Laço Veludo",
      codigoBarras: "7891234560021",
      categoriaId: categoriaAcessorios.id,
      subcategoriaId: subCabelo.id,
      precoCusto: 8.00,
      precoVenda: 22.00,
      estoqueAtual: 30,
      estoqueMinimo: 8,
      marca: "Hair Fashion",
    },
    {
      nome: "Presilha Pérolas",
      codigoBarras: "7891234560022",
      categoriaId: categoriaAcessorios.id,
      subcategoriaId: subCabelo.id,
      precoCusto: 5.00,
      precoVenda: 15.00,
      estoqueAtual: 45,
      estoqueMinimo: 10,
      marca: "Pearl Clip",
    },
    {
      nome: "Necessaire Rosa",
      codigoBarras: "7891234560023",
      categoriaId: categoriaAcessorios.id,
      subcategoriaId: subBolsas.id,
      precoCusto: 12.00,
      precoVenda: 35.00,
      estoqueAtual: 20,
      estoqueMinimo: 5,
      marca: "Pink Bag",
    },
  ]

  for (const produto of produtos) {
    await findOrCreateProduto(produto.codigoBarras, produto)
  }

  // Criar clientes de exemplo
  console.log("Criando clientes de exemplo...")
  await findOrCreateCliente("12345678901", {
    nome: "Maria Silva",
    cpfCnpj: "12345678901",
    telefone: "(11) 99999-0001",
    email: "maria@email.com",
    cidade: "São Paulo",
    estado: "SP",
  })

  await findOrCreateCliente("98765432100", {
    nome: "Ana Santos",
    cpfCnpj: "98765432100",
    telefone: "(11) 99999-0002",
    email: "ana@email.com",
    cidade: "São Paulo",
    estado: "SP",
  })

  await findOrCreateCliente("11122233344", {
    nome: "Juliana Oliveira",
    cpfCnpj: "11122233344",
    telefone: "(11) 99999-0003",
    email: "juliana@email.com",
    cidade: "Campinas",
    estado: "SP",
  })

  // Criar configuração da loja
  console.log("Criando configuração da loja...")
  await findOrCreateConfig("config-principal", {
    nomeFantasia: "Fabi Bijuterias & Make",
    razaoSocial: "Fabi Bijuterias e Maquiagem LTDA",
    telefone: "(11) 99999-0000",
    email: "contato@fabibijuterias.com.br",
    endereco: "Rua das Flores, 123",
    cidade: "São Paulo",
    estado: "SP",
    cep: "01234-567",
  })

  // Verificar se já existem vendas
  const vendasExistentes = await prisma.venda.count()
  if (vendasExistentes === 0) {
    console.log("Criando vendas de exemplo...")
    const produtosDB = await prisma.produto.findMany({ take: 5 })
    const clientesDB = await prisma.cliente.findMany({ take: 2 })

    if (produtosDB.length >= 4 && vendedor) {
      // Criar venda 1 (sem nested create para evitar transação implícita)
      const venda1 = await prisma.venda.create({
        data: {
          vendedorId: vendedor.id,
          clienteId: clientesDB[0]?.id || null,
          subtotal: 85.00,
          desconto: 0,
          total: 85.00,
          status: "FINALIZADA",
        },
      })

      // Criar itens da venda separadamente
      await prisma.itemVenda.create({
        data: {
          vendaId: venda1.id,
          produtoId: produtosDB[0].id,
          quantidade: 2,
          precoUnitario: 25.00,
          desconto: 0,
          total: 50.00,
        },
      })

      await prisma.itemVenda.create({
        data: {
          vendaId: venda1.id,
          produtoId: produtosDB[1].id,
          quantidade: 1,
          precoUnitario: 35.00,
          desconto: 0,
          total: 35.00,
        },
      })

      await prisma.pagamento.create({
        data: {
          vendaId: venda1.id,
          formaPagamento: "PIX",
          valor: 85.00,
        },
      })

      // Criar venda 2
      const venda2 = await prisma.venda.create({
        data: {
          vendedorId: vendedor.id,
          clienteId: clientesDB[1]?.id || null,
          subtotal: 65.00,
          desconto: 5.00,
          total: 60.00,
          status: "FINALIZADA",
        },
      })

      await prisma.itemVenda.create({
        data: {
          vendaId: venda2.id,
          produtoId: produtosDB[2].id,
          quantidade: 1,
          precoUnitario: 45.00,
          desconto: 5.00,
          total: 40.00,
        },
      })

      await prisma.itemVenda.create({
        data: {
          vendaId: venda2.id,
          produtoId: produtosDB[3].id,
          quantidade: 1,
          precoUnitario: 18.00,
          desconto: 0,
          total: 18.00,
        },
      })

      await prisma.pagamento.create({
        data: {
          vendaId: venda2.id,
          formaPagamento: "CARTAO_CREDITO",
          valor: 60.00,
          bandeira: "Visa",
        },
      })

      console.log("Vendas de exemplo criadas!")
    }
  }

  console.log("Seed concluído com sucesso!")

  // Mostrar resumo
  const counts = {
    categorias: await prisma.categoria.count(),
    subcategorias: await prisma.subcategoria.count(),
    produtos: await prisma.produto.count(),
    usuarios: await prisma.usuario.count(),
    clientes: await prisma.cliente.count(),
    vendas: await prisma.venda.count(),
  }
  console.log(counts)
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
