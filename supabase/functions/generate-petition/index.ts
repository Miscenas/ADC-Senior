import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";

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
        const { data } = await req.json();

        if (!data) {
            throw new Error('Dados da petição não fornecidos');
        }

        // A chave deve estar nas Secrets do Supabase
        const apiKey = Deno.env.get('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('Chave de API Gemini não configurada no servidor (Edge Function Secret).');
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        // Atualizado para Gemini 2.0 Flash (Disponível na chave do usuário)
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        // --- RECONSTRUÇÃO DO PROMPT (Mesma lógica do Frontend) ---

        // Identifica Clientes
        const activeClients = data.activeParties.filter((p: any) => p.isClient).map((p: any) => p.name);
        const passiveClients = data.passiveParties.filter((p: any) => p.isClient).map((p: any) => p.name);
        const allClients = [...activeClients, ...passiveClients];
        const clientNames = allClients.length > 0 ? allClients.join(', ') : "Seu Cliente";

        // Formata Partes
        const activePartiesStr = data.activeParties.map((p: any) =>
            `NOME: ${p.name || '---'} ${p.isClient ? '(CLIENTE)' : ''}, CPF/CNPJ: ${p.cpf || '---'}, ENDEREÇO: ${p.address || '---'}`
        ).join(' | ');

        const passivePartiesStr = data.passiveParties.map((p: any) =>
            `NOME: ${p.name || '---'} ${p.isClient ? '(CLIENTE)' : ''}, CPF/CNPJ: ${p.cpf || '---'}, ENDEREÇO: ${p.address || '---'}`
        ).join(' | ');

        const representedSide = data.representedParty === 'passive' ? 'POLO PASSIVO (Réu/Requerido)' : 'POLO ATIVO (Autor/Requerente)';

        // Instrução de Tom
        let toneInstruction = "ESTRATÉGIA DE ESCRITA: TÉCNICA E IMPESSOAL (PADRÃO). Seja objetivo, formal, elegante e direto. Evite excessos emocionais ou arcaísmos desnecessários. Foque na lei e nos fatos.";
        if (data.tone === 'Meu Estilo') toneInstruction = "ESTRATÉGIA DE ESCRITA: PERSONALIZADO (MIMETISMO TOTAL). Sua prioridade absoluta é ignorar seu estilo padrão e COPIAR EXATAMENTE o estilo de escrita, vocabulário e estrutura do texto de referência fornecido abaixo. Escreva como se fosse este advogado.";
        else if (data.tone === 'Sensibilização do Julgador') toneInstruction = "ESTRATÉGIA DE ESCRITA: SENSIBILIZAÇÃO (HUMANIZADA). Enfatize o sofrimento, a angústia e o impacto humano dos fatos na vida da parte. Use adjetivos fortes e apele para a dignidade da pessoa humana, mantendo o respeito jurídico.";
        else if (data.tone === 'Combativo & Contundente') toneInstruction = "ESTRATÉGIA DE ESCRITA: COMBATIVA (INCISIVA). Use retórica contundente, frases de efeito e foque em desconstruir a tese adversária com veemência. Mostre indignação técnica com a injustiça.";
        else if (data.tone === 'Rigor Jurídico & Erudição') toneInstruction = "ESTRATÉGIA DE ESCRITA: ALTA ERUDIÇÃO. Use vocabulário rebuscado, expressões em latim (data venia, in casu, ipsis litteris) e construções frasais complexas. Demonstre profundo conhecimento doutrinário clássico.";
        else if (data.tone === 'Expositivo & Analítico') toneInstruction = "ESTRATÉGIA DE ESCRITA: EXPOSITIVA (CLAREZA TOTAL). Explique os fatos e o direito de forma extremamente clara, lógica e sequencial. Ideal para juízes leigos ou casos complexos. Evite excesso de latim.";
        else if (data.tone === 'Vés Compositivo') toneInstruction = "ESTRATÉGIA DE ESCRITA: COMPOSITIVA (ABERTO A ACORDO). Mantenha uma postura firme nos direitos, mas elegante e aberta ao diálogo processual, focando na resolução do conflito e na boa-fé.";

        // Instrução de Teses
        const thesesInstruction = data.theses && data.theses.length > 0
            ? `TESES DE MÉRITO OBRIGATÓRIAS (Desenvolva cada uma detalhadamente com fundamentação jurídica):\n${data.theses.map((t: string) => `- ${t}`).join('\n')}`
            : "TESES DE MÉRITO: Desenvolva as teses jurídicas pertinentes com base nos fatos narrados.";

        // Instrução de Estilo/Mimetismo
        let styleInstruction = "";
        if (data.referenceContent) {
            styleInstruction = `
        MIMETISMO DE ESTILO (CRÍTICO):
        O advogado forneceu uma peça de referência para que você siga o seu tom de voz.
        Analise o texto abaixo e mimetize: 
        1. Vocabulário técnico utilizado.
        2. Nível de formalidade e cortesia.
        3. Forma de estruturar os argumentos e tópicos.
        
        TEXTO DE REFERÊNCIA DO ADVOGADO:
        """
        ${data.referenceContent.substring(0, 4000)} 
        """
      `;
        }

        // Prompt do Sistema
        const systemInstruction = `
      ATUE COMO UM ADVOGADO SÊNIOR. SUA MISSÃO: REDIGIR UM(A) ${data.actionType?.toUpperCase() || 'PEÇA JURÍDICA'}.
      
      INSTRUÇÃO DE REPRESENTAÇÃO (MUITO IMPORTANTE):
      Você está advogando para o ${representedSide}.
      CLIENTE ESPECÍFICO: ${clientNames}.
      
      Ao redigir a qualificação:
      - Para o(s) CLIENTE(S) (${clientNames}), use a expressão "vem, respeitosamente, à presença de Vossa Excelência, por seu advogado infra-assinado...".
      - Para a parte contrária, apenas qualifique normalmente como réu/autor adverso.
      
      Defenda os interesses de ${clientNames} com veemência e técnica.
      
      ${toneInstruction}
      
      ${styleInstruction}
      
      REGRAS OBRIGATÓRIAS:
      1. CABEÇALHO: Endereçamento ao ${data.court || 'Douto Juízo'}.
      2. QUALIFICAÇÃO: Use os dados reais das partes fornecidas. Indique claramente quem é representado pelo advogado.
      3. ESTRUTURA: Fatos, Direito (Desenvolva as teses listadas), Pedidos/Conclusão.
      4. FORMATAÇÃO: Use HTML (tags <b>, <p>, <center>, <br>).
      5. IDIOMA: Português jurídico formal.
    `;

        // Prompt do Usuário (Corpo)
        const promptBody = `
      DADOS DO CASO:
      - CATEGORIA: ${data.documentCategory}
      - POLO ATIVO: ${activePartiesStr}
      - POLO PASSIVO: ${passivePartiesStr}
      - FATOS: ${data.facts}
      - PEDIDOS: ${data.requests}
      
      ${thesesInstruction}
      
      REDIGIR DOCUMENTO:
    `;

        const result = await model.generateContent(`${systemInstruction}\n\n${promptBody}`);
        const responseText = result.response.text();

        // Limpeza da Resposta (Remover Markdown ``` se houver)
        let cleaned = responseText.replace(/```(?:html|text|markdown)?([\s\S]*?)```/gi, '$1').trim();

        // Fallback: Tenta encontrar o início jurídico se houver "lixo" antes
        const legalAnchors = [/AO JUÍZO/i, /EXCELENTÍSSIMO/i, /ILUSTRÍSSIMO/i, /RAZÕES DE/i, /À EXCELÊNCIA/i, /INICIAL/i, /DOUTO JUÍZO/i];
        let startPoint = -1;
        for (const anchor of legalAnchors) {
            const match = cleaned.match(anchor);
            if (match && match.index !== undefined) {
                if (startPoint === -1 || match.index < startPoint) startPoint = match.index;
            }
        }
        if (startPoint !== -1 && startPoint < 1500) cleaned = cleaned.substring(startPoint);


        return new Response(JSON.stringify({ generatedContent: cleaned }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error: any) {
        console.error("❌ Erro Function (Catch):", error);
        return new Response(JSON.stringify({
            error: error.message || "Erro desconhecido",
            stack: error.stack,
            type: "GENERATE_PETITION_ERROR"
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200, // Retorna 200 para dar bypass no erro 500 do client Supabase
        });
    }
});
