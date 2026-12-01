import { auth } from '@/auth'
import { connectDB } from '@/lib/mongodb'
import { PlantModel } from '@/lib/models'
import { NextResponse } from 'next/server'

const NUEVAS = [
  { numero: 15, raza: 'Kerosene', banco: 'Dutch Passion', tipo: 'fem',  feno: 'f1', inicio: '2026-11-15', maceta: 1 },
  { numero: 15, raza: 'Kerosene', banco: 'Dutch Passion', tipo: 'fem',  feno: 'f2', inicio: '2026-11-15', maceta: 1 },
  { numero: 16, raza: 'Somango',  banco: 'Semishop',      tipo: 'auto', feno: null, inicio: '2026-11-15', maceta: 1 },
  { numero: 16, raza: 'Somango',  banco: 'Semishop',      tipo: 'auto', feno: null, inicio: '2026-11-15', maceta: 1 },
  { numero: 16, raza: 'Somango',  banco: 'Semishop',      tipo: 'auto', feno: null, inicio: '2026-11-15', maceta: 1 },
]

export async function POST() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()

  const existing = await PlantModel.countDocuments({ userId: session.user!.id, numero: { $in: [15, 16] } })
  if (existing > 0) {
    return NextResponse.json({ success: true, created: 0, message: 'Ya estaban cargadas' })
  }

  const plants = await PlantModel.insertMany(
    NUEVAS.map(p => ({
      ...p,
      productos: ['Eden'],
      estatus: 'chica',
      estado: 'vege',
      cultivo: 'indoor',
      userId: session.user!.id,
    }))
  )

  return NextResponse.json({ success: true, created: plants.length })
}
