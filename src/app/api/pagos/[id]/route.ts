import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pago = await prisma.pago.findUnique({ where: { id: parseInt(id) } })
  if (!pago) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(pago)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await request.json()
  const pago = await prisma.pago.update({ where: { id: parseInt(id) }, data })
  return NextResponse.json(pago)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.pago.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}