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

interface Poliza { id: number; numeroPoliza: string }
interface Bien {
  id: number; idPoliza: number; tipoBien: string; descripcion: string | null; identificador: string
  poliza?: Poliza
}

const tiposBien = ["auto", "vivienda", "moto", "bicicleta", "comercio", "equipo", "otro"]

export default function BienesPage() {
  const [bienes, setBienes] = useState<Bien[]>([])
  const [polizas, setPolizas] = useState<Poliza[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Bien | null>(null)
  const [form, setForm] = useState({ idPoliza: "", tipoBien: "auto", descripcion: "", identificador: "" })

  useEffect(() => {
    Promise.all([
      fetch("/api/bienes").then(r => r.json()),
      fetch("/api/polizas").then(r => r.json())
    ]).then(([b, p]) => { setBienes(b); setPolizas(p) })
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({ idPoliza: "", tipoBien: "auto", descripcion: "", identificador: "" })
    setIsOpen(true)
  }

  function openEdit(b: Bien) {
    setEditing(b)
    setForm({ idPoliza: String(b.idPoliza), tipoBien: b.tipoBien, descripcion: b.descripcion || "", identificador: b.identificador })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const payload = { ...form, idPoliza: parseInt(form.idPoliza) }
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/bienes/${editing.id}` : "/api/bienes"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    if (res.ok) {
      toast.success(editing ? "Actualizado" : "Creado")
      setIsOpen(false)
      fetch("/api/bienes").then(r => r.json()).then(setBienes)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar?")) return
    await fetch(`/api/bienes/${id}`, { method: "DELETE" })
    toast.success("Eliminado")
    fetch("/api/bienes").then(r => r.json()).then(setBienes)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-gray-900">Bienes Asegurados</h1><p className="text-gray-500 mt-1">Bienes registrados en pólizas</p></div>
        <Button onClick={openCreate}>Nuevo Bien</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo</TableHead><TableHead>Descripción</TableHead><TableHead>Identificador</TableHead><TableHead>Póliza</TableHead><TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bienes.map((b) => (
              <TableRow key={b.id}>
                <TableCell><Badge>{b.tipoBien}</Badge></TableCell>
                <TableCell>{b.descripcion || "-"}</TableCell>
                <TableCell className="font-mono">{b.identificador}</TableCell>
                <TableCell>{b.poliza?.numeroPoliza || "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(b)} className="mr-2">Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(b.id)}>Eliminar</Button>
                </TableCell>
              </TableRow>
            ))}
            {bienes.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">No hay bienes registrados</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar Bien" : "Nuevo Bien"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Póliza</Label>
              <Select value={form.idPoliza} onValueChange={v => setForm({...form, idPoliza: v || ""})}>
                <SelectTrigger><SelectValue placeholder="Seleccionar póliza" /></SelectTrigger>
                <SelectContent>{polizas.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.numeroPoliza}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Tipo de Bien</Label>
              <Select value={form.tipoBien} onValueChange={v => setForm({...form, tipoBien: v || ""})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{tiposBien.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Descripción</Label><Input value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} /></div>
            <div><Label>Identificador (Patente/Dirección)</Label><Input value={form.identificador} onChange={e => setForm({...form, identificador: e.target.value})} /></div>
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