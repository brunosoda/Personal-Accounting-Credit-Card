const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

const filePath = 'c:\\Users\\BrunoSoda\\Documents\\[AGY] PERSONAL ACCOUNTING\\Faturas\\credit-card-mp-statement 2026-03.pdf';

async function dump() {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    fs.writeFileSync('mp_dump.txt', data.text);
    console.log('Dumped to mp_dump.txt');
    console.log('Total pages:', data.numpages);
}

dump().catch(console.error);
