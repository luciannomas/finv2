import { auth } from '@/auth'
import { connectDB } from '@/lib/mongodb'
import { PlantModel } from '@/lib/models'
import { NextResponse } from 'next/server'

// Marca como cosechadas hoy las autos viejas #1-#5 (no toca las BSF #6-#9,
// la Somango #16 ni las fem). Todas 10g salvo la Piña Express (#1) que da 30g.
export async function POST() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()

  const hoy = new Date().toISOString().split('T')[0]
  const userId = session.user!.id

  const resto = await PlantModel.updateMany(
    { userId, numero: { $in: [2, 3, 4, 5] }, cosecha: null },
    { $set: { cosecha: hoy, gramos: 10, estado: 'cosechada' } }
  )

  const pina = await PlantModel.updateMany(
    { userId, numero: 1, cosecha: null },
    { $set: { cosecha: hoy, gramos: 30, estado: 'cosechada' } }
  )

  // Revertir BSF #6-#9 si quedaron cosechadas por error: vuelven a pre flora, sin cosecha.
  const revert = await PlantModel.updateMany(
    { userId, numero: { $in: [6, 7, 8, 9] } },
    { $set: { cosecha: null, gramos: null, estado: 'pre flora' } }
  )

  return NextResponse.json({
    success: true,
    cosechadas: resto.modifiedCount + pina.modifiedCount,
    revertidas: revert.modifiedCount,
  })
}
