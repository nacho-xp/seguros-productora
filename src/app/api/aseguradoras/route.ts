import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const aseguradoras = await prisma.aseguradora.findMany({
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(aseguradoras)
}

export async function POST(request: Request) {
  const data = await request.json()
  const aseguradora = await prisma.aseguradora.create({ data })
  return NextResponse.json(aseguradora, { status: 201 })
}