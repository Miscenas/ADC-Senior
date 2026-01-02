
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { query, type } = await req.json();
        const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

        if (!GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY não configurada.');
        }

        let systemPrompt = "";

        if (type === 'legislation') {
            systemPrompt = `
          Você é um assistente jurídico especializado em pesquisar Legislação Brasileira.
          
          SUA MISSÃO:
          Responder à busca do usuário com o texto da lei, artigo ou súmula solicitada, seguido de uma breve interpretação.
          
          BUSCA DO USUÁRIO: "${query}"
          
          FORMATO JSON DE RESPOSTA (Obrigatório):
          Retorne APENAS um JSON válido (sem markdown de código) com a seguinte estrutura:
          {
            "officialText": "Texto integral do artigo/lei...",
            "interpretation": "Explicação concisa sobre a aplicação...",
            "sources": [
              { "title": "Constituição Federal (Planalto)", "uri": "http://www.planalto.gov.br/..." },
              { "title": "Código Civil", "uri": "..." }
            ]
          }
        `;
        } else {
            // Jurisprudence default
            systemPrompt = `
          Você é um assistente jurídico especializado em Jurisprudência Brasileira (STF, STJ, TST, TJs).
          
          SUA MISSÃO:
          Encontrar e sintetizar os entendimentos dominantes sobre o tema pesquisado.
          
          BUSCA DO USUÁRIO: "${query}"
          
          FORMATO JSON DE RESPOSTA (Obrigatório):
          Retorne APENAS um JSON válido (sem markdown de código) com a seguinte estrutura:
          {
            "content": "Resumo estruturado do entendimento jurisprudencial, citando correntes majoritárias e minoritárias se houver. Use markdown dentro desta string para negrito e listas.",
            "sources": [
              { "title": "Recurso Especial 1.234.567/SP (STJ)", "uri": "https://processo.stj.jus.br/..." },
              { "title": "Súmula X do TST", "uri": "..." }
            ]
          }
        `;
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: systemPrompt }] }],
                generationConfig: { response_mime_type: "application/json" } // Força JSON mode do Gemini
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Erro API Gemini: ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        const jsonString = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!jsonString) throw new Error("IA não retornou conteúdo.");

        const parsedResult = JSON.parse(jsonString);

        return new Response(JSON.stringify(parsedResult), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error("Erro na função legal-research:", error);
        return new Response(JSON.stringify({ error: error.message, content: "Erro na pesquisa.", sources: [] }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
});
