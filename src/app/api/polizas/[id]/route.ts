import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const poliza = await prisma.poliza.findUnique({
    where: { id: parseInt(id) },
    include: { cliente: true, aseguradora: true, bienes: true, pagos: true, siniestros: true }
  })
  if (!poliza) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  return NextResponse.json(poliza)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await request.json()
  const poliza = await prisma.poliza.update({ where: { id: parseInt(id) }, data })
  return NextResponse.json(poliza)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.poliza.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}