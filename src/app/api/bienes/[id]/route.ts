import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const bien = await prisma.bien.findUnique({ where: { id: parseInt(id) } })
  if (!bien) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(bien)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await request.json()
  const bien = await prisma.bien.update({ where: { id: parseInt(id) }, data })
  return NextResponse.json(bien)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.bien.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}