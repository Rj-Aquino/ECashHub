/// <reference types="node" />
import { hashPassword } from '../src/utils/hash';
import prisma from '../src/utils/prisma';

async function main() {

  const existingUser = await prisma.user.findFirst();
  const forceSeed = process.env.FORCE_SEED === 'true';
  if (existingUser && !forceSeed) {
    console.log('✅ Database already seeded, skipping. (Use FORCE_SEED=true to force seed)');
    return;
  }

  console.log('Starting database seeding...');

  // 1. Clean existing data (safe for local development)
  await prisma.feeRule.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.authLog.deleteMany({});
  await prisma.otpCode.deleteMany({});
  await prisma.smsTransaction.deleteMany({});
  await prisma.smsLog.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Cleaned existing database tables.');

  // 2. Create the default Store Owner User
  const user = await prisma.user.create({
    data: {
      fullName: 'John Dela Cruz',
      mobileNumber: '+639763220879',
      passwordHash: hashPassword('password123'),
      role: 'STORE_OWNER',
      accountStatus: 'ACTIVE',
      storeName: "John's E-Cash Hub",
      plan: 'Standard',
      smsPermission: 'GRANTED',
    },
  });

  console.log(`Created user: ${user.fullName} (${user.mobileNumber})`);

  // 3. Create default Fee Rules
  const feeRules = [
    { minAmount: 1, maxAmount: 100, fee: 5 },
    { minAmount: 101, maxAmount: 300, fee: 10 },
    { minAmount: 301, maxAmount: 500, fee: 15 },
    { minAmount: 501, maxAmount: 1000, fee: 20 },
    { minAmount: 1001, maxAmount: null, fee: 30 },
  ];

  for (const rule of feeRules) {
    await prisma.feeRule.create({
      data: {
        userId: user.id,
        minAmount: rule.minAmount,
        maxAmount: rule.maxAmount,
        fee: rule.fee,
      },
    });
  }

  console.log('Created default fee rules.');

  // 4. Create Transactions (relative to today's date)
  const now = new Date();

  const getRelativeDate = (daysAgo: number, hoursOffset = 12, minutesOffset = 0) => {
    const d = new Date(now);
    
    if (daysAgo === 0) {
      // Seed today's transactions at the current date and time, offset slightly by seconds
      // so that they appear ordered but are strictly before any newly simulated SMS.
      // Higher hoursOffset means closer to 'now'.
      const secondsToSubtract = (24 - hoursOffset) * 60 - minutesOffset;
      d.setTime(now.getTime() - secondsToSubtract * 1000);
      return d;
    }

    d.setDate(now.getDate() - daysAgo);
    d.setHours(hoursOffset, minutesOffset, 0, 0);
    return d;
  };

  const calculateRealisticFee = (amount: number) => {
    if (amount <= 100) return 5;
    if (amount <= 300) return 10;
    if (amount <= 500) return 15;
    if (amount <= 1000) return 20;
    // 1.5% rounded to nearest 5 pesos
    return Math.max(30, Math.ceil(amount * 0.015 / 5) * 5);
  };

  const firstNames = [
    'Ramon', 'Elena', 'Corazon', 'Gloria', 'Benigno', 'Ferdinand', 'Rodrigo', 'Joseph',
    'Fidel', 'Manuel', 'Jose', 'Andres', 'Emilio', 'Apolinario', 'Marcelo', 'Melchora',
    'Gabriela', 'Arnel', 'Manny', 'Lea', 'Pia', 'Catriona', 'Christian', 'Sarah',
    'Gary', 'Regine', 'Ogie', 'Daniel', 'Kathryn', 'Liza', 'Enrique', 'James',
    'Nadine', 'Alden', 'Maine', 'Vic', 'Joey', 'Tito', 'Imelda', 'Leni', 'Grace',
    'Cynthia', 'Risa', 'Loren', 'Josephine', 'Ana', 'Maria', 'Pedro', 'Juan', 'Julius',
    'Sheryl', 'Danilo', 'Katherine', 'Jonathan', 'Mariel', 'Arnold'
  ];

  const lastNames = [
    'Bautista', 'Santos', 'Aquino', 'Arroyo', 'Cabral', 'Marcos', 'Duterte', 'Ejercito',
    'Ramos', 'Quezon', 'Rizal', 'Bonifacio', 'Aguinaldo', 'Mabini', 'Del Pilar', 'Silang',
    'Pineda', 'Pacquiao', 'Salonga', 'Wurtzbach', 'Gray', 'Geronimo', 'Valenciano', 'Velasquez',
    'Alcasid', 'Padilla', 'Bernardo', 'Soberano', 'Gil', 'Reid', 'Lustre', 'Richards',
    'Mendoza', 'Sotto', 'De Leon', 'Robredo', 'Poe', 'Villar', 'Hontiveros', 'Legarda',
    'Bracken', 'Dela Cruz', 'Reyes', 'Gonzales', 'Garcia', 'Hernandez', 'Diaz', 'Castro',
    'Sanchez', 'Flores', 'Alvarez', 'Mercado', 'Cruz', 'Rivera', 'Salazar', 'Valenzuela'
  ];

  const getCombinedName = (index: number) => {
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[(index * 7 + 3) % lastNames.length];
    return `${firstName} ${lastName}`;
  };

  // Helper to generate a 13-digit numeric string that looks like a real GCash reference number
  const generateDeterministicRefNo = (daysAgo: number, hour: number, minute: number, index: number) => {
    const prefix = '5012';
    const dayStr = String(daysAgo).padStart(2, '0');
    const hrStr = String(hour).padStart(2, '0');
    const minStr = String(minute).padStart(2, '0');
    const idxStr = String(index).padStart(3, '0');
    return `${prefix}${dayStr}${hrStr}${minStr}${idxStr}`;
  };

  const midRangeTransactions = [
    {
      name: getCombinedName(7),
      type: "CASH_IN" as const,
      amount: 12000,
      fee: 180,
      hasSms: true,
      refNo: "5012040945001",
      daysAgo: 4,
      hour: 9,
      minute: 45
    },
    {
      name: getCombinedName(8),
      type: "CASH_OUT" as const,
      amount: 8000,
      fee: 120,
      hasSms: true,
      refNo: "5012051610002",
      daysAgo: 5,
      hour: 16,
      minute: 10
    },
    {
      name: getCombinedName(9),
      type: "CASH_IN" as const,
      amount: 5000,
      fee: 75,
      hasSms: true,
      refNo: "5012021115003",
      daysAgo: 2,
      hour: 11,
      minute: 15
    },
    {
      name: getCombinedName(10),
      type: "CASH_OUT" as const,
      amount: 3500,
      fee: 55,
      hasSms: true,
      refNo: "5012021430004",
      daysAgo: 2,
      hour: 14,
      minute: 30
    },
    {
      name: getCombinedName(11),
      type: "CASH_IN" as const,
      amount: 15000,
      fee: 225,
      hasSms: true,
      refNo: "5012031020005",
      daysAgo: 3,
      hour: 10,
      minute: 20
    },
    {
      name: getCombinedName(12),
      type: "CASH_OUT" as const,
      amount: 2500,
      fee: 40,
      hasSms: false,
      refNo: "5012031545006",
      daysAgo: 3,
      hour: 15,
      minute: 45
    },
    {
      name: getCombinedName(13),
      type: "CASH_IN" as const,
      amount: 1000,
      fee: 20,
      hasSms: true,
      refNo: "5012060830007",
      daysAgo: 6,
      hour: 8,
      minute: 30
    },
    {
      name: getCombinedName(14),
      type: "CASH_OUT" as const,
      amount: 4500,
      fee: 70,
      hasSms: true,
      refNo: "5012061715008",
      daysAgo: 6,
      hour: 17,
      minute: 15
    }
  ];

  const transactionsToCreate = [
    // Today (Day 0) - Cash In: 12400, Cash Out: 9800, Profit: 485, Count: 5
    {
      userId: user.id,
      name: getCombinedName(0),
      type: 'CASH_OUT' as const,
      amount: 800,
      fee: calculateRealisticFee(800),
      hasSms: true,
      refNo: generateDeterministicRefNo(0, 15, 45, 1),
      date: getRelativeDate(0, 15, 45), // 3:45 PM
    },
    {
      userId: user.id,
      name: getCombinedName(1),
      type: 'CASH_IN' as const,
      amount: 300,
      fee: calculateRealisticFee(300),
      hasSms: false,
      refNo: generateDeterministicRefNo(0, 13, 15, 2),
      date: getRelativeDate(0, 13, 15), // 1:15 PM
    },
    {
      userId: user.id,
      name: getCombinedName(2),
      type: 'CASH_IN' as const,
      amount: 500,
      fee: calculateRealisticFee(500),
      hasSms: true,
      refNo: generateDeterministicRefNo(0, 9, 0, 3),
      date: getRelativeDate(0, 9, 0), // 9:00 AM
    },
    {
      userId: user.id,
      name: getCombinedName(3),
      type: 'CASH_IN' as const,
      amount: 11600,
      fee: calculateRealisticFee(11600),
      hasSms: true,
      refNo: generateDeterministicRefNo(0, 10, 30, 4),
      date: getRelativeDate(0, 10, 30),
    },
    {
      userId: user.id,
      name: getCombinedName(4),
      type: 'CASH_OUT' as const,
      amount: 9000,
      fee: calculateRealisticFee(9000),
      hasSms: true,
      refNo: generateDeterministicRefNo(0, 16, 20, 5),
      date: getRelativeDate(0, 16, 20),
    },

    // 1 day ago
    {
      userId: user.id,
      name: getCombinedName(5),
      type: 'CASH_OUT' as const,
      amount: 1200,
      fee: calculateRealisticFee(1200),
      hasSms: true,
      refNo: generateDeterministicRefNo(1, 10, 30, 1),
      date: getRelativeDate(1, 10, 30), // 10:30 AM
    },
    {
      userId: user.id,
      name: getCombinedName(6),
      type: 'CASH_IN' as const,
      amount: 5000,
      fee: calculateRealisticFee(5000),
      hasSms: true,
      refNo: generateDeterministicRefNo(1, 14, 0, 2),
      date: getRelativeDate(1, 14, 0),
    },

    // Inline realistic transactions mapping
    ...midRangeTransactions.map((f, idx) => ({
      userId: user.id,
      name: f.name,
      type: f.type,
      amount: f.amount,
      fee: f.fee ?? calculateRealisticFee(f.amount),
      hasSms: f.hasSms,
      refNo: f.refNo ?? generateDeterministicRefNo(f.daysAgo, f.hour, f.minute, 10 + idx),
      date: getRelativeDate(f.daysAgo, f.hour, f.minute),
    }))
  ];

  // Also seed some older monthly data (days 7 to 28 ago) to populate report statistics
  for (let i = 7; i <= 28; i++) {
    const isEven = i % 2 === 0;
    const name = getCombinedName(i + 15);
    const type = isEven ? ('CASH_IN' as const) : ('CASH_OUT' as const);

    // Choose common round amounts for realistic simulation
    const commonAmounts = [500, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 15000];
    const amount = commonAmounts[i % commonAmounts.length];
    const fee = calculateRealisticFee(amount);

    const hour = 8 + (i % 12); // Between 8 AM and 7 PM
    const minute = (i * 13) % 60;

    transactionsToCreate.push({
      userId: user.id,
      name,
      type,
      amount,
      fee,
      hasSms: true,
      refNo: generateDeterministicRefNo(i, hour, minute, i),
      date: getRelativeDate(i, hour, minute),
    });
  }

  for (const txn of transactionsToCreate) {
    await prisma.transaction.create({
      data: txn,
    });
  }

  console.log(`📊 Created ${transactionsToCreate.length} historical transactions.`);
  console.log('✨ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
