import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        console.log("📥 [Edge Function] Recebendo requisição de análise...");
        const { files } = await req.json();

        if (!files || !Array.isArray(files) || files.length === 0) {
            throw new Error('Nenhum arquivo enviado para análise.');
        }

        const apiKey = Deno.env.get('GEMINI_API_KEY') || Deno.env.get('API_KEY');
        if (!apiKey) {
            throw new Error('Chave de API não configurada no servidor.');
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        // ATUALIZADO: Usando modelo confirmado na lista (Gemini 2.0 Flash)
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const parts = files.map((file: any) => ({
            inlineData: {
                data: file.data,
                mimeType: file.mime
            }
        }));

        const promptText = `
        VOCÊ É UM ASSISTENTE JURÍDICO SÊNIOR ESPECIALIZADO EM ANÁLISE DE DOCUMENTOS.
        
        SUA MISSÃO: Analisar os documentos fornecidos e extrair informações estruturadas para preencher uma petição inicial.
        
        RETORNE APENAS UM JSON VÁLIDO COM A SEGUINTE ESTRUTURA (SEM MARKDOWN):
        {
          "factsSummary": "Resumo cronológico e detalhado dos fatos narrados nos documentos.",
          "suggestedRequests": "Lista de pedidos jurídicos sugeridos com base nos fatos.",
          "actionType": "Sugestão de nome da ação (ex: Ação de Indenização por Danos Morais)",
          "area": "Área do direito (Cível, Trabalhista, Família, etc)",
          "court": "Sugestão de juízo competente (ex: Vara Cível da Comarca de...)",
          "activeParties": [ { "name": "Nome", "cpf": "", "address": "", "isClient": true } ],
          "passiveParties": [ { "name": "Nome", "cpf": "", "address": "", "isClient": false } ]
        }

        IMPORTANTE: 
        1. Identifique quem é provavelmente o cliente (quem sofreu o dano ou está pedindo o direito) e coloque em "activeParties".
        2. Identifique a parte contrária e coloque em "passiveParties".
        3. Tente extrair CPF, CNPJ e Endereços se visíveis.
        4. O "factsSummary" deve ser bem escrito, pronto para ser usado em uma petição.
        `;

        parts.push({ text: promptText });

        console.log(`🚀 Enviando ${files.length} arquivos para Gemini 2.0 Flash...`);
        const result = await model.generateContent({
            contents: [{ role: "user", parts: parts }]
        });

        const responseText = result.response.text();

        // Limpeza básica do JSON
        let cleaned = responseText.replace(/```(?:json)?([\s\S]*?)```/gi, '$1').trim();

        return new Response(cleaned, {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error: any) {
        console.error("❌ Erro Function (Catch):", error);
        return new Response(JSON.stringify({
            success: false,
            error: error.message || "Erro desconhecido",
            stack: error.stack,
            type: "ANALYSIS_ERROR"
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });
    }
});
