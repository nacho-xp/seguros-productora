import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const aseguradora = await prisma.aseguradora.findUnique({ where: { id: parseInt(id) } })
  if (!aseguradora) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(aseguradora)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await request.json()
  const aseguradora = await prisma.aseguradora.update({ where: { id: parseInt(id) }, data })
  return NextResponse.json(aseguradora)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.aseguradora.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}