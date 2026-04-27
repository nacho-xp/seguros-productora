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

interface Cliente { id: number; nombre: string | null; razonSocial: string | null; tipoPersona: string }
interface Aseguradora { id: number; nombre: string }
interface Poliza {
  id: number; numeroPoliza: string; idCliente: number; idAseguradora: number; tipoSeguro: string; fechaInicio: string; fechaFin: string
  sumaAsegurada: number; prima: number; estado: string
  cliente: Cliente; aseguradora: Aseguradora
}

const tiposSeguro = ["auto", "hogar", "vida", "comercial", "accidentes", "otro"]
const estadosPoliza = ["activa", "vencida", "cancelada"]

export default function PolizasPage() {
  const [polizas, setPolizas] = useState<Poliza[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [aseguradoras, setAseguradoras] = useState<Aseguradora[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Poliza | null>(null)
  const [form, setForm] = useState({
    numeroPoliza: "", idCliente: "", idAseguradora: "", tipoSeguro: "auto",
    fechaInicio: "", fechaFin: "", sumaAsegurada: "", prima: "", estado: "activa"
  })

  useEffect(() => {
    Promise.all([
      fetch("/api/polizas").then(r => r.json()),
      fetch("/api/clientes").then(r => r.json()),
      fetch("/api/aseguradoras").then(r => r.json())
    ]).then(([p, c, a]) => { setPolizas(p); setClientes(c); setAseguradoras(a) })
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({ numeroPoliza: "", idCliente: "", idAseguradora: "", tipoSeguro: "auto", fechaInicio: "", fechaFin: "", sumaAsegurada: "", prima: "", estado: "activa" })
    setIsOpen(true)
  }

  function openEdit(p: Poliza) {
    setEditing(p)
    setForm({
      numeroPoliza: p.numeroPoliza, idCliente: String(p.idCliente), idAseguradora: String(p.idAseguradora),
      tipoSeguro: p.tipoSeguro, fechaInicio: p.fechaInicio.split("T")[0], fechaFin: p.fechaFin.split("T")[0],
      sumaAsegurada: String(p.sumaAsegurada), prima: String(p.prima), estado: p.estado
    })
    setIsOpen(true)
  }

  async function handleSubmit() {
    const payload = { ...form, idCliente: parseInt(form.idCliente), idAseguradora: parseInt(form.idAseguradora), sumaAsegurada: parseFloat(form.sumaAsegurada), prima: parseFloat(form.prima) }
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/polizas/${editing.id}` : "/api/polizas"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    if (res.ok) {
      toast.success(editing ? "Actualizada" : "Creada")
      setIsOpen(false)
      fetch("/api/polizas").then(r => r.json()).then(setPolizas)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar?")) return
    await fetch(`/api/polizas/${id}`, { method: "DELETE" })
    toast.success("Eliminada")
    fetch("/api/polizas").then(r => r.json()).then(setPolizas)
  }

  const estadoColors: Record<string, string> = { activa: "bg-green-100 text-green-800", vencida: "bg-red-100 text-red-800", cancelada: "bg-gray-100 text-gray-800" }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-gray-900">Pólizas</h1><p className="text-gray-500 mt-1">Gestión de pólizas de seguro</p></div>
        <Button onClick={openCreate}>Nueva Póliza</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Póliza</TableHead><TableHead>Cliente</TableHead><TableHead>Aseguradora</TableHead>
              <TableHead>Tipo</TableHead><TableHead>Prima</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {polizas.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.numeroPoliza}</TableCell>
                <TableCell>{p.cliente?.tipoPersona === "fisica" ? p.cliente.nombre : p.cliente.razonSocial}</TableCell>
                <TableCell>{p.aseguradora?.nombre}</TableCell>
                <TableCell className="capitalize">{p.tipoSeguro}</TableCell>
                <TableCell>${p.prima.toLocaleString()}</TableCell>
                <TableCell><Badge className={estadoColors[p.estado]}>{p.estado}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(p)} className="mr-2">Editar</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>Eliminar</Button>
                </TableCell>
              </TableRow>
            ))}
            {polizas.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-gray-500">No hay pólizas registradas</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "Editar Póliza" : "Nueva Póliza"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Número de Póliza</Label><Input value={form.numeroPoliza} onChange={e => setForm({...form, numeroPoliza: e.target.value})} /></div>
              <div><Label>Tipo de Seguro</Label>
                <Select value={form.tipoSeguro} onValueChange={v => setForm({...form, tipoSeguro: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{tiposSeguro.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Cliente</Label>
                <Select value={form.idCliente} onValueChange={v => setForm({...form, idCliente: v || ""})}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar cliente" /></SelectTrigger>
                  <SelectContent>{clientes.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.tipoPersona === "fisica" ? c.nombre : c.razonSocial}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Aseguradora</Label>
                <Select value={form.idAseguradora} onValueChange={v => setForm({...form, idAseguradora: v || ""})}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar aseguradora" /></SelectTrigger>
                  <SelectContent>{aseguradoras.map(a => <SelectItem key={a.id} value={String(a.id)}>{a.nombre}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Fecha Inicio</Label><Input type="date" value={form.fechaInicio} onChange={e => setForm({...form, fechaInicio: e.target.value})} /></div>
              <div><Label>Fecha Fin</Label><Input type="date" value={form.fechaFin} onChange={e => setForm({...form, fechaFin: e.target.value})} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Suma Asegurada</Label><Input type="number" value={form.sumaAsegurada} onChange={e => setForm({...form, sumaAsegurada: e.target.value})} /></div>
              <div><Label>Prima</Label><Input type="number" value={form.prima} onChange={e => setForm({...form, prima: e.target.value})} /></div>
              <div><Label>Estado</Label>
                <Select value={form.estado} onValueChange={v => setForm({...form, estado: v || ""})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{estadosPoliza.map(e => <SelectItem key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</SelectItem>)}</SelectContent>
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