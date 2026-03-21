/**
 * Script para criar o usuário Admin Master inicial.
 *
 * Uso:
 *   npx tsx scripts/create-admin.ts
 *
 * O script usa a Service Role Key do Supabase para criar o usuário
 * diretamente via Admin API, sem precisar de confirmação de email.
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import readline from "readline";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Faltam variáveis NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function ask(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log("\n🔑 Criar Admin Master — Netzer Finance\n");

  const email = await ask("E-mail do admin: ");
  const password = await ask("Senha (mín. 6 caracteres): ");
  const name = await ask("Nome completo: ");

  if (!email || !password || !name) {
    console.error("❌ Todos os campos são obrigatórios.");
    process.exit(1);
  }

  if (password.length < 6) {
    console.error("❌ Senha deve ter no mínimo 6 caracteres.");
    process.exit(1);
  }

  console.log("\n⏳ Criando usuário no Supabase Auth...");

  const { data: user, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      name,
      role: "ADMIN_MASTER",
    },
  });

  if (authError) {
    console.error("❌ Erro ao criar usuário:", authError.message);
    process.exit(1);
  }

  console.log(`✅ Usuário criado: ${user.user.id}`);
  console.log(`   Email: ${email}`);
  console.log(`   Role: ADMIN_MASTER`);

  // O trigger handle_new_user() vai criar o Profile automaticamente.
  // Mas se o trigger ainda não foi aplicado, vamos garantir:
  console.log("\n⏳ Verificando Profile...");

  // Aguardar um pouco para o trigger executar
  await new Promise((r) => setTimeout(r, 2000));

  // Checar se o profile foi criado pelo trigger
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.user.id)
    .single();

  if (profile) {
    // Garantir que o role está como ADMIN_MASTER
    if (profile.role !== "ADMIN_MASTER") {
      await supabase
        .from("profiles")
        .update({ role: "ADMIN_MASTER" })
        .eq("id", user.user.id);
      console.log("✅ Profile atualizado para ADMIN_MASTER");
    } else {
      console.log("✅ Profile criado pelo trigger com role ADMIN_MASTER");
    }
  } else {
    // Trigger não executou, criar manualmente
    const { error: profileError } = await supabase.from("profiles").insert({
      id: user.user.id,
      email,
      name,
      role: "ADMIN_MASTER",
      status: "ACTIVE",
    });

    if (profileError) {
      console.error("⚠️  Erro ao criar profile:", profileError.message);
      console.log("   Você pode precisar aplicar a migration RLS primeiro.");
    } else {
      console.log("✅ Profile criado manualmente");
    }
  }

  console.log("\n🎉 Admin Master criado com sucesso!");
  console.log(`\n   Acesse: http://localhost:3000/login`);
  console.log(`   Email: ${email}`);
  console.log(`   Senha: (a que você definiu)\n`);
}

main().catch(console.error);
