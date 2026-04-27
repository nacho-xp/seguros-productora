import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const siniestros = await prisma.siniestro.findMany({
    include: { poliza: true },
    orderBy: { fechaSiniestro: 'desc' }
  })
  return NextResponse.json(siniestros)
}

export async function POST(request: Request) {
  const data = await request.json()
  const siniestro = await prisma.siniestro.create({ data })
  return NextResponse.json(siniestro, { status: 201 })
}