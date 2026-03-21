import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Decimal } from "decimal.js";
import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({
  adapter,
  transactionOptions: { timeout: 30000, maxWait: 10000 },
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function uuid(): string {
  return crypto.randomUUID();
}

/** Returns a Date for the 1st of month, N months from now (negative = past). */
function monthsFromNow(n: number): Date {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + n);
  return d;
}

/** Returns a Date for a specific day offset from today. */
function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function main() {
  console.log("Seeding Netzer Finance Portal...\n");

  // =========================================================================
  // 0. Clear existing data (respect FK order)
  // =========================================================================
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.financialMovement.deleteMany(),
    prisma.contract.deleteMany(),
    prisma.document.deleteMany(),
    prisma.ratingHistory.deleteMany(),
    prisma.investment.deleteMany(),
    prisma.operation.deleteMany(),
    prisma.investor.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.accessLog.deleteMany(),
    prisma.profitabilitySnapshot.deleteMany(),
    prisma.profile.deleteMany(),
  ]);
  console.log("Cleared existing data.");

  // =========================================================================
  // 1. Profiles
  // =========================================================================
  const profileIds = {
    ricardo: uuid(),
    ana: uuid(),
    pedro: uuid(),
    marcos: uuid(),
    juliana: uuid(),
  };

  const profiles = await prisma.$transaction([
    prisma.profile.create({
      data: {
        id: profileIds.ricardo,
        email: "admin@netzer.com.br",
        name: "Ricardo Netzer",
        role: "ADMIN_MASTER",
        status: "ACTIVE",
        phone: "+55 11 99999-0001",
      },
    }),
    prisma.profile.create({
      data: {
        id: profileIds.ana,
        email: "ana@netzer.com.br",
        name: "Ana Carolina Silva",
        role: "DIRECTOR",
        status: "ACTIVE",
        phone: "+55 11 99999-0002",
      },
    }),
    prisma.profile.create({
      data: {
        id: profileIds.pedro,
        email: "pedro@netzer.com.br",
        name: "Pedro Mendes",
        role: "OPERATIONS",
        status: "ACTIVE",
        phone: "+55 11 99999-0003",
      },
    }),
    prisma.profile.create({
      data: {
        id: profileIds.marcos,
        email: "marcos@investidor.com",
        name: "Marcos Oliveira",
        role: "INVESTOR",
        status: "ACTIVE",
        phone: "+55 11 98888-0001",
      },
    }),
    prisma.profile.create({
      data: {
        id: profileIds.juliana,
        email: "juliana@investidor.com",
        name: "Juliana Santos",
        role: "INVESTOR",
        status: "ACTIVE",
        phone: "+55 21 98888-0002",
      },
    }),
  ]);
  console.log(`Created ${profiles.length} profiles.`);

  // =========================================================================
  // 2. Investors
  // =========================================================================
  const investorIds = { marcos: uuid(), juliana: uuid() };

  const investors = await prisma.$transaction([
    prisma.investor.create({
      data: {
        id: investorIds.marcos,
        profileId: profileIds.marcos,
        cpfCnpj: "123.456.789-00",
        investorProfile: "MODERATE",
        bankName: "Banco Itau",
        bankAgency: "1234",
        bankAccount: "56789-0",
        kycStatus: "APPROVED",
        leadOrigin: "Indicacao",
      },
    }),
    prisma.investor.create({
      data: {
        id: investorIds.juliana,
        profileId: profileIds.juliana,
        cpfCnpj: "987.654.321-00",
        investorProfile: "CONSERVATIVE",
        bankName: "Banco Bradesco",
        bankAgency: "5678",
        bankAccount: "12345-6",
        kycStatus: "APPROVED",
        leadOrigin: "Website",
      },
    }),
  ]);
  console.log(`Created ${investors.length} investors.`);

  // =========================================================================
  // 3. Operations
  // =========================================================================
  const operationDefs = [
    {
      code: "CRI-2025-001",
      projectName: "CRI Residencial Park Sul",
      category: "CRI" as const,
      borrower: "Park Sul Empreendimentos S.A.",
      borrowerCnpj: "12.345.678/0001-01",
      totalAmount: 25_000_000,
      annualRate: 14.5,
      termMonths: 36,
      status: "ACTIVE" as const,
      rating: "AAA" as const,
      sector: "Imobiliario",
      region: "SP",
    },
    {
      code: "CRA-2025-001",
      projectName: "CRA Agro Vale do Sao Francisco",
      category: "CRA" as const,
      borrower: "AgroBrasil Cooperativa",
      borrowerCnpj: "23.456.789/0001-02",
      totalAmount: 15_000_000,
      annualRate: 15.0,
      termMonths: 24,
      status: "ACTIVE" as const,
      rating: "AA" as const,
      sector: "Agro",
      region: "BA",
    },
    {
      code: "DEB-2025-001",
      projectName: "Debenture Solar Nordeste",
      category: "DEBENTURE" as const,
      borrower: "Energia Solar Nordeste Ltda.",
      borrowerCnpj: "34.567.890/0001-03",
      totalAmount: 50_000_000,
      annualRate: 13.75,
      termMonths: 48,
      status: "ACTIVE" as const,
      rating: "AAA" as const,
      sector: "Energia",
      region: "RJ",
    },
    {
      code: "CCB-2025-001",
      projectName: "CCB Tech Innovation Hub",
      category: "CCB" as const,
      borrower: "TechBR Inovacoes S.A.",
      borrowerCnpj: "45.678.901/0001-04",
      totalAmount: 5_000_000,
      annualRate: 17.5,
      termMonths: 18,
      status: "ACTIVE" as const,
      rating: "A" as const,
      sector: "Tecnologia",
      region: "SP",
    },
    {
      code: "FIDC-2025-001",
      projectName: "FIDC Recebiveis Saude",
      category: "FIDC" as const,
      borrower: "HealthCorp Administradora",
      borrowerCnpj: "56.789.012/0001-05",
      totalAmount: 30_000_000,
      annualRate: 16.0,
      termMonths: 36,
      status: "ACTIVE" as const,
      rating: "AA" as const,
      sector: "Saude",
      region: "MG",
    },
    {
      code: "CRI-2025-002",
      projectName: "CRI Logistica Sul",
      category: "CRI" as const,
      borrower: "LogSul Empreendimentos",
      borrowerCnpj: "67.890.123/0001-06",
      totalAmount: 20_000_000,
      annualRate: 15.25,
      termMonths: 30,
      status: "FUNDRAISING" as const,
      rating: "A" as const,
      sector: "Imobiliario",
      region: "PR",
    },
    {
      code: "CRA-2025-002",
      projectName: "CRA Graos Cerrado",
      category: "CRA" as const,
      borrower: "Cerrado Agropecuaria S.A.",
      borrowerCnpj: "78.901.234/0001-07",
      totalAmount: 12_000_000,
      annualRate: 14.0,
      termMonths: 24,
      status: "FUNDRAISING" as const,
      rating: "BBB" as const,
      sector: "Agro",
      region: "MG",
    },
    {
      code: "DEB-2024-003",
      projectName: "Debenture Infraestrutura Portuaria",
      category: "DEBENTURE" as const,
      borrower: "Portus Engenharia S.A.",
      borrowerCnpj: "89.012.345/0001-08",
      totalAmount: 40_000_000,
      annualRate: 12.5,
      termMonths: 60,
      status: "LATE" as const,
      rating: "BB" as const,
      sector: "Infraestrutura",
      region: "SC",
    },
    {
      code: "CCB-2024-002",
      projectName: "CCB Varejo Digital",
      category: "CCB" as const,
      borrower: "DigiRetail Comercio Ltda.",
      borrowerCnpj: "90.123.456/0001-09",
      totalAmount: 3_000_000,
      annualRate: 18.0,
      termMonths: 12,
      status: "DEFAULT" as const,
      rating: "BB" as const,
      sector: "Varejo",
      region: "SP",
    },
    {
      code: "CRA-2024-003",
      projectName: "CRA Cafeicultura Premium",
      category: "CRA" as const,
      borrower: "Cafe Premium do Brasil S.A.",
      borrowerCnpj: "01.234.567/0001-10",
      totalAmount: 8_000_000,
      annualRate: 13.0,
      termMonths: 24,
      status: "SETTLED" as const,
      rating: "AAA" as const,
      sector: "Agro",
      region: "MG",
    },
  ];

  const operationIds: string[] = [];

  const operations = await prisma.$transaction(
    operationDefs.map((op) => {
      const id = uuid();
      operationIds.push(id);

      const fundedPct =
        op.status === "SETTLED"
          ? 1.0
          : op.status === "FUNDRAISING"
            ? Math.random() * 0.4 + 0.1
            : Math.random() * 0.3 + 0.7;
      const funded = Math.round(op.totalAmount * fundedPct);
      const available = op.totalAmount - funded;

      const startOffset =
        op.status === "SETTLED" ? -op.termMonths - 2 : -(Math.floor(Math.random() * 6) + 1);

      return prisma.operation.create({
        data: {
          id,
          code: op.code,
          projectName: op.projectName,
          category: op.category,
          borrower: op.borrower,
          borrowerCnpj: op.borrowerCnpj,
          totalAmount: new Decimal(op.totalAmount),
          fundedAmount: new Decimal(funded),
          availableAmount: new Decimal(available),
          annualRate: new Decimal(op.annualRate),
          termMonths: op.termMonths,
          startDate: monthsFromNow(startOffset),
          endDate: monthsFromNow(startOffset + op.termMonths),
          status: op.status,
          rating: op.rating,
          sector: op.sector,
          region: op.region,
        },
      });
    })
  );
  console.log(`Created ${operations.length} operations.`);

  // =========================================================================
  // 4. Investments
  // =========================================================================
  const investmentDefs: {
    investorId: string;
    operationIdx: number;
    amount: number;
    personalRate: number;
  }[] = [
    // Marcos - 8 investments
    { investorId: investorIds.marcos, operationIdx: 0, amount: 1_500_000, personalRate: 13.5 },
    { investorId: investorIds.marcos, operationIdx: 1, amount: 800_000, personalRate: 14.0 },
    { investorId: investorIds.marcos, operationIdx: 2, amount: 2_000_000, personalRate: 12.75 },
    { investorId: investorIds.marcos, operationIdx: 3, amount: 300_000, personalRate: 16.5 },
    { investorId: investorIds.marcos, operationIdx: 4, amount: 1_200_000, personalRate: 15.0 },
    { investorId: investorIds.marcos, operationIdx: 7, amount: 500_000, personalRate: 11.5 },
    { investorId: investorIds.marcos, operationIdx: 8, amount: 150_000, personalRate: 17.0 },
    { investorId: investorIds.marcos, operationIdx: 9, amount: 600_000, personalRate: 12.0 },
    // Juliana - 7 investments
    { investorId: investorIds.juliana, operationIdx: 0, amount: 1_000_000, personalRate: 13.5 },
    { investorId: investorIds.juliana, operationIdx: 1, amount: 500_000, personalRate: 14.0 },
    { investorId: investorIds.juliana, operationIdx: 2, amount: 1_500_000, personalRate: 12.75 },
    { investorId: investorIds.juliana, operationIdx: 4, amount: 700_000, personalRate: 15.0 },
    { investorId: investorIds.juliana, operationIdx: 5, amount: 200_000, personalRate: 14.25 },
    { investorId: investorIds.juliana, operationIdx: 7, amount: 350_000, personalRate: 11.5 },
    { investorId: investorIds.juliana, operationIdx: 9, amount: 50_000, personalRate: 12.0 },
  ];

  const investmentIds: string[] = [];

  const investmentResults = await prisma.$transaction(
    investmentDefs.map((inv) => {
      const id = uuid();
      investmentIds.push(id);

      const opStatus = operationDefs[inv.operationIdx].status;
      const invStatus =
        opStatus === "SETTLED" ? "SETTLED" : opStatus === "DEFAULT" ? "ACTIVE" : "ACTIVE";

      const balance = inv.amount * (1 + inv.personalRate / 100 / 12 * 3); // ~3 months accrued

      return prisma.investment.create({
        data: {
          id,
          investorId: inv.investorId,
          operationId: operationIds[inv.operationIdx],
          amount: new Decimal(inv.amount),
          personalRate: new Decimal(inv.personalRate),
          currentBalance: new Decimal(Math.round(balance * 100) / 100),
          status: invStatus as "ACTIVE" | "SETTLED" | "CANCELLED",
          investedAt: monthsFromNow(-6),
          settledAt: invStatus === "SETTLED" ? monthsFromNow(-1) : null,
        },
      });
    })
  );
  console.log(`Created ${investmentResults.length} investments.`);

  // =========================================================================
  // 5. Contracts
  // =========================================================================
  const contractDefs: {
    operationIdx: number;
    investmentIdx: number | null;
    title: string;
    type: "SUBSCRIPTION" | "GUARANTEE" | "ASSIGNMENT" | "ADDENDUM";
    status: "DRAFT" | "PENDING_SIGNATURE" | "SIGNED" | "CANCELLED";
  }[] = [
    { operationIdx: 0, investmentIdx: 0, title: "Termo de Adesao - CRI Park Sul - Marcos", type: "SUBSCRIPTION", status: "SIGNED" },
    { operationIdx: 0, investmentIdx: 8, title: "Termo de Adesao - CRI Park Sul - Juliana", type: "SUBSCRIPTION", status: "SIGNED" },
    { operationIdx: 1, investmentIdx: 1, title: "Termo de Adesao - CRA Vale SF - Marcos", type: "SUBSCRIPTION", status: "SIGNED" },
    { operationIdx: 2, investmentIdx: null, title: "Garantia Real - Debenture Solar Nordeste", type: "GUARANTEE", status: "SIGNED" },
    { operationIdx: 2, investmentIdx: 2, title: "Termo de Adesao - Deb Solar NE - Marcos", type: "SUBSCRIPTION", status: "SIGNED" },
    { operationIdx: 3, investmentIdx: 3, title: "Termo de Adesao - CCB Tech - Marcos", type: "SUBSCRIPTION", status: "PENDING_SIGNATURE" },
    { operationIdx: 4, investmentIdx: null, title: "Garantia Fiduciaria - FIDC Saude", type: "GUARANTEE", status: "SIGNED" },
    { operationIdx: 5, investmentIdx: null, title: "Garantia Real - CRI Logistica Sul", type: "GUARANTEE", status: "DRAFT" },
    { operationIdx: 7, investmentIdx: null, title: "Garantia Real - Deb Infraestrutura Portuaria", type: "GUARANTEE", status: "SIGNED" },
    { operationIdx: 9, investmentIdx: 7, title: "Termo de Adesao - CRA Cafe - Marcos", type: "SUBSCRIPTION", status: "SIGNED" },
  ];

  const contracts = await prisma.$transaction(
    contractDefs.map((c) =>
      prisma.contract.create({
        data: {
          id: uuid(),
          operationId: operationIds[c.operationIdx],
          investmentId: c.investmentIdx !== null ? investmentIds[c.investmentIdx] : null,
          title: c.title,
          type: c.type,
          status: c.status,
          storagePath: `contracts/${operationDefs[c.operationIdx].code}/${uuid()}.pdf`,
          signedAt: c.status === "SIGNED" ? monthsFromNow(-3) : null,
        },
      })
    )
  );
  console.log(`Created ${contracts.length} contracts.`);

  // =========================================================================
  // 6. Financial Movements (60 movements across operations)
  // =========================================================================
  const movementData: Parameters<typeof prisma.financialMovement.create>[0]["data"][] = [];

  // Distribute movements across the first 5 active operations and investments
  const movementTargets = [
    { opIdx: 0, invIdx: 0 },
    { opIdx: 0, invIdx: 8 },
    { opIdx: 1, invIdx: 1 },
    { opIdx: 2, invIdx: 2 },
    { opIdx: 4, invIdx: 4 },
  ];

  const today = new Date();

  for (const target of movementTargets) {
    const opRate = operationDefs[target.opIdx].annualRate;
    const invAmount = investmentDefs[target.invIdx].amount;
    const monthlyInterest = (invAmount * opRate) / 100 / 12;
    const monthlyAmort = invAmount / 24;

    for (let month = 0; month < 12; month++) {
      const dueDate = monthsFromNow(-11 + month);
      const isPast = dueDate < today;

      // Interest movement
      movementData.push({
        id: uuid(),
        operationId: operationIds[target.opIdx],
        investmentId: investmentIds[target.invIdx],
        type: "INTEREST",
        amount: new Decimal(Math.round(monthlyInterest * 100) / 100),
        dueDate,
        paidDate: isPast ? dueDate : null,
        status: isPast ? "PAID" : "PENDING",
      });
    }
  }

  // Also add some DEPOSIT and AMORTIZATION entries to reach 60
  // We have 5 targets * 12 = 60 interest movements. Let's replace some to add variety.
  // Actually we already have 60. Let's make 12 of them AMORTIZATION and add DEPOSIT entries at start.
  // Replace the last 2 months of each target with AMORTIZATION type
  // Instead, let's just adjust: we have exactly 60. Remap some types for variety.

  // Convert some to AMORTIZATION and add initial DEPOSIT
  // We'll modify the array in place for variety
  for (let i = 0; i < movementData.length; i++) {
    // Every 4th movement becomes AMORTIZATION
    if (i % 4 === 0) {
      movementData[i].type = "AMORTIZATION";
      // Amortization amounts are typically larger
      const currentAmt = Number(movementData[i].amount);
      movementData[i].amount = new Decimal(Math.round(currentAmt * 3 * 100) / 100);
    }
    // Every 12th movement becomes DEPOSIT (first of each series)
    if (i % 12 === 0) {
      movementData[i].type = "DEPOSIT";
      movementData[i].amount = new Decimal(investmentDefs[movementTargets[Math.floor(i / 12)].invIdx].amount);
    }
  }

  const movements = await prisma.$transaction(
    movementData.map((m) => prisma.financialMovement.create({ data: m }))
  );
  console.log(`Created ${movements.length} financial movements.`);

  // =========================================================================
  // 7. ProfitabilitySnapshots (12 months)
  // =========================================================================
  const snapshotData: Parameters<typeof prisma.profitabilitySnapshot.create>[0]["data"][] = [];

  for (let i = 11; i >= 0; i--) {
    const month = monthsFromNow(-i);
    const progress = (12 - i) / 12; // 0.08 -> 1.0

    snapshotData.push({
      id: uuid(),
      referenceMonth: month,
      netzerReturn: new Decimal((1.2 + progress * 0.3).toFixed(4)),
      cdiReturn: new Decimal((1.0 + progress * 0.1).toFixed(4)),
      poupancaReturn: new Decimal((0.5 + progress * 0.2).toFixed(4)),
      ipcaReturn: new Decimal((0.3 + progress * 0.2).toFixed(4)),
      portfolioValue: new Decimal(Math.round(80_000_000 + progress * 40_000_000)),
      totalInvestors: Math.floor(50 + progress * 30),
      totalOperations: Math.floor(8 + progress * 5),
    });
  }

  const snapshots = await prisma.$transaction(
    snapshotData.map((s) => prisma.profitabilitySnapshot.create({ data: s }))
  );
  console.log(`Created ${snapshots.length} profitability snapshots.`);

  // =========================================================================
  // 8. Notifications (10)
  // =========================================================================
  const notificationDefs: {
    userId: string;
    title: string;
    message: string;
    type: "PAYMENT" | "CONTRACT" | "DOCUMENT" | "ALERT" | "SYSTEM";
    isRead: boolean;
    daysAgo: number;
  }[] = [
    { userId: profileIds.marcos, title: "Pagamento recebido", message: "Juros do CRI Park Sul creditados: R$ 16.875,00", type: "PAYMENT", isRead: true, daysAgo: 2 },
    { userId: profileIds.marcos, title: "Novo contrato disponivel", message: "Termo de adesao do CCB Tech Innovation Hub aguardando assinatura.", type: "CONTRACT", isRead: false, daysAgo: 1 },
    { userId: profileIds.marcos, title: "Relatorio mensal", message: "Seu relatorio de rentabilidade de fevereiro ja esta disponivel.", type: "DOCUMENT", isRead: false, daysAgo: 5 },
    { userId: profileIds.marcos, title: "Alerta de operacao", message: "A operacao DEB Infraestrutura Portuaria apresenta atraso no pagamento.", type: "ALERT", isRead: true, daysAgo: 10 },
    { userId: profileIds.marcos, title: "Nova oportunidade", message: "CRI Logistica Sul esta em fase de captacao. Consulte os detalhes.", type: "SYSTEM", isRead: false, daysAgo: 3 },
    { userId: profileIds.juliana, title: "Pagamento recebido", message: "Juros do CRI Park Sul creditados: R$ 11.250,00", type: "PAYMENT", isRead: true, daysAgo: 2 },
    { userId: profileIds.juliana, title: "KYC aprovado", message: "Sua documentacao KYC foi aprovada com sucesso.", type: "SYSTEM", isRead: true, daysAgo: 30 },
    { userId: profileIds.juliana, title: "Amortizacao recebida", message: "Parcela de amortizacao do CRA Vale do SF creditada: R$ 20.833,33", type: "PAYMENT", isRead: false, daysAgo: 7 },
    { userId: profileIds.juliana, title: "Operacao liquidada", message: "O CRA Cafeicultura Premium foi liquidado integralmente.", type: "ALERT", isRead: true, daysAgo: 15 },
    { userId: profileIds.juliana, title: "Atualizacao de sistema", message: "Nova funcionalidade de exportacao de extratos disponivel no portal.", type: "SYSTEM", isRead: false, daysAgo: 0 },
  ];

  const notifications = await prisma.$transaction(
    notificationDefs.map((n) =>
      prisma.notification.create({
        data: {
          id: uuid(),
          userId: n.userId,
          title: n.title,
          message: n.message,
          type: n.type,
          isRead: n.isRead,
          createdAt: daysFromNow(-n.daysAgo),
        },
      })
    )
  );
  console.log(`Created ${notifications.length} notifications.`);

  // =========================================================================
  // Done
  // =========================================================================
  console.log("\nSeed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
