import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const polizas = await prisma.poliza.findMany({
    include: {
      cliente: true,
      aseguradora: true
    },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(polizas)
}

export async function POST(request: Request) {
  const data = await request.json()
  const poliza = await prisma.poliza.create({ data })
  return NextResponse.json(poliza, { status: 201 })
}