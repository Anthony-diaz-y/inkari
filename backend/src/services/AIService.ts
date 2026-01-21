import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const generateBusinessSuggestions = async (stats: any) => {
	const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

	const prompt = `
    Actúa como un consultor de negocios experto en cafeterías de especialidad de Lima, Perú.
    Analiza la rentabilidad real de la cafetería "Inkari":
    
    - Ingresos Brutos: S/ ${stats.generalStatus.sales.value}
    - Ingreso Neto Real: S/ ${stats.generalStatus.netRevenue.value}
    - Dinero "perdido" en descuentos: S/ ${stats.generalStatus.discounts.value}
    - Ticket Promedio: S/ ${stats.generalStatus.avgTicket.value}
    - Productos Estrella: ${JSON.stringify(stats.topProducts)}
    - Categorías: ${JSON.stringify(stats.categoryAnalysis)}

    Tu misión es maximizar el Ingreso Neto. Si los descuentos son altos (>15% del bruto), sugiere estrategias para reducirlos sin perder clientes.
    
    Estructura JSON requerida:
    {
      "resumen": "análisis de 2 frases sobre bruto vs neto",
      "estrategias": ["estrategia para subir ticket promedio", "estrategia de rentabilidad", "estrategia de fidelización"],
      "comboSugerido": { "nombre": "Nombre del Combo", "items": "qué incluye", "razon": "por qué aumentará el neto" },
      "cuponMarketing": { 
        "codigo": "CÓDIGO", 
        "descripcion": "ej: 10% dcto en Latte los lunes",
        "objetivo": "objetivo comercial"
      }
    }
`;

	try {
		const result = await model.generateContent(prompt);
		const response = await result.response;
		let text = response.text();
		const firstBracket = text.indexOf('{');
		const lastBracket = text.lastIndexOf('}');

		if (firstBracket !== -1 && lastBracket !== -1) {
			text = text.substring(firstBracket, lastBracket + 1);
		}

		return text;
	} catch (error) {
		console.error('Error al llamar a Gemini:', error);
		throw new Error('Error en el servicio de IA');
	}
};
