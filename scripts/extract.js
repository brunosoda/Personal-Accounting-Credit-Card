const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

const faturasDir = path.join(__dirname, '../Faturas');
const outputDir = path.join(__dirname, '../src/data');
const mappingFile = path.join(__dirname, '../mapping_rules.json');

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

let mapping = {};
if (fs.existsSync(mappingFile)) {
    mapping = JSON.parse(fs.readFileSync(mappingFile, 'utf8'));
}

async function processPDF(filePath, source) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    const text = data.text;

    // Simple line parsing
    const lines = text.split('\n');
    const transactions = [];

    const BLACKLIST = ['SALDO', 'TOTAL', 'PAGAMENTO', 'VENCIMENTO', 'LIMITE', 'FATURA'];

    lines.forEach(line => {
        const upperLine = line.toUpperCase();
        if (BLACKLIST.some(t => upperLine.includes(t))) return;

        // Date regex
        const dateMatch = line.match(/(\d{2}\/\d{2}\/\d{4})|(\d{2} [A-Z]{3})/);
        if (dateMatch) {
            // Amount regex at end of line
            const amountMatch = line.match(/(-?R\$ )?(\d+[\.\,]\d{2})$/);
            if (amountMatch) {
                const desc = line.replace(dateMatch[0], '').replace(amountMatch[0], '').trim();
                if (desc.length < 2) return;

                let amount = parseFloat(amountMatch[2].replace(',', '.'));

                // Categorize
                let category = 'others';
                for (const [key, cat] of Object.entries(mapping)) {
                    if (desc.toLowerCase().includes(key.toLowerCase())) {
                        category = cat;
                        break;
                    }
                }

                transactions.push({
                    Data: dateMatch[0],
                    Descrição: desc,
                    Valor: amount,
                    Categoria: category,
                    Banco: source
                });
            }
        }
    });
    return transactions;
}

async function run() {
    const files = fs.readdirSync(faturasDir).filter(f => f.endsWith('.pdf'));
    let allTransactions = [];

    for (const file of files) {
        const source = file.toLowerCase().includes('inter') ? 'Inter' : 'Mercado Pago';
        const ts = await processPDF(path.join(faturasDir, file), source);
        allTransactions = allTransactions.concat(ts);
    }

    fs.writeFileSync(path.join(outputDir, 'transactions.json'), JSON.stringify(allTransactions, null, 2));
    console.log(`Extracted ${allTransactions.length} transactions.`);
}

run().catch(console.error);
