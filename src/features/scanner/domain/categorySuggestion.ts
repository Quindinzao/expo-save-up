import { containsWord, normalizeForSearch } from "./text";

interface CategoryTopic {
    aliases: string[];
    keywords: string[];
}

export interface SuggestableCategory {
    id: string;
    name: string;
}

const TOPICS: CategoryTopic[] = [
    {
        aliases: ["mercado", "supermercado", "compras", "feira", "hortifruti"],
        keywords: ["supermercado", "supermercados", "mercado", "mercearia", "atacadao", "atacado", "atacarejo", "assai", "carrefour", "hortifruti", "sacolao", "hipermercado", "minimercado"],
    },
    {
        aliases: ["alimentacao", "comida", "restaurante", "lanche", "refeicao", "delivery"],
        keywords: ["restaurante", "lanchonete", "pizzaria", "padaria", "panificadora", "cafeteria", "hamburgueria", "burger", "sorveteria", "acai", "ifood", "churrascaria", "pastelaria", "confeitaria", "refeicao", "self service"],
    },
    {
        aliases: ["transporte", "combustivel", "carro", "veiculo", "gasolina", "automovel"],
        keywords: ["posto", "combustivel", "combustiveis", "gasolina", "etanol", "diesel", "estacionamento", "pedagio", "autopecas", "oficina", "uber"],
    },
    {
        aliases: ["saude", "farmacia", "medicamentos", "remedios", "remedio"],
        keywords: ["farmacia", "drogaria", "drogarias", "drogasil", "raia", "pacheco", "pague menos", "hospital", "clinica", "laboratorio", "odontologia", "medicamento"],
    },
    {
        aliases: ["casa", "moradia", "lar", "construcao", "reforma"],
        keywords: ["construcao", "home center", "leroy", "telhanorte", "ferragens", "materiais eletricos", "utilidades domesticas"],
    },
    {
        aliases: ["vestuario", "roupas", "roupa", "moda", "calcados"],
        keywords: ["roupas", "moda", "calcados", "renner", "riachuelo", "c&a", "confeccoes", "boutique"],
    },
    {
        aliases: ["lazer", "entretenimento", "diversao"],
        keywords: ["cinema", "cinemark", "teatro", "ingresso", "ingressos", "boliche", "parque"],
    },
    {
        aliases: ["educacao", "escola", "estudos", "livros", "faculdade"],
        keywords: ["livraria", "papelaria", "escola", "colegio", "curso", "faculdade"],
    },
    {
        aliases: ["pet", "pets", "animais", "cachorro", "gato"],
        keywords: ["pet", "petshop", "veterinaria", "veterinario", "racao", "agropecuaria"],
    },
    {
        aliases: ["beleza", "cuidados pessoais", "estetica", "higiene"],
        keywords: ["salao", "barbearia", "cosmeticos", "perfumaria", "boticario", "estetica"],
    },
    {
        aliases: ["tecnologia", "eletronicos", "informatica"],
        keywords: ["eletronicos", "informatica", "celulares", "kabum"],
    },
];

const MERCHANT_WEIGHT = 3;
const MIN_NAME_LENGTH = 3;

function keywordsFor(categoryName: string): string[] {
    const name = normalizeForSearch(categoryName).trim();
    if (name.length < MIN_NAME_LENGTH) return [];

    const related = TOPICS
        .filter((topic) => topic.aliases.some((alias) => alias === name || containsWord(` ${name} `, alias)))
        .flatMap((topic) => topic.keywords);

    return [...new Set([name, ...related])];
}

function countMatches(haystack: string, keywords: string[]): number {
    return keywords.filter((keyword) => containsWord(haystack, keyword)).length;
}

export function suggestCategory(
    merchantName: string | null,
    fullText: string,
    categories: SuggestableCategory[]
): string | null {
    const merchant = normalizeForSearch(merchantName ?? "");
    const document = normalizeForSearch(fullText);

    let bestId: string | null = null;
    let bestScore = 0;

    for (const category of categories) {
        const keywords = keywordsFor(category.name);
        const score = countMatches(merchant, keywords) * MERCHANT_WEIGHT + countMatches(document, keywords);
        if (score > bestScore) {
            bestScore = score;
            bestId = category.id;
        }
    }

    return bestId;
}
