"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface Cliente {
  id: number
  tipoPersona: string
  nombre: string | null
  razonSocial: string | null
  dniCuit: string
  telefono: string | null
  email: string | null
  direccion: string | null
  fechaAlta: string
  observaciones: string | null
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [form, setForm] = useState({
    tipoPersona: "fisica",
    nombre: "",
    razonSocial: "",
    dniCuit: "",
    telefono: "",
    email: "",
    direccion: "",
    observaciones: "",
  })

  useEffect(() => {
    fetchClientes()
  }, [])

  async function fetchClientes() {
    const res = await fetch("/api/clientes")
    const data = await res.json()
    setClientes(data)
  }

  function openCreate() {
    setEditingCliente(null)
    setForm({
      tipoPersona: "fisica",
      nombre: "",
      razonSocial: "",
      dniCuit: "",
      telefono: "",
      email: "",
      direccion: "",
      observaciones: "",
    })
    setIsOpen(true)
  }

  function openEdit(cliente: Cliente) {
    setEditingCliente(cliente)
    setForm({
      tipoPersona: cliente.tipoPersona,
      nombre: cliente.nombre || "",
      razonSocial: cliente.razonSocial || "",
      dniCuit: cliente.dniCuit,
      telefono: cliente.telefono || "",
      email: cliente.email || "",
      direccion: cliente.direccion || "",
      observaciones: cliente.observaciones || "",
    })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const method = editingCliente ? "PUT" : "POST"
    const url = editingCliente ? `/api/clientes/${editingCliente.id}` : "/api/clientes"
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast.success(editingCliente ? "Cliente actualizado" : "Cliente creado")
      setIsOpen(false)
      fetchClientes()
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este cliente?")) return
    await fetch(`/api/clientes/${id}`, { method: "DELETE" })
    toast.success("Cliente eliminado")
    fetchClientes()
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">Gestión de clientes asegurados</p>
        </div>
        <Button onClick={openCreate}>Nuevo Cliente</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre / Razón Social</TableHead>
              <TableHead>DNI/CUIT</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientes.map((cliente) => (
              <TableRow key={cliente.id}>
                <TableCell className="font-medium">
                  {cliente.tipoPersona === "fisica" ? cliente.nombre : cliente.razonSocial}
                </TableCell>
                <TableCell>{cliente.dniCuit}</TableCell>
                <TableCell>
                  <Badge variant={cliente.tipoPersona === "fisica" ? "default" : "secondary"}>
                    {cliente.tipoPersona === "fisica" ? "Física" : "Jurídica"}
                  </Badge>
                </TableCell>
                <TableCell>{cliente.telefono || "-"}</TableCell>
                <TableCell>{cliente.email || "-"}</TableCell>
                <TableCell>
                  <Badge variant="outline">Activo</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(cliente)} className="mr-2">
                    Editar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(cliente.id)}>
                    Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {clientes.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No hay clientes registrados
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCliente ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select value={form.tipoPersona} onValueChange={(v) => setForm({ ...form, tipoPersona: v || "" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fisica">Persona Física</SelectItem>
                    <SelectItem value="juridica">Persona Jurídica</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>DNI/CUIT</Label>
                <Input value={form.dniCuit} onChange={(e) => setForm({ ...form, dniCuit: e.target.value })} />
              </div>
            </div>
            {form.tipoPersona === "fisica" ? (
              <div>
                <Label>Nombre</Label>
                <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              </div>
            ) : (
              <div>
                <Label>Razón Social</Label>
                <Input value={form.razonSocial} onChange={(e) => setForm({ ...form, razonSocial: e.target.value })} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Teléfono</Label>
                <Input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Dirección</Label>
              <Input value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
            </div>
            <div>
              <Label>Observaciones</Label>
              <Input value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit}>{editingCliente ? "Actualizar" : "Crear"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}