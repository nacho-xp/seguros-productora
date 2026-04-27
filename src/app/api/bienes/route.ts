import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const bienes = await prisma.bien.findMany({
    include: { poliza: true },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(bienes)
}

export async function POST(request: Request) {
  const data = await request.json()
  const bien = await prisma.bien.create({ data })
  return NextResponse.json(bien, { status: 201 })
}