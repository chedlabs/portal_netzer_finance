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

function date(str: string): Date {
  return new Date(str + "T00:00:00.000Z");
}

function monthsFromNow(n: number): Date {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + n);
  return d;
}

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
  console.log("Seeding Netzer Finance Portal — Securitizadora S.A.\n");

  // =========================================================================
  // 0. Clear existing data (respect FK order)
  // =========================================================================
  // Truncate all tables with CASCADE to avoid FK issues
  const tables = [
    "notifications", "financial_movements", "contracts", "documents",
    "rating_history", "investments", "operations", "borrowers",
    "investors", "audit_logs", "access_logs", "profitability_snapshots", "profiles",
  ];
  for (const table of tables) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE`);
  }
  console.log("Cleared existing data.");

  // =========================================================================
  // 1. Profiles (8) — 3 staff + 5 investors
  // =========================================================================
  const pId = {
    theo: uuid(),
    augusto: uuid(),
    alexandre: uuid(),
    edgar: uuid(),
    carlos: uuid(),
    mariana: uuid(),
    roberto: uuid(),
    patricia: uuid(),
  };

  await prisma.$transaction([
    // Staff
    prisma.profile.create({
      data: { id: pId.theo, email: "theo@netzer.com.br", name: "Theophilo Spyra", role: "ADMIN_MASTER", status: "ACTIVE", phone: "+55 41 99999-0001" },
    }),
    prisma.profile.create({
      data: { id: pId.augusto, email: "augusto@netzer.com.br", name: "Augusto Netto", role: "DIRECTOR", status: "ACTIVE", phone: "+55 41 99999-0002" },
    }),
    prisma.profile.create({
      data: { id: pId.alexandre, email: "alexandre@netzer.com.br", name: "Alexandre Rossetti", role: "OPERATIONS", status: "ACTIVE", phone: "+55 41 99999-0003" },
    }),
    // Investors
    prisma.profile.create({
      data: { id: pId.edgar, email: "edgar@investidor.com", name: "Edgar Mendonça", role: "INVESTOR", status: "ACTIVE", phone: "+55 41 98765-0001" },
    }),
    prisma.profile.create({
      data: { id: pId.carlos, email: "carlos@investidor.com", name: "Carlos Eduardo Silva", role: "INVESTOR", status: "ACTIVE", phone: "+55 11 98888-0001" },
    }),
    prisma.profile.create({
      data: { id: pId.mariana, email: "mariana@investidor.com", name: "Mariana Costa Oliveira", role: "INVESTOR", status: "ACTIVE", phone: "+55 21 98888-0002" },
    }),
    prisma.profile.create({
      data: { id: pId.roberto, email: "roberto@investidor.com", name: "Roberto Almeida Santos", role: "INVESTOR", status: "ACTIVE", phone: "+55 31 97777-0001" },
    }),
    prisma.profile.create({
      data: { id: pId.patricia, email: "patricia@investidor.com", name: "Patrícia Ferreira Lima", role: "INVESTOR", status: "ACTIVE", phone: "+55 51 96666-0001" },
    }),
  ]);
  console.log("Created 8 profiles.");

  // =========================================================================
  // 2. Investors (5)
  // =========================================================================
  const iId = {
    edgar: uuid(),
    carlos: uuid(),
    mariana: uuid(),
    roberto: uuid(),
    patricia: uuid(),
  };

  await prisma.$transaction([
    prisma.investor.create({
      data: {
        id: iId.edgar, profileId: pId.edgar,
        cpfCnpj: "123.456.789-00", investorProfile: "MODERATE",
        bankName: "Banco Itaú", bankAgency: "0341", bankAccount: "12345-6",
        kycStatus: "APPROVED", leadOrigin: "Indicação direta",
      },
    }),
    prisma.investor.create({
      data: {
        id: iId.carlos, profileId: pId.carlos,
        cpfCnpj: "321.654.987-00", investorProfile: "AGGRESSIVE",
        bankName: "Banco Bradesco", bankAgency: "1234", bankAccount: "56789-0",
        kycStatus: "APPROVED", leadOrigin: "Indicação",
      },
    }),
    prisma.investor.create({
      data: {
        id: iId.mariana, profileId: pId.mariana,
        cpfCnpj: "789.456.123-00", investorProfile: "CONSERVATIVE",
        bankName: "Banco do Brasil", bankAgency: "5678", bankAccount: "12345-6",
        kycStatus: "APPROVED", leadOrigin: "Website",
      },
    }),
    prisma.investor.create({
      data: {
        id: iId.roberto, profileId: pId.roberto,
        cpfCnpj: "456.789.123-00", investorProfile: "AGGRESSIVE",
        bankName: "BTG Pactual", bankAgency: "0001", bankAccount: "98765-4",
        kycStatus: "APPROVED", leadOrigin: "Evento",
      },
    }),
    prisma.investor.create({
      data: {
        id: iId.patricia, profileId: pId.patricia,
        cpfCnpj: "654.321.987-00", investorProfile: "MODERATE",
        bankName: "Nubank", bankAgency: "0001", bankAccount: "11111-1",
        kycStatus: "APPROVED", leadOrigin: "Indicação",
      },
    }),
  ]);
  console.log("Created 5 investors.");

  // =========================================================================
  // 3. Borrowers (6) — Igrejas reais do portfólio Netzer
  // =========================================================================
  const bId = {
    alcance: uuid(),
    vidaPlena: uuid(),
    zion: uuid(),
    dunamis: uuid(),
    relevans: uuid(),
    believe: uuid(),
  };

  await prisma.$transaction([
    prisma.borrower.create({
      data: {
        id: bId.alcance, name: "Comunidade Alcance Curitiba", cnpj: "04.567.890/0001-01",
        type: "IGREJA", leader: "Pr. Luciano Subirá", members: 21000, followers: 2000000,
        city: "Curitiba", state: "PR", foundedYear: 2005,
        description: "Uma das maiores comunidades evangélicas do Paraná, com forte atuação social e projetos comunitários.",
      },
    }),
    prisma.borrower.create({
      data: {
        id: bId.vidaPlena, name: "Comunidade Vida Plena", cnpj: "05.678.901/0001-02",
        type: "IGREJA", leader: "Pr. Márcio Martins", members: 5600, followers: 26000,
        city: "Curitiba", state: "PR", foundedYear: 2001,
        description: "Comunidade consolidada em Curitiba com projetos de expansão para acomodar 3.000 pessoas.",
      },
    }),
    prisma.borrower.create({
      data: {
        id: bId.zion, name: "Zion Church", cnpj: "06.789.012/0001-03",
        type: "IGREJA", leader: "Pr. Teo Hayashi", members: 8000, followers: 317000,
        city: "São Paulo", state: "SP", foundedYear: 1977,
        description: "Igreja com forte presença digital e projeto de aquisição de nova sede em São Paulo.",
      },
    }),
    prisma.borrower.create({
      data: {
        id: bId.dunamis, name: "Igreja Dunamis", cnpj: "07.890.123/0001-04",
        type: "IGREJA", leader: null, members: 3000, followers: 15000,
        city: "Florianópolis", state: "SC", foundedYear: null,
        description: "Igreja em crescimento em Santa Catarina com projeto de reforma e ampliação do templo.",
      },
    }),
    prisma.borrower.create({
      data: {
        id: bId.relevans, name: "Relevans Church", cnpj: "08.901.234/0001-05",
        type: "IGREJA", leader: null, members: 2000, followers: 8000,
        city: "São Luís", state: "MA", foundedYear: null,
        description: "Igreja no Maranhão com projeto de construção de sede regional.",
      },
    }),
    prisma.borrower.create({
      data: {
        id: bId.believe, name: "Believe Church", cnpj: "09.012.345/0001-06",
        type: "IGREJA", leader: null, members: 1500, followers: 5000,
        city: "Maceió", state: "AL", foundedYear: null,
        description: "Igreja em Alagoas com projeto de aquisição de terreno para escola comunitária.",
      },
    }),
  ]);
  console.log("Created 6 borrowers.");

  // =========================================================================
  // 4. Operations (6) — Debêntures lastreadas por CCBs
  //    Taxas baseadas no portfólio real: 1.50% a.m., 180% CDI, 200% CDI + 6% a.a.
  // =========================================================================
  const opId: Record<string, string> = {};

  const opDefs = [
    {
      key: "alcance", code: "NTZ-2024-001", project: "Aquisição propriedade projetos sociais",
      borrower: bId.alcance, total: 2_500_000, rate: 18.00, cdi: 180,
      status: "ACTIVE" as const, guarantee: "BOTH" as const,
      gValue: 8_600_000, gRatio: 3.44, gaAssets: 15_000_000, gaRatio: 6.0,
      start: date("2022-10-27"), end: date("2027-10-27"),
    },
    {
      key: "vidaPlena", code: "NTZ-2024-002", project: "Finalização prédio 3000 pessoas",
      borrower: bId.vidaPlena, total: 1_500_000, rate: 18.00, cdi: 180,
      status: "ACTIVE" as const, guarantee: "BOTH" as const,
      gValue: 5_000_000, gRatio: 3.33, gaAssets: 20_000_000, gaRatio: 13.33,
      start: date("2022-10-27"), end: date("2027-10-27"),
    },
    {
      key: "zion", code: "NTZ-2024-003", project: "Aquisição imóvel nova sede",
      borrower: bId.zion, total: 4_000_000, rate: 24.00, cdi: 200,
      status: "ACTIVE" as const, guarantee: "BOTH" as const,
      gValue: 35_000_000, gRatio: 8.75, gaAssets: 50_000_000, gaRatio: 12.50,
      start: date("2022-08-15"), end: date("2027-08-15"),
    },
    {
      key: "dunamis", code: "NTZ-2025-001", project: "Reforma e ampliação templo",
      borrower: bId.dunamis, total: 800_000, rate: 17.00, cdi: 122,
      status: "FUNDRAISING" as const, guarantee: "REAL_ESTATE" as const,
      gValue: 2_400_000, gRatio: 3.0, gaAssets: null, gaRatio: null,
      start: monthsFromNow(1), end: monthsFromNow(61),
    },
    {
      key: "relevans", code: "NTZ-2025-002", project: "Construção sede regional",
      borrower: bId.relevans, total: 2_000_000, rate: 17.50, cdi: 126,
      status: "FUNDRAISING" as const, guarantee: "BOTH" as const,
      gValue: 6_000_000, gRatio: 3.0, gaAssets: 8_000_000, gaRatio: 4.0,
      start: monthsFromNow(1), end: monthsFromNow(61),
    },
    {
      key: "believe", code: "NTZ-2023-001", project: "Aquisição terreno escola",
      borrower: bId.believe, total: 240_000, rate: 19.56, cdi: 150,
      status: "SETTLED" as const, guarantee: "REAL_ESTATE" as const,
      gValue: 720_000, gRatio: 3.0, gaAssets: null, gaRatio: null,
      start: date("2022-08-01"), end: date("2024-08-01"),
    },
  ];

  await prisma.$transaction(
    opDefs.map((op) => {
      const id = uuid();
      opId[op.key] = id;

      const funded = op.status === "FUNDRAISING"
        ? Math.round(op.total * (op.key === "dunamis" ? 0.35 : 0.20))
        : op.total;

      return prisma.operation.create({
        data: {
          id,
          code: op.code, projectName: op.project, borrowerId: op.borrower,
          totalAmount: new Decimal(op.total),
          fundedAmount: new Decimal(funded),
          availableAmount: new Decimal(op.total - funded),
          annualRate: new Decimal(op.rate), cdiPercentage: new Decimal(op.cdi),
          termMonths: 60, gracePeriodDays: 160, interestPayment: "MONTHLY",
          debenturePar: new Decimal(1000),
          startDate: op.start, endDate: op.end,
          status: op.status, rating: "AAA",
          guaranteeType: op.guarantee,
          guaranteeValue: op.gValue ? new Decimal(op.gValue) : null,
          guaranteeRatio: op.gRatio ? new Decimal(op.gRatio) : null,
          guarantorAssets: op.gaAssets ? new Decimal(op.gaAssets) : null,
          guarantorRatio: op.gaRatio ? new Decimal(op.gaRatio) : null,
        },
      });
    })
  );
  console.log("Created 6 operations.");

  // =========================================================================
  // 5. Investments
  //    Baseado no portfolio real do Edgar:
  //    - 1,50% a.m. (≈19.56% a.a.) → R$ 10k investido, saldo R$ 10.930,90
  //    - 180% CDI (≈18% a.a.)       → R$ 100k investido, saldo R$ 142.509,31
  //    - 200% CDI + 6% a.a. (≈24%)  → R$ 50k investido, saldo R$ 69.609,75
  //    - 180% CDI (≈18% a.a.)       → R$ 50k investido, saldo R$ 71.254,65
  // =========================================================================
  const invId: Record<string, string> = {};

  const invDefs = [
    // Edgar (4 investments — R$ 210k total, R$ 294.304,61 current — baseado nos prints)
    { key: "edgar_believe",    inv: iId.edgar,    op: "believe",    amount: 10_000,   debs: 10,   rate: 19.56, balance: 10_930.90,  dt: "2022-08-01", status: "ACTIVE" as const },
    { key: "edgar_alcance",    inv: iId.edgar,    op: "alcance",    amount: 100_000,  debs: 100,  rate: 18.00, balance: 142_509.31, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "edgar_zion",       inv: iId.edgar,    op: "zion",       amount: 50_000,   debs: 50,   rate: 24.00, balance: 69_609.75,  dt: "2022-08-15", status: "ACTIVE" as const },
    { key: "edgar_vidaPlena",  inv: iId.edgar,    op: "vidaPlena",  amount: 50_000,   debs: 50,   rate: 18.00, balance: 71_254.65,  dt: "2022-10-27", status: "ACTIVE" as const },

    // Carlos (5 investments — R$ 520k total, perfil agressivo)
    { key: "carlos_alcance",   inv: iId.carlos,   op: "alcance",    amount: 200_000,  debs: 200,  rate: 18.00, balance: 285_018.62, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "carlos_zion",      inv: iId.carlos,   op: "zion",       amount: 150_000,  debs: 150,  rate: 24.00, balance: 208_829.25, dt: "2022-08-15", status: "ACTIVE" as const },
    { key: "carlos_vidaPlena", inv: iId.carlos,   op: "vidaPlena",  amount: 80_000,   debs: 80,   rate: 18.00, balance: 114_007.44, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "carlos_dunamis",   inv: iId.carlos,   op: "dunamis",    amount: 50_000,   debs: 50,   rate: 17.00, balance: 50_000.00,  dt: "2025-02-01", status: "ACTIVE" as const },
    { key: "carlos_believe",   inv: iId.carlos,   op: "believe",    amount: 40_000,   debs: 40,   rate: 19.56, balance: 40_000.00,  dt: "2022-08-01", status: "SETTLED" as const },

    // Mariana (3 investments — R$ 180k total, perfil conservador)
    { key: "mariana_alcance",  inv: iId.mariana,  op: "alcance",    amount: 80_000,   debs: 80,   rate: 18.00, balance: 114_007.44, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "mariana_vidaPlena",inv: iId.mariana,  op: "vidaPlena",  amount: 60_000,   debs: 60,   rate: 18.00, balance: 85_505.58,  dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "mariana_believe",  inv: iId.mariana,  op: "believe",    amount: 40_000,   debs: 40,   rate: 19.56, balance: 40_000.00,  dt: "2022-08-01", status: "SETTLED" as const },

    // Roberto (4 investments — R$ 750k total, perfil agressivo, maior investidor)
    { key: "roberto_alcance",  inv: iId.roberto,  op: "alcance",    amount: 300_000,  debs: 300,  rate: 18.00, balance: 427_527.93, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "roberto_zion",     inv: iId.roberto,  op: "zion",       amount: 250_000,  debs: 250,  rate: 24.00, balance: 348_048.75, dt: "2022-08-15", status: "ACTIVE" as const },
    { key: "roberto_vidaPlena",inv: iId.roberto,  op: "vidaPlena",  amount: 100_000,  debs: 100,  rate: 18.00, balance: 142_509.31, dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "roberto_relevans", inv: iId.roberto,  op: "relevans",   amount: 100_000,  debs: 100,  rate: 17.50, balance: 100_000.00, dt: "2025-02-15", status: "ACTIVE" as const },

    // Patrícia (3 investments — R$ 130k total, perfil moderado)
    { key: "patricia_alcance", inv: iId.patricia, op: "alcance",    amount: 50_000,   debs: 50,   rate: 18.00, balance: 71_254.65,  dt: "2022-10-27", status: "ACTIVE" as const },
    { key: "patricia_zion",    inv: iId.patricia, op: "zion",       amount: 50_000,   debs: 50,   rate: 24.00, balance: 69_609.75,  dt: "2022-08-15", status: "ACTIVE" as const },
    { key: "patricia_believe", inv: iId.patricia, op: "believe",    amount: 30_000,   debs: 30,   rate: 19.56, balance: 30_000.00,  dt: "2022-08-01", status: "SETTLED" as const },
  ];

  await prisma.$transaction(
    invDefs.map((inv) => {
      const id = uuid();
      invId[inv.key] = id;
      return prisma.investment.create({
        data: {
          id,
          investorId: inv.inv,
          operationId: opId[inv.op],
          amount: new Decimal(inv.amount),
          debentures: inv.debs,
          personalRate: new Decimal(inv.rate),
          currentBalance: new Decimal(inv.balance),
          interestPayment: "MONTHLY",
          status: inv.status,
          investedAt: date(inv.dt),
          settledAt: inv.status === "SETTLED" ? date("2024-08-01") : null,
        },
      });
    })
  );
  console.log(`Created ${invDefs.length} investments.`);

  // =========================================================================
  // 6. Contracts
  // =========================================================================
  const contractDefs = [
    { op: "alcance",   inv: "edgar_alcance",    title: "Termo de Adesão - Alcance Curitiba - Edgar",    type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "vidaPlena", inv: "edgar_vidaPlena",  title: "Termo de Adesão - Vida Plena - Edgar",          type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "zion",      inv: "edgar_zion",       title: "Termo de Adesão - Zion Church - Edgar",         type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "believe",   inv: "edgar_believe",    title: "Termo de Adesão - Believe Church - Edgar",      type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "alcance",   inv: "carlos_alcance",   title: "Termo de Adesão - Alcance Curitiba - Carlos",   type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "zion",      inv: "carlos_zion",      title: "Termo de Adesão - Zion Church - Carlos",        type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "vidaPlena", inv: "carlos_vidaPlena", title: "Termo de Adesão - Vida Plena - Carlos",         type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "dunamis",   inv: "carlos_dunamis",   title: "Termo de Adesão - Dunamis - Carlos",            type: "SUBSCRIPTION" as const, status: "PENDING_SIGNATURE" as const },
    { op: "alcance",   inv: "roberto_alcance",  title: "Termo de Adesão - Alcance Curitiba - Roberto",  type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "zion",      inv: "roberto_zion",     title: "Termo de Adesão - Zion Church - Roberto",       type: "SUBSCRIPTION" as const, status: "SIGNED" as const },
    { op: "zion",      inv: null,               title: "Escritura de Debênture - Zion Church - Garantia Real", type: "GUARANTEE" as const, status: "SIGNED" as const },
    { op: "believe",   inv: null,               title: "Termo de Liquidação - Believe Church",           type: "ASSIGNMENT" as const,   status: "SIGNED" as const },
  ];

  await prisma.$transaction(
    contractDefs.map((c) =>
      prisma.contract.create({
        data: {
          id: uuid(),
          operationId: opId[c.op],
          investmentId: c.inv ? invId[c.inv] : null,
          title: c.title, type: c.type, status: c.status,
          storagePath: `contracts/${c.op}/${uuid()}.pdf`,
          signedAt: c.status === "SIGNED" ? monthsFromNow(-3) : null,
        },
      })
    )
  );
  console.log(`Created ${contractDefs.length} contracts.`);

  // =========================================================================
  // 7. Financial Movements
  //    Deposits + monthly interest for active investments
  // =========================================================================
  const movData: Parameters<typeof prisma.financialMovement.create>[0]["data"][] = [];
  const today = new Date();

  // Active investments with monthly interest
  const activeTargets = invDefs.filter((i) => i.status === "ACTIVE" && i.op !== "dunamis" && i.op !== "relevans");

  for (const target of activeTargets) {
    const monthlyInterest = (target.amount * target.rate) / 100 / 12;
    const startDt = date(target.dt);
    const monthsSinceStart = Math.floor((today.getTime() - startDt.getTime()) / (30.44 * 24 * 60 * 60 * 1000));

    // Initial deposit
    movData.push({
      id: uuid(),
      operationId: opId[target.op],
      investmentId: invId[target.key],
      type: "DEPOSIT",
      amount: new Decimal(target.amount),
      dueDate: startDt,
      paidDate: startDt,
      status: "PAID",
    });

    // Monthly interest (after 5-month grace period)
    const interestMonths = Math.max(monthsSinceStart - 5, 0);
    for (let m = 0; m < Math.min(interestMonths, 30); m++) {
      const monthsAgo = interestMonths - m;
      const dueDate = monthsFromNow(-monthsAgo);
      const isPast = dueDate < today;

      movData.push({
        id: uuid(),
        operationId: opId[target.op],
        investmentId: invId[target.key],
        type: "INTEREST",
        amount: new Decimal(Math.round(monthlyInterest * 100) / 100),
        dueDate,
        paidDate: isPast ? dueDate : null,
        status: isPast ? "PAID" : "PENDING",
      });
    }

    // 2 future interest payments
    for (let m = 1; m <= 2; m++) {
      movData.push({
        id: uuid(),
        operationId: opId[target.op],
        investmentId: invId[target.key],
        type: "INTEREST",
        amount: new Decimal(Math.round(monthlyInterest * 100) / 100),
        dueDate: monthsFromNow(m),
        paidDate: null,
        status: "PENDING",
      });
    }
  }

  // Settlement movements for settled (Believe Church)
  const settledInvs = invDefs.filter((i) => i.status === "SETTLED");
  for (const t of settledInvs) {
    movData.push({
      id: uuid(),
      operationId: opId[t.op],
      investmentId: invId[t.key],
      type: "SETTLEMENT",
      amount: new Decimal(t.amount),
      dueDate: date("2024-08-01"),
      paidDate: date("2024-08-01"),
      status: "PAID",
    });
  }

  // Insert in batches of 30 to avoid transaction timeout
  const BATCH = 30;
  for (let i = 0; i < movData.length; i += BATCH) {
    const batch = movData.slice(i, i + BATCH);
    await prisma.$transaction(
      batch.map((m) => prisma.financialMovement.create({ data: m }))
    );
  }
  console.log(`Created ${movData.length} financial movements.`);

  // =========================================================================
  // 8. Profitability Snapshots (12 months)
  //    Netzer ~1.3-1.5% mensal | CDI ~1.0-1.1% | Poupança ~0.55-0.65%
  //    Portfolio crescendo de R$ 30M para R$ 52M
  // =========================================================================
  const snapData: Parameters<typeof prisma.profitabilitySnapshot.create>[0]["data"][] = [];

  for (let i = 11; i >= 0; i--) {
    const month = monthsFromNow(-i);
    const progress = (12 - i) / 12;

    snapData.push({
      id: uuid(),
      referenceMonth: month,
      netzerReturn: new Decimal((1.30 + progress * 0.20).toFixed(4)),
      cdiReturn: new Decimal((1.00 + progress * 0.10).toFixed(4)),
      poupancaReturn: new Decimal((0.55 + progress * 0.10).toFixed(4)),
      ipcaReturn: new Decimal((0.35 + progress * 0.15).toFixed(4)),
      portfolioValue: new Decimal(Math.round(30_000_000 + progress * 22_000_000)),
      totalInvestors: Math.floor(15 + progress * 35),
      totalOperations: Math.floor(3 + progress * 5),
      defaultRate: new Decimal("0.0000"),
      delinquencyRate: new Decimal((0.0005 + progress * 0.0057).toFixed(4)),
      litigationCount: 0,
    });
  }

  await prisma.$transaction(
    snapData.map((s) => prisma.profitabilitySnapshot.create({ data: s }))
  );
  console.log(`Created ${snapData.length} profitability snapshots.`);

  // =========================================================================
  // 9. Notifications
  // =========================================================================
  const notifDefs = [
    // Edgar
    { user: pId.edgar, title: "Pagamento de juros recebido", msg: "Juros mensais da debênture NTZ-2024-001 (Alcance Curitiba) creditados: R$ 1.500,00", type: "PAYMENT" as const, read: false, daysAgo: 1 },
    { user: pId.edgar, title: "Relatório mensal disponível", msg: "Seu relatório de rentabilidade de fevereiro/2026 já está disponível para download.", type: "DOCUMENT" as const, read: false, daysAgo: 5 },
    { user: pId.edgar, title: "Nova oportunidade", msg: "A operação NTZ-2025-002 (Relevans Church) está em fase de captação. Debêntures a partir de R$ 1.000.", type: "SYSTEM" as const, read: false, daysAgo: 3 },
    // Carlos
    { user: pId.carlos, title: "Pagamento de juros recebido", msg: "Juros mensais da debênture NTZ-2024-003 (Zion Church) creditados: R$ 3.000,00", type: "PAYMENT" as const, read: true, daysAgo: 2 },
    { user: pId.carlos, title: "Novo contrato disponível", msg: "Termo de adesão da debênture NTZ-2025-001 (Dunamis) aguardando sua assinatura.", type: "CONTRACT" as const, read: false, daysAgo: 1 },
    { user: pId.carlos, title: "Operação liquidada", msg: "A debênture NTZ-2023-001 (Believe Church) foi liquidada. Principal devolvido.", type: "ALERT" as const, read: true, daysAgo: 15 },
    // Mariana
    { user: pId.mariana, title: "Pagamento de juros recebido", msg: "Juros mensais da debênture NTZ-2024-001 (Alcance Curitiba) creditados: R$ 1.200,00", type: "PAYMENT" as const, read: false, daysAgo: 7 },
    { user: pId.mariana, title: "KYC aprovado", msg: "Sua documentação KYC foi aprovada com sucesso.", type: "SYSTEM" as const, read: true, daysAgo: 30 },
    // Roberto
    { user: pId.roberto, title: "Pagamento de juros recebido", msg: "Juros mensais da debênture NTZ-2024-003 (Zion Church) creditados: R$ 5.000,00", type: "PAYMENT" as const, read: false, daysAgo: 1 },
    { user: pId.roberto, title: "Relatório mensal disponível", msg: "Seu relatório de rentabilidade de fevereiro/2026 está disponível.", type: "DOCUMENT" as const, read: false, daysAgo: 5 },
    // Patrícia
    { user: pId.patricia, title: "Pagamento de juros recebido", msg: "Juros da debênture NTZ-2024-001 (Alcance Curitiba) creditados: R$ 750,00", type: "PAYMENT" as const, read: true, daysAgo: 2 },
    { user: pId.patricia, title: "Operação liquidada", msg: "A debênture NTZ-2023-001 (Believe Church) foi liquidada integralmente.", type: "ALERT" as const, read: true, daysAgo: 15 },
  ];

  await prisma.$transaction(
    notifDefs.map((n) =>
      prisma.notification.create({
        data: {
          id: uuid(),
          userId: n.user,
          title: n.title,
          message: n.msg,
          type: n.type,
          isRead: n.read,
          createdAt: daysFromNow(-n.daysAgo),
        },
      })
    )
  );
  console.log(`Created ${notifDefs.length} notifications.`);

  // =========================================================================
  // Done
  // =========================================================================
  console.log("\nSeed completed successfully!");
  console.log("Netzer Securitizadora S.A. — Debêntures lastreadas por CCBs");
  console.log("Portfólio: 6 operações | 6 tomadores | 5 investidores | Rating AAA | 0% inadimplência");
  console.log("\nInvestidores:");
  console.log("  Edgar   — R$ 210k investido, R$ 294k saldo (4 debêntures)");
  console.log("  Carlos  — R$ 520k investido, R$ 698k saldo (5 debêntures)");
  console.log("  Mariana — R$ 180k investido, R$ 240k saldo (3 debêntures)");
  console.log("  Roberto — R$ 750k investido, R$ 1.02M saldo (4 debêntures)");
  console.log("  Patrícia— R$ 130k investido, R$ 171k saldo (3 debêntures)");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
