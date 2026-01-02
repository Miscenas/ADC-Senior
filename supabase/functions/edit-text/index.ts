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
        const { currentText, instruction } = await req.json();

        if (!currentText || !instruction) {
            throw new Error('Texto original e instrução são obrigatórios.');
        }

        const apiKey = Deno.env.get('GEMINI_API_KEY') || Deno.env.get('API_KEY');
        if (!apiKey) {
            throw new Error('Chave de API não configurada no servidor.');
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        // Usando Gemini 2.0 Flash que sabemos que funciona
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
        VOCÊ É UM CO-PILOTO JURÍDICO (EDITOR DE TEXTO).
        
        SUA MISSÃO: Reescrever o texto abaixo seguindo estritamente a instrução do usuário.
        
        INSTRUÇÃO DO USUÁRIO: "${instruction}"
        
        TEXTO ORIGINAL:
        """
        ${currentText}
        """
        
        REGRAS:
        1. Mantenha o formato HTML original (se houver tags <b>, <i>, <br>, etc, preserve-as onde fizer sentido).
        2. Seja direto: Retorne APENAS o novo texto reescrito. Não explique o que fez.
        3. Mantenha o tom jurídico adequado.
        
        TEXTO REESCRITO:
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Remove markdown formatting if present
        let cleaned = responseText.replace(/```(?:html|text|markdown)?([\s\S]*?)```/gi, '$1').trim();

        return new Response(JSON.stringify({ editedText: cleaned }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error: any) {
        console.error("❌ Erro Edit Function:", error);
        return new Response(JSON.stringify({
            error: error.message || "Erro desconhecido",
            stack: error.stack
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });
    }
});
