import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const generateBusinessSuggestions = async (stats: any) => {
	const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

	const prompt = `
    Actúa como un consultor de negocios experto en cafeterías de especialidad. 
    Analiza los siguientes datos de ventas de la cafetería "Inkari":
    
    - Ventas actuales: S/ ${stats.generalStatus.sales.value} (Crecimiento: ${stats.generalStatus.sales.growth}%)
    - Productos más vendidos: ${JSON.stringify(stats.topProducts)}
    - Análisis por categorías: ${JSON.stringify(stats.categoryAnalysis)}
    - Personalizaciones (extras) populares: ${JSON.stringify(stats.topCustomizations)}

    Basado en esto, responde de forma profesional y estratégica:
    1. Una interpretación breve del estado actual.
    2. Tres estrategias para aumentar ingresos o mover inventario lento.
    3. Una recomendación de un "Combo" estrella.
    4. Una idea de "Campaña de Cupón" (incluye un código creativo, el tipo de descuento y a quién va dirigido).
    
    IMPORTANTE: Responde ÚNICAMENTE en formato JSON puro (sin markdown, sin bloques de código \`\`\`json) con esta estructura:
    {
      "resumen": "texto breve",
      "estrategias": ["punto 1", "punto 2", "punto 3"],
      "comboSugerido": { "nombre": "texto", "razon": "texto" },
      "cuponMarketing": { 
        "codigo": "TEXTO_EN_MAYUSCULA", 
        "descripcion": "texto de la promo",
        "objetivo": "por qué usar este cupón ahora"
      }
    }
  `;

	try {
		const result = await model.generateContent(prompt);
		const response = await result.response;
		return response.text();
	} catch (error) {
		console.error('Error al llamar a Gemini:', error);
		throw new Error('Error en el servicio de IA');
	}
};
