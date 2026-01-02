
const SUPABASE_URL = "https://lugpcchjvrjbwacscfte.supabase.co";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1Z3BjY2hqdnJqYndhY3NjZnRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NDQ2MjcsImV4cCI6MjA4MjUyMDYyN30.H_5dXU7HAuv-8PKpYwC28TjWJh6cO72iyYRPI1Ds0qs";

async function testVulnerability(tableName) {
    console.log(`\n🔍 Testando vulnerabilidade na tabela: [${tableName}]...`);

    // Simula um ataque direto via REST API usando apenas a chave anônima (sem login)
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${tableName}?select=*`, {
            method: 'GET',
            headers: {
                'apikey': ANON_KEY,
                'Authorization': `Bearer ${ANON_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (response.ok) {
            if (data.length === 0) {
                console.log(`✅ SUCESSO: A tabela '${tableName}' retornou 0 registros. O RLS está bloqueando o acesso anônimo.`);
            } else {
                console.log(`❌ VULNERABILIDADE DETECTADA: Foi possível ler ${data.length} registros da tabela '${tableName}' sem autenticação!`);
                console.table(data.slice(0, 2)); // Mostra os primeiros 2 registros vazados
            }
        } else {
            console.log(`ℹ️ INFO: O servidor retornou status ${response.status}. Detalhes:`, data);
        }
    } catch (error) {
        console.error(`❌ Erro técnico ao testar ${tableName}:`, error.message);
    }
}

async function runSecurityAudit() {
    console.log("====================================================");
    console.log("🛡️  AUDITORIA DE SEGURANÇA: TESTE DE STRESS RLS");
    console.log("Simulando ataque demonstrado no vídeo (IDOR/Falta de RLS)");
    console.log("====================================================");

    const tablesToTest = ['petitions', 'deadlines', 'hearings', 'usage_logs', 'profiles'];

    for (const table of tablesToTest) {
        await testVulnerability(table);
    }

    console.log("\n====================================================");
    console.log("🏁 Resumo: Se todos os testes retornarem '0 registros',");
    console.log("seu sistema está PROTEGIDO contra vazamento de dados.");
    console.log("====================================================");
}

runSecurityAudit();
