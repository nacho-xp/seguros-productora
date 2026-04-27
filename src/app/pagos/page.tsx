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
interface Pago {
  id: number; idPoliza: number; fechaPago: string; monto: number; medioPago: string; estado: string
  poliza?: Poliza
}

const estadosPago = ["pendiente", "pagado", "vencido"]
const mediosPago = ["efectivo", "transferencia", "tarjeta", "cheque", "otro"]

export default function PagosPage() {
  const [pagos, setPagos] = useState<Pago[]>([])
  const [polizas, setPolizas] = useState<Poliza[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Pago | null>(null)
  const [form, setForm] = useState({ idPoliza: "", fechaPago: "", monto: "", medioPago: "transferencia", estado: "pendiente" })

  useEffect(() => {
    Promise.all([
      fetch("/api/pagos").then(r => r.json()),
      fetch("/api/polizas").then(r => r.json())
    ]).then(([p, pol]) => { setPagos(p); setPolizas(pol) })
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({ idPoliza: "", fechaPago: new Date().toISOString().split("T")[0], monto: "", medioPago: "transferencia", estado: "pendiente" })
    setIsOpen(true)
  }

  function openEdit(p: Pago) {
    setEditing(p)
    setForm({
      idPoliza: String(p.idPoliza), fechaPago: p.fechaPago.split("T")[0], monto: String(p.monto),
      medioPago: p.medioPago, estado: p.estado
    })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const payload = { ...form, idPoliza: parseInt(form.idPoliza), monto: parseFloat(form.monto) }
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/pagos/${editing.id}` : "/api/pagos"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    if (res.ok) {
      toast.success(editing ? "Actualizado" : "Creado")
      setIsOpen(false)
      fetch("/api/pagos").then(r => r.json()).then(setPagos)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar?")) return
    await fetch(`/api/pagos/${id}`, { method: "DELETE" })
    toast.success("Eliminado")
    fetch("/api/pagos").then(r => r.json()).then(setPagos)
  }

  const estadoColors: Record<string, string> = { pendiente: "bg-yellow-100 text-yellow-800", pagado: "bg-green-100 text-green-800", vencido: "bg-red-100 text-red-800" }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-gray-900">Pagos</h1><p className="text-gray-500 mt-1">Control de cobros y pagos</p></div>
        <Button onClick={openCreate}>Nuevo Pago</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead><TableHead>Póliza</TableHead><TableHead>Monto</TableHead><TableHead>Medio</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagos.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{new Date(p.fechaPago).toLocaleDateString()}</TableCell>
                <TableCell>{p.poliza?.numeroPoliza || "-"}</TableCell>
                <TableCell className="font-medium">${p.monto.toLocaleString()}</TableCell>
                <TableCell className="capitalize">{p.medioPago}</TableCell>
                <TableCell><Badge className={estadoColors[p.estado]}>{p.estado}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(p)} className="mr-2">Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>Eliminar</Button>
                </TableCell>
              </TableRow>
            ))}
            {pagos.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-gray-500">No hay pagos registrados</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Editar Pago" : "Nuevo Pago"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Póliza</Label>
              <Select value={form.idPoliza} onValueChange={v => setForm({...form, idPoliza: v || ""})}>
                <SelectTrigger><SelectValue placeholder="Seleccionar póliza" /></SelectTrigger>
                <SelectContent>{polizas.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.numeroPoliza}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Fecha de Pago</Label><Input type="date" value={form.fechaPago} onChange={e => setForm({...form, fechaPago: e.target.value})} /></div>
              <div><Label>Monto</Label><Input type="number" value={form.monto} onChange={e => setForm({...form, monto: e.target.value})} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Medio de Pago</Label>
                <Select value={form.medioPago} onValueChange={v => setForm({...form, medioPago: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{mediosPago.map(m => <SelectItem key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Estado</Label>
                <Select value={form.estado} onValueChange={v => setForm({...form, estado: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{estadosPago.map(e => <SelectItem key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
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