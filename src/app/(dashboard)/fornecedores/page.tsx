"use client"

import { useState } from "react"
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Truck,
  Phone,
  Mail,
  Building,
} from "lucide-react"
import { formatarCNPJ, formatarTelefone, formatarMoeda } from "@/lib/formatters"

// Dados mock
const fornecedoresMock = [
  {
    id: "1",
    razaoSocial: "Bijuterias Brasil LTDA",
    nomeFantasia: "Bijuterias Brasil",
    cnpj: "12345678000190",
    telefone: "1133334444",
    email: "contato@bijuteriasbrasil.com.br",
    cidade: "São Paulo",
    estado: "SP",
    totalCompras: 15000.00,
  },
  {
    id: "2",
    razaoSocial: "Cosméticos & Cia LTDA",
    nomeFantasia: "Cosméticos & Cia",
    cnpj: "98765432000110",
    telefone: "1144445555",
    email: "vendas@cosmeticos.com.br",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    totalCompras: 28500.00,
  },
  {
    id: "3",
    razaoSocial: "Acessórios Fashion ME",
    nomeFantasia: "Fashion Acessórios",
    cnpj: "11223344000155",
    telefone: "1155556666",
    email: "fashion@acessorios.com.br",
    cidade: "Belo Horizonte",
    estado: "MG",
    totalCompras: 8750.00,
  },
]

export default function FornecedoresPage() {
  const [busca, setBusca] = useState("")
  const [dialogAberto, setDialogAberto] = useState(false)
  const [novoFornecedor, setNovoFornecedor] = useState({
    razaoSocial: "",
    nomeFantasia: "",
    cnpj: "",
    telefone: "",
    email: "",
    endereco: "",
    cidade: "",
    estado: "",
    observacoes: "",
  })

  const fornecedoresFiltrados = fornecedoresMock.filter(
    (f) =>
      f.razaoSocial.toLowerCase().includes(busca.toLowerCase()) ||
      f.nomeFantasia?.toLowerCase().includes(busca.toLowerCase()) ||
      f.cnpj.includes(busca)
  )

  const handleSalvar = () => {
    // TODO: Implementar salvamento
    console.log(novoFornecedor)
    setDialogAberto(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fornecedores</h1>
          <p className="text-muted-foreground">
            Gerencie seus fornecedores
          </p>
        </div>
        <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Fornecedor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Novo Fornecedor</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Razão Social *</Label>
                  <Input
                    value={novoFornecedor.razaoSocial}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, razaoSocial: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Nome Fantasia</Label>
                  <Input
                    value={novoFornecedor.nomeFantasia}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, nomeFantasia: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>CNPJ *</Label>
                  <Input
                    value={novoFornecedor.cnpj}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, cnpj: e.target.value })}
                    placeholder="00.000.000/0001-00"
                  />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={novoFornecedor.telefone}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, telefone: e.target.value })}
                    placeholder="(00) 0000-0000"
                  />
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={novoFornecedor.email}
                  onChange={(e) => setNovoFornecedor({ ...novoFornecedor, email: e.target.value })}
                />
              </div>
              <div>
                <Label>Endereço</Label>
                <Input
                  value={novoFornecedor.endereco}
                  onChange={(e) => setNovoFornecedor({ ...novoFornecedor, endereco: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Cidade</Label>
                  <Input
                    value={novoFornecedor.cidade}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, cidade: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Estado</Label>
                  <Input
                    value={novoFornecedor.estado}
                    onChange={(e) => setNovoFornecedor({ ...novoFornecedor, estado: e.target.value })}
                    placeholder="UF"
                    maxLength={2}
                  />
                </div>
              </div>
              <div>
                <Label>Observações</Label>
                <Textarea
                  value={novoFornecedor.observacoes}
                  onChange={(e) => setNovoFornecedor({ ...novoFornecedor, observacoes: e.target.value })}
                  placeholder="Informações adicionais sobre o fornecedor..."
                />
              </div>
              <Button onClick={handleSalvar} className="w-full">
                Salvar Fornecedor
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Fornecedores</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fornecedoresMock.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total em Compras</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatarMoeda(fornecedoresMock.reduce((acc, f) => acc + f.totalCompras, 0))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notas este mês</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
          </CardContent>
        </Card>
      </div>

      {/* Busca */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou CNPJ..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fornecedor</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Localização</TableHead>
                <TableHead className="text-right">Total Compras</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fornecedoresFiltrados.map((fornecedor) => (
                <TableRow key={fornecedor.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{fornecedor.nomeFantasia || fornecedor.razaoSocial}</p>
                      {fornecedor.nomeFantasia && (
                        <p className="text-sm text-muted-foreground">{fornecedor.razaoSocial}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {formatarCNPJ(fornecedor.cnpj)}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {fornecedor.telefone && (
                        <p className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3" />
                          {formatarTelefone(fornecedor.telefone)}
                        </p>
                      )}
                      {fornecedor.email && (
                        <p className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {fornecedor.email}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {fornecedor.cidade}, {fornecedor.estado}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatarMoeda(fornecedor.totalCompras)}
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
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          Ver notas de entrada
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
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
