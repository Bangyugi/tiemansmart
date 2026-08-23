import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import 'dotenv/config'

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

const connectionString = process.env.DATABASE_URL

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
})
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting database seed...')

  // 1. Seed System Settings
  console.log('⚙️ Seeding System Settings...')
  await prisma.systemSetting.upsert({
    where: { id: 'cut_off_time' },
    update: { value: '10:00' },
    create: { id: 'cut_off_time', value: '10:00', description: 'Giờ khóa sổ đặt/hủy món hàng ngày' },
  })

  await prisma.systemSetting.upsert({
    where: { id: 'default_debt_limit' },
    update: { value: '300000' },
    create: { id: 'default_debt_limit', value: '300000', description: 'Hạn mức nợ mặc định cho khách hàng (VND)' },
  })

  await prisma.systemSetting.upsert({
    where: { id: 'support_zalo_phone' },
    update: { value: '0987654321' },
    create: { id: 'support_zalo_phone', value: '0987654321', description: 'Số điện thoại Zalo tiệm ăn hỗ trợ nhắc nợ' },
  })

  // 2. Seed Companies
  console.log('🏢 Seeding Companies...')
  const companies = [
    { name: 'FPT Software', address: 'Khu Công Nghệ Cao, Q.9, TP.HCM', contactPerson: 'Nguyễn Văn A', contactPhone: '0901234567' },
    { name: 'Viettel Telecom', address: 'Tòa nhà Viettel, Cách Mạng Tháng 8, Q.10, TP.HCM', contactPerson: 'Trần Thị B', contactPhone: '0912345678' },
    { name: 'VNG Corporation', address: 'Z06 Đường số 13, Tân Thuận Đông, Q.7, TP.HCM', contactPerson: 'Lê Văn C', contactPhone: '0923456789' },
    { name: 'TechGlobal Solutions', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM', contactPerson: 'Phạm Minh D', contactPhone: '0934567890' },
  ]

  const createdCompanies = []
  for (const comp of companies) {
    const existing = await prisma.company.findFirst({ where: { name: comp.name } })
    if (!existing) {
      const c = await prisma.company.create({ data: comp })
      createdCompanies.push(c)
      console.log(`  + Created company: ${comp.name}`)
    } else {
      createdCompanies.push(existing)
      console.log(`  = Company exists: ${comp.name}`)
    }
  }

  // 3. Seed Categories
  console.log('🥗 Seeding Categories...')
  const categories = [
    { name: 'Cơm Văn Phòng', slug: 'com-van-phong', displayOrder: 1 },
    { name: 'Bún / Phở / Mì', slug: 'bun-pho-mi', displayOrder: 2 },
    { name: 'Món Chay', slug: 'mon-chay', displayOrder: 3 },
    { name: 'Đồ Uống & Tráng Miệng', slug: 'do-uong-trang-mieng', displayOrder: 4 },
  ]

  const createdCategories: Record<string, string> = {}
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, displayOrder: cat.displayOrder },
      create: cat,
    })
    createdCategories[cat.slug] = c.id
    console.log(`  + Category: ${cat.name}`)
  }

  // 4. Seed Dishes
  console.log('🍲 Seeding Sample Dishes...')
  const dishes = [
    {
      name: 'Cơm Gà Xối Mỡ Dòn Rụm',
      description: 'Đùi gà xối mỡ màng đùi giòn, kèm cơm hồng ngọc thơm ngon.',
      price: 45000,
      categoryId: createdCategories['com-van-phong'],
      calories: 620,
      protein: 38,
      carbs: 65,
      fat: 18,
      tags: ['bán_chạy', 'đượm_vị', 'cơm_trưa'],
    },
    {
      name: 'Cơm Tấm Sườn Bì Chả Đặc Biệt',
      description: 'Sườn nướng than hoa, bì giòn thơm, chả trứng béo ngậy.',
      price: 50000,
      categoryId: createdCategories['com-van-phong'],
      calories: 680,
      protein: 42,
      carbs: 70,
      fat: 22,
      tags: ['bán_chạy', 'truyền_thống'],
    },
    {
      name: 'Cơm Ưc Gà Áp Chảo Eat Clean',
      description: 'Ức gà áp chảo sốt tiêu đen, bông cải xanh hấp, cơm lứt dẻo.',
      price: 48000,
      categoryId: createdCategories['com-van-phong'],
      calories: 420,
      protein: 45,
      carbs: 40,
      fat: 8,
      tags: ['eat_clean', 'ít_dầu_mỡ', 'giảm_cân'],
    },
    {
      name: 'Bún Bò Huế Đặc Biệt',
      description: 'Nước dùng đậm đà hương sả mắm ruốc, bắp bò tươi, giò heo.',
      price: 55000,
      categoryId: createdCategories['bun-pho-mi'],
      calories: 540,
      protein: 32,
      carbs: 58,
      fat: 16,
      tags: ['đậm_đà', 'cay_nhẹ'],
    },
    {
      name: 'Cơm Nấm Đùi Gà Sốt Dầu Hào Chay',
      description: 'Nấm đùi gà xào đậu hũ, rau củ ngũ sắc tươi ngọt.',
      price: 40000,
      categoryId: createdCategories['mon-chay'],
      calories: 380,
      protein: 18,
      carbs: 52,
      fat: 6,
      tags: ['món_chay', 'thanh_đạm', 'eat_clean'],
    },
    {
      name: 'Trà Mãng Cầu Tươi Mát',
      description: 'Trà xanh nhài kết hợp thịt mãng cầu xiêm chua ngọt giải nhiệt.',
      price: 25000,
      categoryId: createdCategories['do-uong-trang-mieng'],
      calories: 120,
      protein: 1,
      carbs: 28,
      fat: 0,
      tags: ['đồ_uống', 'giải_nhiệt'],
    },
  ]

  // Bổ sung các món cơm văn phòng từ dataset cào
  try {
    const fs = await import('fs')
    const path = await import('path')
    const crawledPath = path.join(process.cwd(), 'data', 'crawled-comvanphong-dishes.json')
    if (fs.existsSync(crawledPath)) {
      const crawled = JSON.parse(fs.readFileSync(crawledPath, 'utf-8'))
      for (const item of crawled) {
        const catId = createdCategories[item.categorySlug] || createdCategories['com-van-phong']
        if (catId) {
          dishes.push({
            name: item.name,
            description: item.description,
            price: item.price,
            categoryId: catId,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            tags: item.tags,
            ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
          })
        }
      }
    }
  } catch (e) {
    console.warn('⚠️ Could not load crawled dishes dataset:', e)
  }

  const createdDishes = []
  for (const dish of dishes) {
    const existing = await prisma.dish.findFirst({ where: { name: dish.name } })
    if (!existing) {
      const d = await prisma.dish.create({ data: dish })
      createdDishes.push(d)
      console.log(`  + Dish: ${dish.name}`)
    } else {
      createdDishes.push(existing)
    }
  }

  // 5. Seed Daily Menu for Today
  const today = new Date().toISOString().split('T')[0]
  console.log(`📅 Seeding Daily Menu for ${today}...`)
  for (const dish of createdDishes) {
    await prisma.dailyMenuItem.upsert({
      where: {
        date_dishId: {
          date: today,
          dishId: dish.id,
        },
      },
      update: {},
      create: {
        date: today,
        dishId: dish.id,
        maxQuantity: 50,
      },
    })
  }

  // 6. Seed Baseline Admin User
  console.log('👤 Seeding Baseline Admin User...')
  const defaultCompany = createdCompanies[0]
  if (defaultCompany) {
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@tiemansmart.vn' },
      update: {
        role: 'ADMIN',
        status: 'ACTIVE',
      },
      create: {
        id: 'admin-seed-uuid-000000000000',
        email: 'admin@tiemansmart.vn',
        phone: '0900000000',
        fullName: 'Quản Trị Viên (Admin)',
        role: 'ADMIN',
        status: 'ACTIVE',
        companyId: defaultCompany.id,
      },
    })
    console.log(`  + Admin user: ${adminUser.email} (Role: ${adminUser.role})`)
  }

  console.log('✅ Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
