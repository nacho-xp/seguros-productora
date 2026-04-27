"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"

interface Aseguradora {
  id: number
  nombre: string
  telefono: string | null
  email: string | null
  contactoComercial: string | null
  createdAt: string
}

export default function AseguradorasPage() {
  const [aseguradoras, setAseguradoras] = useState<Aseguradora[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Aseguradora | null>(null)
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "", contactoComercial: "" })

  useEffect(() => { fetch("/api/aseguradoras").then(r => r.json()).then(setAseguradoras) }, [])

  function openCreate() {
    setEditing(null)
    setForm({ nombre: "", telefono: "", email: "", contactoComercial: "" })
    setIsOpen(true)
  }

  function openEdit(a: Aseguradora) {
    setEditing(a)
    setForm({ nombre: a.nombre, telefono: a.telefono || "", email: a.email || "", contactoComercial: a.contactoComercial || "" })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/aseguradoras/${editing.id}` : "/api/aseguradoras"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    if (res.ok) {
      toast.success(editing ? "Actualizada" : "Creada")
      setIsOpen(false)
      fetch("/api/aseguradoras").then(r => r.json()).then(setAseguradoras)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar?")) return
    await fetch(`/api/aseguradoras/${id}`, { method: "DELETE" })
    toast.success("Eliminada")
    fetch("/api/aseguradoras").then(r => r.json()).then(setAseguradoras)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Aseguradoras</h1>
          <p className="text-gray-500 mt-1">Compañías de seguros asociadas</p>
        </div>
        <Button onClick={openCreate}>Nueva Aseguradora</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Contacto Comercial</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {aseguradoras.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.nombre}</TableCell>
                <TableCell>{a.telefono || "-"}</TableCell>
                <TableCell>{a.email || "-"}</TableCell>
                <TableCell>{a.contactoComercial || "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(a)} className="mr-2">Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(a.id)}>Eliminar</Button>
                </TableCell>
              </TableRow>
            ))}
            {aseguradoras.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">No hay aseguradoras registradas</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar Aseguradora" : "Nueva Aseguradora"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Nombre</Label><Input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Teléfono</Label><Input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} /></div>
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            </div>
            <div><Label>Contacto Comercial</Label><Input value={form.contactoComercial} onChange={e => setForm({...form, contactoComercial: e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit}>{editing ? "Actualizar" : "Crear"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}