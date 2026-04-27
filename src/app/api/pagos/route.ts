import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const pagos = await prisma.pago.findMany({
    include: { poliza: true },
    orderBy: { fechaPago: 'desc' }
  })
  return NextResponse.json(pagos)
}

export async function POST(request: Request) {
  const data = await request.json()
  const pago = await prisma.pago.create({ data })
  return NextResponse.json(pago, { status: 201 })
}