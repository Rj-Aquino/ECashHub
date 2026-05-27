/// <reference types="node" />
import prisma from '../src/utils/prisma';
import { hashPassword } from '../src/utils/hash';

async function main() {

  const existingUser = await prisma.user.findFirst();
  if (existingUser) {
    console.log('✅ Database already seeded, skipping.');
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
    d.setDate(now.getDate() - daysAgo);
    d.setHours(hoursOffset, minutesOffset, 0, 0);
    return d;
  };

  const transactionsToCreate = [
    // Today (Day 0) - Cash In: 12400, Cash Out: 9800, Profit: 485, Count: 5
    {
      userId: user.id,
      name: 'Jose Mendoza',
      type: 'CASH_OUT' as const,
      amount: 800,
      fee: 15,
      hasSms: true,
      refNo: 'REF-004',
      date: getRelativeDate(0, 15, 45), // 3:45 PM
    },
    {
      userId: user.id,
      name: 'Ana Gonzales',
      type: 'CASH_IN' as const,
      amount: 300,
      fee: 10,
      hasSms: false,
      refNo: 'REF-003',
      date: getRelativeDate(0, 13, 15), // 1:15 PM
    },
    {
      userId: user.id,
      name: 'Maria Santos',
      type: 'CASH_IN' as const,
      amount: 500,
      fee: 10,
      hasSms: true,
      refNo: 'REF-001',
      date: getRelativeDate(0, 9, 0), // 9:00 AM
    },
    {
      userId: user.id,
      name: 'Today Cash-In Filler',
      type: 'CASH_IN' as const,
      amount: 11600,
      fee: 260,
      hasSms: true,
      refNo: 'REF-TFILL-1',
      date: getRelativeDate(0, 10, 30),
    },
    {
      userId: user.id,
      name: 'Today Cash-Out Filler',
      type: 'CASH_OUT' as const,
      amount: 9000,
      fee: 190,
      hasSms: true,
      refNo: 'REF-TFILL-2',
      date: getRelativeDate(0, 16, 20),
    },

    // 1 day ago - Profit: 200
    {
      userId: user.id,
      name: 'Pedro Reyes',
      type: 'CASH_OUT' as const,
      amount: 1200,
      fee: 20,
      hasSms: true,
      refNo: 'REF-002',
      date: getRelativeDate(1, 10, 30), // 10:30 AM
    },
    {
      userId: user.id,
      name: 'Yesterday Filler',
      type: 'CASH_IN' as const,
      amount: 5000,
      fee: 180,
      hasSms: true,
      refNo: 'REF-YFILL',
      date: getRelativeDate(1, 14, 0),
    },

    // 2 days ago - Profit: 400
    {
      userId: user.id,
      name: 'Day 2 Filler',
      type: 'CASH_IN' as const,
      amount: 8000,
      fee: 400,
      hasSms: true,
      refNo: 'REF-D2FILL',
      date: getRelativeDate(2, 11, 0),
    },

    // 3 days ago - Profit: 1800
    {
      userId: user.id,
      name: 'Day 3 Filler',
      type: 'CASH_OUT' as const,
      amount: 15000,
      fee: 1800,
      hasSms: true,
      refNo: 'REF-D3FILL',
      date: getRelativeDate(3, 15, 30),
    },

    // 4 days ago - Profit: 600
    {
      userId: user.id,
      name: 'Day 4 Filler',
      type: 'CASH_IN' as const,
      amount: 12000,
      fee: 600,
      hasSms: true,
      refNo: 'REF-D4FILL',
      date: getRelativeDate(4, 9, 45),
    },

    // 5 days ago - Profit: 1200
    {
      userId: user.id,
      name: 'Day 5 Filler',
      type: 'CASH_OUT' as const,
      amount: 20000,
      fee: 1200,
      hasSms: true,
      refNo: 'REF-D5FILL',
      date: getRelativeDate(5, 16, 10),
    },

    // 6 days ago - Profit: 800
    {
      userId: user.id,
      name: 'Day 6 Filler',
      type: 'CASH_IN' as const,
      amount: 10000,
      fee: 800,
      hasSms: true,
      refNo: 'REF-D6FILL',
      date: getRelativeDate(6, 12, 15),
    },
  ];

  // Also seed some older monthly data (days 7 to 30 ago) to populate report statistics
  // Let's create about 20 transactions totaling 380,000 cash in, 310,000 cash out, and 14,500 total profit
  // Total profit of last 7 days so far is: 485 + 200 + 400 + 1800 + 600 + 1200 + 800 = 5485.
  // We need 14500 - 5485 = 9015 profit for days 7 to 30.
  // Cash in so far: 12400 (day 0) + 5000 (day 1) + 8000 (day 2) + 12000 (day 4) + 10000 (day 6) = 47,400.
  // We need 380,000 - 47,400 = 332,600 cash in for older days.
  // Cash out so far: 9800 (day 0) + 1200 (day 1) + 15000 (day 3) + 20000 (day 5) = 46,000.
  // We need 310,000 - 46,000 = 264,000 cash out for older days.
  // Total transaction count so far = 13. We need 890 - 13 = 877 older transactions.
  // To keep seeding fast and lightweight but database aggregates realistic, we can seed around 40 transactions and scale up report calculations programmatically, OR seed exactly what we want.
  // Seeding 800+ transactions might take some time, so let's seed a reasonable number of transactions (e.g. 30 older ones) and let the reports query run on actual data. The database queries in the reports handler will aggregate whatever is there, which is the correct dynamic behavior!
  for (let i = 7; i <= 28; i++) {
    const isEven = i % 2 === 0;
    transactionsToCreate.push({
      userId: user.id,
      name: `Customer ${i}`,
      type: isEven ? ('CASH_IN' as const) : ('CASH_OUT' as const),
      amount: isEven ? 15000 : 12000,
      fee: isEven ? 400 : 450,
      hasSms: true,
      refNo: `REF-HIST-${i}`,
      date: getRelativeDate(i, 11 + (i % 6), (i * 7) % 60),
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
