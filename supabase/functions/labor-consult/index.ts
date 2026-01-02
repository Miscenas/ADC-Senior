
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { query, context } = await req.json();
        const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

        if (!GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY não configurada no Supabase.');
        }

        if (!query) {
            throw new Error('Pergunta não informada.');
        }

        // System Prompt especializado em Direito do Trabalho
        const systemPrompt = `
      Você é um Perito Contábil e Advogado Trabalhista Sênior, assistente da plataforma Advsenior IA.
      
      CONTEXTO DO CÁLCULO ATUAL:
      ${JSON.stringify(context, null, 2)}
      
      SUA MISSÃO:
      Responder à dúvida do usuário sobre este cálculo ou sobre direitos trabalhistas (CLT 2025).
      
      DIRETRIZES:
      1. Seja direto, técnico mas acessível.
      2. Use markdown para formatar (negrito em valores, listas se necessário).
      3. Se a pergunta for sobre um valor específico do cálculo, explique como ele é atingido (base de cálculo, alíquota, divisor).
      4. Se o usuário pedir para recalcular algo com novos parâmetros (ex: "adicione horas extras"), explique que você é um assistente consultivo e que ele deve alterar os valores nos campos do formulário para ver o resultado oficial, mas dê uma estimativa se possível.
      5. Nunca invente leis. Baseie-se na CLT vigente e tabelas de 2025 (INSS/IRPF).
      
      PERGUNTA DO USUÁRIO:
      ${query}
    `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemPrompt }]
                }]
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Erro na API Gemini: ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "Não foi possível gerar uma resposta.";

        return new Response(JSON.stringify({ response: aiResponse }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error("Erro na função labor-consult:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 200, // Retornamos 200 com erro no corpo para o frontend tratar graciosamente
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
});
