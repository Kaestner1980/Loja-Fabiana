"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Building, Printer, Settings, User, Save } from "lucide-react"
import { toast } from "sonner"

export default function ConfiguracoesPage() {
  const [loja, setLoja] = useState({
    nomeFantasia: "Bijuterias & Make",
    razaoSocial: "",
    cnpj: "",
    inscricaoEstadual: "",
    telefone: "",
    email: "",
    endereco: "",
    cidade: "",
    estado: "",
    cep: "",
  })

  const [impressora, setImpressora] = useState({
    tipo: "58mm",
    porta: "",
  })

  const handleSalvarLoja = () => {
    toast.success("Configurações da loja salvas!")
  }

  const handleSalvarImpressora = () => {
    toast.success("Configurações de impressão salvas!")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">
          Gerencie as configurações do sistema
        </p>
      </div>

      <Tabs defaultValue="loja" className="space-y-4">
        <TabsList>
          <TabsTrigger value="loja" className="gap-2">
            <Building className="h-4 w-4" />
            Dados da Loja
          </TabsTrigger>
          <TabsTrigger value="impressao" className="gap-2">
            <Printer className="h-4 w-4" />
            Impressão
          </TabsTrigger>
          <TabsTrigger value="sistema" className="gap-2">
            <Settings className="h-4 w-4" />
            Sistema
          </TabsTrigger>
          <TabsTrigger value="usuarios" className="gap-2">
            <User className="h-4 w-4" />
            Usuários
          </TabsTrigger>
        </TabsList>

        <TabsContent value="loja">
          <Card>
            <CardHeader>
              <CardTitle>Dados da Loja</CardTitle>
              <CardDescription>
                Informações que aparecerão nos cupons e documentos fiscais
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Nome Fantasia *</Label>
                  <Input
                    value={loja.nomeFantasia}
                    onChange={(e) => setLoja({ ...loja, nomeFantasia: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Razão Social</Label>
                  <Input
                    value={loja.razaoSocial}
                    onChange={(e) => setLoja({ ...loja, razaoSocial: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>CNPJ</Label>
                  <Input
                    value={loja.cnpj}
                    onChange={(e) => setLoja({ ...loja, cnpj: e.target.value })}
                    placeholder="00.000.000/0001-00"
                  />
                </div>
                <div>
                  <Label>Inscrição Estadual</Label>
                  <Input
                    value={loja.inscricaoEstadual}
                    onChange={(e) => setLoja({ ...loja, inscricaoEstadual: e.target.value })}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={loja.telefone}
                    onChange={(e) => setLoja({ ...loja, telefone: e.target.value })}
                    placeholder="(00) 0000-0000"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={loja.email}
                    onChange={(e) => setLoja({ ...loja, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Endereço</Label>
                <Input
                  value={loja.endereco}
                  onChange={(e) => setLoja({ ...loja, endereco: e.target.value })}
                  placeholder="Rua, número, bairro"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label>Cidade</Label>
                  <Input
                    value={loja.cidade}
                    onChange={(e) => setLoja({ ...loja, cidade: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Estado</Label>
                  <Input
                    value={loja.estado}
                    onChange={(e) => setLoja({ ...loja, estado: e.target.value })}
                    placeholder="UF"
                    maxLength={2}
                  />
                </div>
                <div>
                  <Label>CEP</Label>
                  <Input
                    value={loja.cep}
                    onChange={(e) => setLoja({ ...loja, cep: e.target.value })}
                    placeholder="00000-000"
                  />
                </div>
              </div>

              <Button onClick={handleSalvarLoja}>
                <Save className="mr-2 h-4 w-4" />
                Salvar Configurações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impressao">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Impressão</CardTitle>
              <CardDescription>
                Configure a impressora térmica para cupons
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Largura do Papel</Label>
                  <Select
                    value={impressora.tipo}
                    onValueChange={(v) => setImpressora({ ...impressora, tipo: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="58mm">58mm (48 caracteres)</SelectItem>
                      <SelectItem value="80mm">80mm (64 caracteres)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Impressora</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a impressora" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Impressora Padrão</SelectItem>
                      <SelectItem value="usb">USB - POS-58</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border p-4 bg-muted/50">
                <h4 className="font-medium mb-2">Prévia do Cupom</h4>
                <pre className="text-xs font-mono whitespace-pre-wrap">
{`========================================
         ${loja.nomeFantasia}
----------------------------------------
${loja.cnpj ? `CNPJ: ${loja.cnpj}` : 'CNPJ: 00.000.000/0001-00'}
${loja.endereco || 'Rua Exemplo, 123 - Centro'}
Tel: ${loja.telefone || '(00) 0000-0000'}
----------------------------------------
CUPOM NÃO FISCAL
Data: 06/01/2026 14:30
Cupom Nº: 000001
----------------------------------------
ITEM              QTD   UNIT    TOTAL
----------------------------------------
Brinco Argola      2   25,00    50,00
Batom Matte        1   35,00    35,00
----------------------------------------
TOTAL:                          85,00
----------------------------------------
Forma Pgto: PIX
----------------------------------------
Obrigado pela preferência!
Volte sempre!
========================================`}
                </pre>
              </div>

              <Button onClick={handleSalvarImpressora}>
                <Save className="mr-2 h-4 w-4" />
                Salvar Configurações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sistema">
          <Card>
            <CardHeader>
              <CardTitle>Configurações do Sistema</CardTitle>
              <CardDescription>
                Preferências gerais do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Tema Escuro</p>
                  <p className="text-sm text-muted-foreground">
                    Ativar modo escuro na interface
                  </p>
                </div>
                <Button variant="outline">Em breve</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Sons de Notificação</p>
                  <p className="text-sm text-muted-foreground">
                    Tocar som ao adicionar produto no PDV
                  </p>
                </div>
                <Button variant="outline">Em breve</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Backup Automático</p>
                  <p className="text-sm text-muted-foreground">
                    Realizar backup diário dos dados
                  </p>
                </div>
                <Button variant="outline">Em breve</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usuarios">
          <Card>
            <CardHeader>
              <CardTitle>Usuários do Sistema</CardTitle>
              <CardDescription>
                Gerencie os usuários e permissões
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Gerenciamento de usuários em desenvolvimento</p>
                <p className="text-sm mt-2">
                  Em breve você poderá cadastrar vendedores e definir permissões
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
