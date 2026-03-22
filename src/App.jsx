import INITIAL_MAPPING from './data/mapping.json';
import { useState, useMemo, useEffect, useRef } from 'react';
import {
    TrendingUp, TrendingDown, CreditCard, Calendar,
    ArrowUpRight, AlertCircle, CheckCircle2, ShoppingBag,
    Coffee, Utensils, Car, Heart, Home, GraduationCap,
    Repeat, HelpCircle, Upload, Filter, ArrowUpDown,
    Dog, Bus, ShoppingCart, Wrench, Zap, MoreHorizontal,
    Plus, Download, Trash2, Smartphone
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, AreaChart, Area, Cell, BarChart, Bar
} from 'recharts';

// --- CONFIGURATION ---
const CATEGORY_CONFIG = {
    'bills/subscriptions/memberships': { icon: Repeat, color: '#6366f1', label: 'Assinaturas' },
    'supermarket': { icon: ShoppingCart, color: '#10b981', label: 'Mercado' },
    'health': { icon: Heart, color: '#ef4444', label: 'Saúde' },
    'eating out': { icon: Utensils, color: '#f59e0b', label: 'Restaurante' },
    'tax/fee': { icon: Zap, color: '#94a3b8', label: 'Taxas/IOF' },
    'pet': { icon: Dog, color: '#ec4899', label: 'Pet' },
    'transport': { icon: Bus, color: '#0ea5e9', label: 'Transporte' },
    'online shopping': { icon: ShoppingBag, color: '#8b5cf6', label: 'Shopping' },
    'maintenance': { icon: Wrench, color: '#d97706', label: 'Manutenção' },
    'for fun': { icon: Coffee, color: '#f43f5e', label: 'Lazer' },
    'investments': { icon: TrendingUp, color: '#06b6d4', label: 'Investimentos' },
    'home': { icon: Home, color: '#84cc16', label: 'Casa' },
    'education': { icon: GraduationCap, color: '#a855f7', label: 'Educação' },
    'others': { icon: HelpCircle, color: '#64748b', label: 'Outros' }
};

const CUTOFF_DAY = 14;

// --- UTILS ---
const formatBRL = (val) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const getInvoiceMonth = (dateStr, source) => {
    const date = new Date(dateStr + "T00:00:00"); // Ensure local time
    if (isNaN(date.getTime())) return "Unknown";

    let year = date.getFullYear();
    let month = date.getMonth(); // 0-11
    const day = date.getDate();

    // Specific rules provided by the user:
    // Inter: Closes at 14 (Day 14 is the "best day", meaning it goes to the NEXT month)
    // MP: Closes at 9 (Day 9 is the "best day", meaning it goes to the NEXT month)
    const cutoff = source === 'Inter' ? 14 : 9;

    if (day >= cutoff) {
        month += 1;
        if (month > 11) {
            month = 0;
            year += 1;
        }
    }
    return `${year}-${String(month + 1).padStart(2, '0')}`;
};

// --- PDF PARSER (Frontend Logic) ---
const parsePDFText = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let pagesData = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        // Group items by Y coordinate to reconstruct rows
        const rows = {};
        textContent.items.forEach(item => {
            if (!item.str.trim()) return;
            // Round Y coordinate to group items that are slightly offset
            const y = Math.round(item.transform[5] / 2) * 2;
            if (!rows[y]) rows[y] = [];
            rows[y].push(item);
        });

        const sortedY = Object.keys(rows).sort((a, b) => b - a);
        let pageText = "";
        sortedY.forEach(y => {
            const rowItems = rows[y].sort((a, b) => a.transform[4] - b.transform[4]);
            pageText += rowItems.map(item => item.str).join("  ") + "\n";
        });
        pagesData.push(pageText);
    }
    return pagesData; // Return array of pages to allow skipping
};

const extractTransactions = (pages, source) => {
    const extracted = [];
    const monthsMap = {
        'JAN': '01', 'FEV': '02', 'MAR': '03', 'ABR': '04', 'MAI': '05', 'JUN': '06',
        'JUL': '07', 'AGO': '08', 'SET': '09', 'OUT': '10', 'NOV': '11', 'DEZ': '12',
        'jan': '01', 'fev': '02', 'mar': '03', 'abr': '04', 'mai': '05', 'jun': '06',
        'jul': '07', 'ago': '08', 'set': '09', 'out': '10', 'nov': '11', 'dez': '12'
    };

    // Skip first 2 pages for Inter as requested
    const startPage = source === 'Inter' ? 2 : 0;
    const relevantPages = pages.slice(startPage);
    const fullText = relevantPages.join("\n");
    const lines = fullText.split("\n");

    lines.forEach(line => {
        // Skip obvious header or metadata lines
        if (line.includes('TOTAL DA FATURA') || line.includes('VENCIMENTO')) return;

        // Pattern 1: Inter Table (Date Description ... - R$ Value)
        // Example: "20 de nov. 2025 APPLE.COM/BILL - R$ 5,90" 
        // Or "15/11/2025 Description 45,30"

        // We look for dates: DD/MM/YYYY or DD de MMM.? YYYY
        const dateRegex = /(\d{2}\/\d{2}\/\d{4})|(\d{2} de [a-z]{3}\.? \d{4})/gi;
        const matches = [...line.matchAll(dateRegex)];

        if (matches.length > 0) {
            // If multiple dates in one line, we might have merged rows. 
            // We split the line by dates to treat each as a potential transaction.

            // Reset and use a more global "hunt" approach for this specific source
            if (source === 'Inter') {
                // Inter specific regex to capture: [Date] [Description] [optional stuff] [Amount]
                // We use the '-' before R$ or the '+' to distinguish.
                // WE IGNORE '+' values as requested.
                const interRowRegex = /(\d{2}\/\d{2}\/\d{4}|\d{2} de [a-z]{3}\.? \d{4})\s+(.+?)\s+-\s+(?:R\$\s*)?(\d+[\.\,]\d{2})/gi;
                let m;
                while ((m = interRowRegex.exec(line)) !== null) {
                    let [_, rawDate, desc, amountStr] = m;

                    // Normalize date
                    let dateStr = rawDate;
                    if (rawDate.includes(' de ')) {
                        const [d, _, mName, y] = rawDate.split(' ');
                        const mNum = monthsMap[mName.replace('.', '').toLowerCase()];
                        dateStr = `${d}/${mNum || '01'}/${y}`;
                    }

                    const amount = parseFloat(amountStr.replace('.', '').replace(',', '.'));
                    if (!isNaN(amount)) {
                        extracted.push({ date: dateStr, desc: desc.trim(), amount, source: 'Inter' });
                    }
                }
            } else {
                // Mercado Pago or generic
                const mpMatch = line.match(/(\d{2}\s+[A-Z]{3}|\d{2}\/\d{2})\s+(.+?)\s+(?:R\$\s*)?(-?[\d\.,]+)\s*$/);
                if (mpMatch) {
                    let [_, dayMonth, desc, amountStr] = mpMatch;
                    let dateStr = "";
                    if (dayMonth.includes('/')) {
                        dateStr = dayMonth + "/" + new Date().getFullYear();
                    } else {
                        const [day, mName] = dayMonth.split(' ');
                        dateStr = `${day}/${monthsMap[mName.toUpperCase()] || '01'}/${new Date().getFullYear()}`;
                    }
                    const amount = parseFloat(amountStr.replace('.', '').replace(',', '.'));
                    if (!isNaN(amount) && !line.includes('+')) { // Basic ignore of positive/payments
                        extracted.push({ date: dateStr, desc: desc.trim(), amount, source: 'Mercado Pago' });
                    }
                }
            }
        }
    });

    return extracted;
};

import DEMO_DATA from './data/demo-data.json';
// --- MAIN COMPONENT ---
export default function App() {
    const [data, setData] = useState([]);
    const [activeMonth, setActiveMonth] = useState('2026-03');
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef(null);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('personal_accounting_data');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setData(parsed.length > 0 ? parsed : DEMO_DATA);
            } catch (e) {
                console.error("Error loading data", e);
                setData(DEMO_DATA);
            }
        } else {
            // Fallback para dados de demonstração (Público no GitHub)
            setData(DEMO_DATA);
        }
    }, []);

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('personal_accounting_data', JSON.stringify(data));
    }, [data]);

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        setIsProcessing(true);
        let allNew = [];

        for (const file of files) {
            try {
                const pages = await parsePDFText(file);
                const source = file.name.toLowerCase().includes('inter') ? 'Inter' : 'Mercado Pago';
                const txs = extractTransactions(pages, source);
                allNew = [...allNew, ...txs];
            } catch (err) {
                console.error("Error processing file", file.name, err);
            }
        }

        // Map categories and months
        const processed = allNew.map(tx => {
            // Find category
            let category = 'others';
            for (const [key, cat] of Object.entries(INITIAL_MAPPING)) {
                if (tx.desc.toLowerCase().includes(key.toLowerCase())) {
                    category = cat;
                    break;
                }
            }

            // Handle date format switch
            let [d, m, y] = tx.date.split('/');
            const isoDate = `${y}-${m}-${d}`;
            const refMonth = getInvoiceMonth(isoDate, tx.source);

            // Handle Installment (Parcela) logic
            // Example desc: "Cobasi 1/3"
            const instMatch = tx.desc.match(/(\d+)\/(\d+)/);
            let type = 'Débito';
            let details = null;
            if (instMatch) {
                type = 'Parcela';
                details = instMatch[0];
            }

            return {
                ...tx,
                Data: isoDate,
                ReferenceMonth: refMonth,
                Categoria: category,
                Tipo: type,
                Detalhes: details,
                Valor: tx.amount
            };
        });

        setData(prev => {
            // Simple de-duplication strategy: combine unique data + desc + amount
            const seen = new Set(prev.map(p => `${p.Data}-${p.desc}-${p.Valor}`));
            const filteredNew = processed.filter(n => !seen.has(`${n.Data}-${n.desc}-${n.Valor}`));
            return [...prev, ...filteredNew].sort((a, b) => b.Data.localeCompare(a.Data));
        });

        setIsProcessing(false);
    };

    // --- ANALYTICS ---
    const currentMonthData = useMemo(() => {
        return data.filter(item => item.ReferenceMonth === activeMonth);
    }, [data, activeMonth]);

    const totalSpent = useMemo(() =>
        currentMonthData.reduce((acc, curr) => acc + curr.Valor, 0), [currentMonthData]);

    const installmentsThisMonth = useMemo(() =>
        currentMonthData.filter(d => d.Tipo === 'Parcela').reduce((a, b) => a + b.Valor, 0), [currentMonthData]);

    const burnRate = useMemo(() => {
        const today = new Date();
        const days = activeMonth === '2026-03' ? today.getDate() : 30;
        return totalSpent / (days || 1);
    }, [totalSpent, activeMonth]);

    const categorySpending = useMemo(() => {
        const cats = {};
        currentMonthData.forEach(item => {
            cats[item.Categoria] = (cats[item.Categoria] || 0) + item.Valor;
        });
        return Object.entries(cats)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [currentMonthData]);

    const evolutionData = useMemo(() => {
        const days = {};
        currentMonthData.forEach(item => {
            const d = item.Data.split('-')[2];
            days[d] = (days[d] || 0) + item.Valor;
        });
        let cumulative = 0;
        return Array.from({ length: 31 }, (_, i) => {
            const d = String(i + 1).padStart(2, '0');
            cumulative += days[d] || 0;
            return { day: d, val: cumulative };
        });
    }, [currentMonthData]);

    const futureInstallmentsByMonth = useMemo(() => {
        const months = {};
        data.filter(d => d.Tipo === 'Parcela' && d.Detalhes).forEach(item => {
            const [curr, total] = item.Detalhes.split('/').map(Number);
            if (curr < total) {
                let [y, m, d] = item.Data.split('-').map(Number);
                for (let i = 1; i <= (total - curr); i++) {
                    let nextM = m + i;
                    let nextY = y;
                    if (nextM > 12) { nextM -= 12; nextY += 1; }
                    const key = `${nextY}-${String(nextM).padStart(2, '0')}`;
                    months[key] = (months[key] || 0) + item.Valor;
                }
            }
        });
        return Object.entries(months)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([name, value]) => ({ name, value }));
    }, [data]);

    const cleanData = () => {
        if (window.confirm("Apagar todos os dados importados?")) {
            setData([]);
        }
    };

    return (
        <div className="dashboard-container">
            <header className="header fade-in">
                <div className="logo">
                    <div className="cat-icon-box" style={{ background: 'var(--primary)', color: 'white' }}>
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <h1>Meu Cartão</h1>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Dashboard Financeiro Local</p>
                    </div>
                </div>

                <div className="month-selector">
                    {['2026-01', '2026-02', '2026-03'].map(m => (
                        <button
                            key={m}
                            className={activeMonth === m ? 'active' : ''}
                            onClick={() => setActiveMonth(m)}
                        >
                            {new Date(m + '-02').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()}
                        </button>
                    ))}
                </div>
            </header>

            {data.length === 0 ? (
                <div className="import-zone glass-card fade-in" onClick={() => fileInputRef.current.click()}>
                    <Upload size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                    <h2>Importar Faturas</h2>
                    <p style={{ color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                        Selecione os PDFs do Inter ou Mercado Pago.<br />
                        Nenhum dado sai do seu computador.
                    </p>
                    <input
                        type="file"
                        multiple
                        style={{ display: 'none' }}
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept=".pdf"
                    />
                </div>
            ) : (
                <>
                    <section className="stats-grid">
                        <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.1s' }}>
                            <div className="stat-header">
                                <Smartphone size={18} className="icon-blue" />
                                <span>Total Fatura</span>
                            </div>
                            <div className="stat-value">{formatBRL(totalSpent)}</div>
                            <div className="stat-footer positive">
                                <Plus size={14} /> <span>Incluindo parcelas do mês</span>
                            </div>
                        </div>

                        <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.2s' }}>
                            <div className="stat-header">
                                <Calendar size={18} className="icon-orange" />
                                <span>Parcelas no Mês</span>
                            </div>
                            <div className="stat-value">{formatBRL(installmentsThisMonth)}</div>
                            <div className="stat-footer">
                                <span>Total de pagamentos divididos</span>
                            </div>
                        </div>

                        <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.3s' }}>
                            <div className="stat-header">
                                <Zap size={18} className="icon-green" />
                                <span>Burn Rate Diário</span>
                            </div>
                            <div className="stat-value">{formatBRL(burnRate)}</div>
                            <div className="stat-footer">
                                <span>Custo médio de vida no mês</span>
                            </div>
                        </div>
                    </section>

                    <main className="main-grid">
                        <div className="chart-section">
                            <div className="glass-card fade-in">
                                <div className="section-title">
                                    <TrendingUp size={18} color="var(--primary)" />
                                    <span>Evolução dos Gastos (Acumulado)</span>
                                </div>
                                <div style={{ width: '100%', height: 250 }}>
                                    <ResponsiveContainer>
                                        <AreaChart data={evolutionData}>
                                            <defs>
                                                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="day" stroke="var(--text-dim)" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis hide />
                                            <Tooltip
                                                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px' }}
                                                formatter={(val) => formatBRL(val)}
                                            />
                                            <Area type="monotone" dataKey="val" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="glass-card fade-in">
                                <div className="section-title">
                                    <CreditCard size={18} color="var(--secondary)" />
                                    <span>Projeção de Parcelas Futuras</span>
                                </div>
                                <div style={{ width: '100%', height: 180 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={futureInstallmentsByMonth}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="name" stroke="var(--text-dim)" fontSize={10} axisLine={false} />
                                            <YAxis hide />
                                            <Tooltip
                                                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px' }}
                                                formatter={(val) => formatBRL(val)}
                                            />
                                            <Bar dataKey="value" fill="var(--secondary)" radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="glass-card transaction-card fade-in">
                                <div className="table-header">
                                    <div className="section-title" style={{ marginBottom: 0 }}>
                                        <MoreHorizontal size={18} />
                                        <span>Todas as Transações</span>
                                    </div>
                                    <button className="icon-btn" style={{ padding: '0.2rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-dim)' }}>
                                        <Filter size={14} />
                                    </button>
                                </div>
                                <div className="tx-list">
                                    {currentMonthData.map((tx, i) => {
                                        const cfg = CATEGORY_CONFIG[tx.Categoria] || CATEGORY_CONFIG['others'];
                                        const Icon = cfg.icon;
                                        return (
                                            <div className="tx-item" key={i}>
                                                <div className="cat-icon-box" style={{ background: cfg.color + '15', color: cfg.color }}>
                                                    <Icon size={18} />
                                                </div>
                                                <div className="tx-info">
                                                    <div className="tx-name">{tx.desc}</div>
                                                    <div className="tx-meta">{tx.Data} • {tx.source} {tx.Detalhes && <span className="installment-tag" style={{ display: 'inline', marginLeft: '5px' }}>{tx.Detalhes}</span>}</div>
                                                </div>
                                                <div className="tx-amount">{formatBRL(tx.Valor)}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="category-section">
                            <div className="glass-card fade-in">
                                <div className="section-title">
                                    <ArrowUpDown size={18} color="var(--warning)" />
                                    <span>Gastos por Categoria</span>
                                </div>
                                <div className="category-list">
                                    {categorySpending.map(cat => {
                                        const cfg = CATEGORY_CONFIG[cat.name] || CATEGORY_CONFIG['others'];
                                        const Icon = cfg.icon;
                                        const pct = (cat.value / totalSpent) * 100;
                                        return (
                                            <div key={cat.name} className="category-item">
                                                <div className="cat-icon-box" style={{ background: cfg.color + '15', color: cfg.color }}>
                                                    <Icon size={20} />
                                                </div>
                                                <div className="cat-info">
                                                    <div className="cat-name-row">
                                                        <span className="cat-name">{cfg.label}</span>
                                                        <span className="cat-value">{formatBRL(cat.value)}</span>
                                                    </div>
                                                    <div className="progress-bar">
                                                        <div className="progress-fill" style={{ width: `${pct}%`, background: cfg.color }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="side-actions fade-in" style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => fileInputRef.current.click()} className="glass-card" style={{ flex: 1, padding: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
                                    <Plus size={18} /> Importar
                                    <input type="file" multiple style={{ display: 'none' }} ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" />
                                </button>
                                <button onClick={cleanData} className="glass-card" style={{ padding: '1rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', cursor: 'pointer' }}>
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </main>
                </>
            )}

            {isProcessing && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(5px)' }}>
                    <div className="glass-card" style={{ textAlign: 'center' }}>
                        <div className="cat-icon-box" style={{ margin: '0 auto 1rem', background: 'var(--primary)', animation: 'spin 1s linear infinite' }}>
                            <RefreshCw size={24} color="white" />
                        </div>
                        <p>Processando PDFs...</p>
                    </div>
                </div>
            )}
        </div>
    );
}

function RefreshCw({ size, color }) {
    return <TrendingUp size={size} color={color} style={{ transform: 'rotate(0deg)' }} />;
}
