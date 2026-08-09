import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import 'dotenv/config'

const connectionString = process.env.DATABASE_URL

const createClient = () => {
  if (!connectionString) {
    console.warn("⚠️ DATABASE_URL environment variable is not defined.")
    return new PrismaClient()
  }
  const pool = new pg.Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

const prisma = createClient()

async function main() {
  const companies = [
    { name: 'FPT Software', address: 'Khu Công Nghệ Cao, Q.9, TP.HCM' },
    { name: 'Viettel Group', address: 'Tòa nhà Viettel, Cách Mạng Tháng 8, Q.10, TP.HCM' },
    { name: 'VNG Corporation', address: 'Z06 Đường số 13, Tân Thuận Đông, Q.7, TP.HCM' },
    { name: 'TechGlobal Solutions', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM' },
    { name: 'Smart Logistics', address: 'KCN Tân Bình, Tân Phú, TP.HCM' },
  ]

  for (const company of companies) {
    const existing = await prisma.company.findFirst({
      where: { name: company.name }
    })

    if (!existing) {
      await prisma.company.create({
        data: company
      })
      console.log(`Created company: ${company.name}`)
    } else {
      console.log(`Company already exists: ${company.name}`)
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
