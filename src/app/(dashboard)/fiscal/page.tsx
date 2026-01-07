"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Search,
  MoreHorizontal,
  Printer,
  Eye,
  FileText,
  Receipt,
  Send,
} from "lucide-react"
import { formatarMoeda, formatarDataHora } from "@/lib/formatters"

// Dados mock
const cuponsMock = [
  {
    id: "1",
    numero: 1,
    venda: 123,
    cliente: "Maria Silva",
    total: 174.90,
    impresso: true,
    createdAt: new Date(2026, 0, 6, 14, 30),
  },
  {
    id: "2",
    numero: 2,
    venda: 122,
    cliente: "Ana Oliveira",
    total: 90.00,
    impresso: true,
    createdAt: new Date(2026, 0, 6, 13, 45),
  },
  {
    id: "3",
    numero: 3,
    venda: 121,
    cliente: null,
    total: 240.00,
    impresso: false,
    createdAt: new Date(2026, 0, 6, 12, 20),
  },
]

const notasFiscaisMock = [
  {
    id: "1",
    numero: 1001,
    serie: 1,
    venda: 120,
    cliente: "Empresa ABC LTDA",
    total: 550.00,
    status: "EMITIDA",
    chaveAcesso: "35260100000000000000550010000010011234567890",
    createdAt: new Date(2026, 0, 5, 10, 30),
  },
]

export default function FiscalPage() {
  const [busca, setBusca] = useState("")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Documentos Fiscais</h1>
        <p className="text-muted-foreground">
          Cupons não fiscais e notas fiscais
        </p>
      </div>

      <Tabs defaultValue="cupons" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cupons" className="gap-2">
            <Receipt className="h-4 w-4" />
            Cupons Não Fiscais
          </TabsTrigger>
          <TabsTrigger value="nfe" className="gap-2">
            <FileText className="h-4 w-4" />
            Notas Fiscais (NF-e)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cupons">
          {/* Cards de resumo */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cupons Hoje</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cuponsMock.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Cupons</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatarMoeda(cuponsMock.reduce((acc, c) => acc + c.total, 0))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendentes Impressão</CardTitle>
                <Printer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {cuponsMock.filter((c) => !c.impresso).length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Busca */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por número do cupom ou venda..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tabela de cupons */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cupom</TableHead>
                    <TableHead>Venda</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cuponsMock.map((cupom) => (
                    <TableRow key={cupom.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">#{String(cupom.numero).padStart(6, "0")}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatarDataHora(cupom.createdAt)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>Venda #{cupom.venda}</TableCell>
                      <TableCell>{cupom.cliente || "Cliente avulso"}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatarMoeda(cupom.total)}
                      </TableCell>
                      <TableCell>
                        {cupom.impresso ? (
                          <Badge variant="default">Impresso</Badge>
                        ) : (
                          <Badge variant="secondary">Pendente</Badge>
                        )}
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
                              <Eye className="mr-2 h-4 w-4" />
                              Visualizar
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Printer className="mr-2 h-4 w-4" />
                              Imprimir
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Send className="mr-2 h-4 w-4" />
                              Enviar WhatsApp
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
        </TabsContent>

        <TabsContent value="nfe">
          <Card>
            <CardHeader>
              <CardTitle>Notas Fiscais Eletrônicas</CardTitle>
              <CardDescription>
                A integração com NF-e/NFC-e requer configuração de certificado digital
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notasFiscaisMock.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nota</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notasFiscaisMock.map((nota) => (
                      <TableRow key={nota.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              NF-e {nota.numero} / Série {nota.serie}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {nota.chaveAcesso.substring(0, 25)}...
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{nota.cliente}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatarMoeda(nota.total)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={nota.status === "EMITIDA" ? "default" : "destructive"}
                            className={nota.status === "EMITIDA" ? "bg-green-100 text-green-800" : ""}
                          >
                            {nota.status}
                          </Badge>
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
                                <FileText className="mr-2 h-4 w-4" />
                                Download DANFE (PDF)
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <FileText className="mr-2 h-4 w-4" />
                                Download XML
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma nota fiscal emitida</p>
                  <p className="text-sm mt-2">
                    Configure o certificado digital em Configurações para emitir NF-e
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
