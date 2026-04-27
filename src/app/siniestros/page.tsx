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
interface Siniestro {
  id: number; idPoliza: number; fechaSiniestro: string; tipo: string; descripcion: string | null
  estado: string; montoReclamado: number; montoPagado: number | null; poliza?: Poliza
}

const tiposSiniestro = ["robo", "choque", "incendio", "inundacion", "granizo", "otro"]
const estadosSiniestro = ["en_proceso", "aprobado", "rechazado"]

export default function SiniestrosPage() {
  const [siniestros, setSiniestros] = useState<Siniestro[]>([])
  const [polizas, setPolizas] = useState<Poliza[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Siniestro | null>(null)
  const [form, setForm] = useState({
    idPoliza: "", fechaSiniestro: "", tipo: "robo", descripcion: "",
    estado: "en_proceso", montoReclamado: "", montoPagado: ""
  })

  useEffect(() => {
    Promise.all([
      fetch("/api/siniestros").then(r => r.json()),
      fetch("/api/polizas").then(r => r.json())
    ]).then(([s, p]) => { setSiniestros(s); setPolizas(p) })
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({ idPoliza: "", fechaSiniestro: new Date().toISOString().split("T")[0], tipo: "robo", descripcion: "", estado: "en_proceso", montoReclamado: "", montoPagado: "" })
    setIsOpen(true)
  }

  function openEdit(s: Siniestro) {
    setEditing(s)
    setForm({
      idPoliza: String(s.idPoliza), fechaSiniestro: s.fechaSiniestro.split("T")[0], tipo: s.tipo,
      descripcion: s.descripcion || "", estado: s.estado, montoReclamado: String(s.montoReclamado),
      montoPagado: s.montoPagado ? String(s.montoPagado) : ""
    })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const payload = {
      ...form, idPoliza: parseInt(form.idPoliza),
      montoReclamado: parseFloat(form.montoReclamado),
      montoPagado: form.montoPagado ? parseFloat(form.montoPagado) : null
    }
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/siniestros/${editing.id}` : "/api/siniestros"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    if (res.ok) {
      toast.success(editing ? "Actualizado" : "Creado")
      setIsOpen(false)
      fetch("/api/siniestros").then(r => r.json()).then(setSiniestros)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar?")) return
    await fetch(`/api/siniestros/${id}`, { method: "DELETE" })
    toast.success("Eliminado")
    fetch("/api/siniestros").then(r => r.json()).then(setSiniestros)
  }

  const estadoColors: Record<string, string> = { en_proceso: "bg-yellow-100 text-yellow-800", aprobado: "bg-green-100 text-green-800", rechazado: "bg-red-100 text-red-800" }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-gray-900">Siniestros</h1><p className="text-gray-500 mt-1">Reclamos y eventos</p></div>
        <Button onClick={openCreate}>Nuevo Siniestro</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead><TableHead>Póliza</TableHead><TableHead>Tipo</TableHead><TableHead>Monto Reclamado</TableHead><TableHead>Monto Pagado</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {siniestros.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{new Date(s.fechaSiniestro).toLocaleDateString()}</TableCell>
                <TableCell>{s.poliza?.numeroPoliza || "-"}</TableCell>
                <TableCell className="capitalize">{s.tipo}</TableCell>
                <TableCell className="font-medium">${s.montoReclamado.toLocaleString()}</TableCell>
                <TableCell>{s.montoPagado ? `$${s.montoPagado.toLocaleString()}` : "-"}</TableCell>
                <TableCell><Badge className={estadoColors[s.estado]}>{s.estado.replace("_", " ")}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(s)} className="mr-2">Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}>Eliminar</Button>
                </TableCell>
              </TableRow>
            ))}
            {siniestros.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-gray-500">No hay siniestros registrados</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "Editar Siniestro" : "Nuevo Siniestro"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Póliza</Label>
                <Select value={form.idPoliza} onValueChange={v => setForm({...form, idPoliza: v || ""})}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar póliza" /></SelectTrigger>
                  <SelectContent>{polizas.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.numeroPoliza}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Tipo</Label>
                <Select value={form.tipo} onValueChange={v => setForm({...form, tipo: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{tiposSiniestro.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Fecha del Siniestro</Label><Input type="date" value={form.fechaSiniestro} onChange={e => setForm({...form, fechaSiniestro: e.target.value})} /></div>
              <div><Label>Estado</Label>
                <Select value={form.estado} onValueChange={v => setForm({...form, estado: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{estadosSiniestro.map(e => <SelectItem key={e} value={e}>{e.replace("_", " ").charAt(0).toUpperCase() + e.replace("_", " ").slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Descripción</Label><Input value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Monto Reclamado</Label><Input type="number" value={form.montoReclamado} onChange={e => setForm({...form, montoReclamado: e.target.value})} /></div>
              <div><Label>Monto Pagado</Label><Input type="number" value={form.montoPagado} onChange={e => setForm({...form, montoPagado: e.target.value})} /></div>
            </div>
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