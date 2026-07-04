import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Borrando todos los usuarios y sus datos asociados...')
  
  const deletedExpenses = await prisma.monthlyExpense.deleteMany({})
  console.log(`✓ Eliminados ${deletedExpenses.count} gastos mensuales`)
  
  const deletedTemplates = await prisma.expenseTemplate.deleteMany({})
  console.log(`✓ Eliminados ${deletedTemplates.count} templates`)
  
  const deletedUsers = await prisma.user.deleteMany({})
  console.log(`✓ Eliminados ${deletedUsers.count} usuarios`)
  
  console.log('\n✅ Base de datos limpiada exitosamente')
  
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error('Error:', e)
  process.exit(1)
})
