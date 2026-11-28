<<<<<<< HEAD
/* ================= SETTINGS & STATE ================= */

const MAX_LENGTH = 40;
const MAX_HISTORY = 50;

let expr = '';
let justEvaluated = false;
let secondOn = false;
let sciOn = false;
let fracOn = false;
let angleMode = 'rad';
let memory = 0;
let memUsed = false;
let errorText = '';
const history = [];

/* ================= DOM REFERENCES ================= */

const displayEl = document.getElementById('display');
const errLine = document.getElementById('errLine');
const memIndicator = document.getElementById('memIndicator');
const calcView = document.getElementById('calcView');
const historyView = document.getElementById('historyView');
const exchangeView = document.getElementById('exchangeView');
const historyList = document.getElementById('historyList');
const sciPad = document.getElementById('sciPad');
const btnBasic = document.getElementById('btnBasic');
const btnSci = document.getElementById('btnSci');
const btnFrac = document.getElementById('btnFrac');
const btnHistory = document.getElementById('btnHistory');
const btnExchange = document.getElementById('btnExchange');
const secondBtn = document.getElementById('secondBtn');
const angleBtn = document.getElementById('angleBtn');

/* ================= MATH DEFINITIONS ================= */

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };

const toRad = x => (angleMode === 'deg' ? x * Math.PI / 180 : x);
const fromRad = x => (angleMode === 'deg' ? x * 180 / Math.PI : x);

// Removes floating-point noise: sin(180°) = 1.2e-16 becomes exactly 0,
// and sin(30°) = 0.49999999999999994 becomes exactly 0.5
const snap = r => (Math.abs(r) < 1e-15 ? 0 : parseFloat(r.toPrecision(15)));

const FUNCS = {
    sin:  x => snap(Math.sin(toRad(x))),
    cos:  x => snap(Math.cos(toRad(x))),
    tan:  x => {
        if (Math.abs(Math.cos(toRad(x))) < 1e-15) {
            throw new Error('tan is undefined at this angle (90°, 270°, ...).');
        }
        return snap(Math.tan(toRad(x)));
    },
    asin: x => snap(fromRad(Math.asin(x))),
    acos: x => snap(fromRad(Math.acos(x))),
    atan: x => snap(fromRad(Math.atan(x))),
    sinh: x => snap(Math.sinh(x)),
    cosh: x => snap(Math.cosh(x)),
    tanh: x => snap(Math.tanh(x)),
    asinh: x => snap(Math.asinh(x)),
    acosh: x => snap(Math.acosh(x)),
    atanh: x => snap(Math.atanh(x)),
    ln:   x => snap(Math.log(x)),
    log:  x => snap(Math.log10(x)),
    exp:  x => snap(Math.exp(x)),
    sqrt: x => snap(Math.sqrt(x)),
    cbrt: x => snap(Math.cbrt(x))
};

/* ================= FORMATTING ================= */

function fmtNum(n) {
    if (!Number.isFinite(n)) return String(n);
    const rounded = parseFloat(Number(n).toPrecision(12));
    return String(rounded).replace('e', 'E');
}

function showSymbols(s) {
    return s
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/-/g, '−')
        .replace(/pi/g, 'π')
        .replace(/sqrt\(/g, '√(');
}

/* ================= EXACT FORMS (fractions and roots) ================= */

function findFraction(y, maxDen, tol) {
    for (let q = 1; q <= maxDen; q++) {
        const p = Math.round(y * q);
        if (p > 0 && Math.abs(y - p / q) < tol) return [p, q];
    }
    return null;
}

function exactForm(v) {
    const TOL = 1e-10;
    const sign = v < 0 ? '-' : '';
    const a = Math.abs(v);

    if (Number.isInteger(a)) return sign + a;

    const f = findFraction(a, 1000, TOL);
    if (f) {
        const [p, q] = f;
        const whole = Math.floor(p / q);
        const rem = p - whole * q;
        if (whole === 0) return sign + rem + '/' + q;
        if (rem === 0) return sign + whole;
        return sign + whole + ' ' + rem + '/' + q;
    }

    for (const r of [2, 3, 5]) {
        const g = findFraction(a / Math.sqrt(r), 24, TOL);
        if (g) {
            const [p, q] = g;
            const num = (p === 1 ? '' : p) + '√' + r;
            return sign + (q === 1 ? num : num + '/' + q);
        }
    }

    return null;
}

function displayText() {
    if (expr === '') return '0';

    if (fracOn && /^-?\d+(\.\d+)?$/.test(expr)) {
        const exact = exactForm(parseFloat(expr));
        if (exact !== null) return exact;
    }

    return showSymbols(expr);
}

function updateDisplay() {
    displayEl.textContent = displayText();
    displayEl.scrollTop = displayEl.scrollHeight;
    errLine.textContent = errorText;
}

function clearError() {
    errorText = '';
}

/* ================= TYPING ================= */

function appendText(text) {
    if (justEvaluated) {
        if (/^[\d.(a-zA-Z]/.test(text) && text !== 'E') expr = '';
        justEvaluated = false;
    }

    if (text === '.') {
        const lastNum = expr.match(/[\d.]*$/)[0];
        if (lastNum.includes('.')) return;
        if (lastNum === '') expr += '0';
    }

    if (/^\d/.test(text)) {
        const lastNum = expr.match(/[\d.]*$/)[0];
        if (lastNum === '0') expr = expr.slice(0, -1);
    }

    if (text === 'E' && !/\d$/.test(expr)) return;
    if (expr.length >= MAX_LENGTH) return;

    expr += text;
    updateDisplay();
}

function appendOperator(op) {
    justEvaluated = false;
    const trimmed = expr.replace(/[+\-*/^]+$/, '');

    if (trimmed === '') {
        if (op === '-') expr = '-';
    } else if (trimmed.endsWith('(') && op === '-') {
        expr = trimmed + '-';
    } else {
        expr = trimmed + op;
    }
    updateDisplay();
}

function backspace() {
    justEvaluated = false;
    const fnMatch = expr.match(/(asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|ln|log|exp)\($/);
    if (fnMatch) expr = expr.slice(0, -fnMatch[0].length);
    else if (/pi$/.test(expr)) expr = expr.slice(0, -2);
    else expr = expr.slice(0, -1);
    updateDisplay();
}

function clearAll() {
    expr = '';
    justEvaluated = false;
    updateDisplay();
}

function toggleSign() {
    const m = expr.match(/(\d*\.?\d+(?:E[+-]?\d+)?)$/);
    if (!m) return;
    const before = expr.slice(0, m.index);
    const num = m[1];
    if (before.endsWith('-') && (before.length === 1 || /[+\-*\/^(]$/.test(before.slice(0, -1)))) {
        expr = before.slice(0, -1) + num;
    } else {
        expr = before + '-' + num;
    }
    updateDisplay();
}

/* ================= PARSING ================= */

const NUM_RE = /^(\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?/;

function tokenize(s) {
    const tokens = [];
    const lastToken = () => tokens[tokens.length - 1];
    const endsValue = () => {
        const t = lastToken();
        return t !== undefined && (typeof t === 'number' || t === ')' || t === '!' || t === '%');
    };

    let i = 0;
    while (i < s.length) {
        const ch = s[i];

        if (ch === ' ') { i++; continue; }

        if (/[\d.]/.test(ch)) {
            const m = s.slice(i).match(NUM_RE);
            if (!m) throw new Error(`Cannot read "${ch}".`);
            if (endsValue()) tokens.push('*');
            tokens.push(parseFloat(m[0]));
            i += m[0].length;
            continue;
        }

        if (/[a-zA-Z]/.test(ch)) {
            const word = s.slice(i).match(/^[a-zA-Z]+/)[0];
            if (word === 'pi' || word === 'e') {
                if (endsValue()) tokens.push('*');
                tokens.push(word === 'pi' ? Math.PI : Math.E);
            } else if (FUNCS[word]) {
                if (endsValue()) tokens.push('*');
                tokens.push({ fn: word });
            } else {
                throw new Error(`Unknown word "${word}".`);
            }
            i += word.length;
            continue;
        }

        if (ch === '(') {
            if (endsValue()) tokens.push('*');
            tokens.push('(');
            i++;
            continue;
        }

        if (ch === ')' || ch === '!' || ch === '%' || ch === '+' || ch === '*' || ch === '/' || ch === '^') {
            tokens.push(ch);
            i++;
            continue;
        }

        if (ch === '-') {
            const t = lastToken();
            const isUnary = t === undefined || (typeof t === 'string' && t !== ')' && t !== '!' && t !== '%');
            if (isUnary) {
                if (/[\d.]/.test(s[i + 1] || '')) {
                    const m = s.slice(i + 1).match(NUM_RE);
                    tokens.push(-parseFloat(m[0]));
                    i += 1 + m[0].length;
                } else {
                    tokens.push('neg');
                    i++;
                }
            } else {
                tokens.push('-');
                i++;
            }
            continue;
        }

        throw new Error(`Unknown symbol "${ch}".`);
    }
    return tokens;
}

/* ================= SOLVER ================= */

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error('Factorial (!) needs a whole number from 0 to 170.');
    }
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
}

function applyFunc(name, x) {
    const r = FUNCS[name](x);
    if (!Number.isFinite(r)) throw new Error(`${name}(${fmtNum(x)}) is not defined.`);
    return r;
}

function applyOp(op, a, b) {
    let r;
    switch (op) {
        case '+': r = a + b; break;
        case '-': r = a - b; break;
        case '*': r = a * b; break;
        case '/': r = a / b; break;
        case '^': r = Math.pow(a, b); break;
    }
    if (!Number.isFinite(r)) throw new Error('The result is too large or undefined.');
    return snap(r);
}

function simplify(input) {
    const t = input.slice();

    while (true) {
        // 1) Brackets
        const close = t.indexOf(')');
        if (close !== -1) {
            const open = t.lastIndexOf('(', close);
            if (open === -1) throw new Error('A closing bracket has no opening bracket.');
            const inner = t.slice(open + 1, close);
            if (inner.length === 0) throw new Error('Empty brackets ().');
            const value = simplify(inner);
            t.splice(open, close - open + 1, value);
            continue;
        }

        // 2) Functions
        let i = t.findIndex((x, k) => typeof x === 'object' && typeof t[k + 1] === 'number');
        if (i !== -1) {
            const r = applyFunc(t[i].fn, t[i + 1]);
            t.splice(i, 2, r);
            continue;
        }

        // 3) Factorial and percent
        i = t.findIndex((x, k) => typeof x === 'number' && (t[k + 1] === '!' || t[k + 1] === '%'));
        if (i !== -1) {
            const x = t[i];
            const r = t[i + 1] === '!' ? factorial(x) : x / 100;
            t.splice(i, 2, r);
            continue;
        }

        // 4) Negative sign before bracket or function
        i = t.findIndex((x, k) => x === 'neg' && typeof t[k + 1] === 'number');
        if (i !== -1) {
            t.splice(i, 2, -t[i + 1]);
            continue;
        }

        // 5) Finished
        if (t.length === 1) {
            if (typeof t[0] !== 'number') throw new Error('The expression is incomplete.');
            return t[0];
        }

        // 6) Binary operators: powers, then × ÷, then + −
        if (t.length % 2 === 0) throw new Error('The expression is incomplete. Check the operators.');

        let idx = -1;
        let best = -1;
        for (let k = 1; k < t.length; k += 2) {
            const op = t[k];
            if (typeof t[k - 1] !== 'number' || typeof t[k + 1] !== 'number' || !(op in PREC)) {
                throw new Error('Something is wrong near an operator. Check the expression.');
            }
            const p = PREC[op];
            if (p > best || (p === best && op === '^')) {
                best = p;
                idx = k;
            }
        }

        const op = t[idx];
        const a = t[idx - 1];
        const b = t[idx + 1];
        if (op === '/' && b === 0) throw new Error('You cannot divide by zero.');

        t.splice(idx - 1, 3, applyOp(op, a, b));
    }
}

function prepareExpr(s) {
    let t = s.replace(/E$/, '').replace(/[+\-*/^]+$/, '');
    const open = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
    if (open > 0) t += ')'.repeat(open);
    return t;
}

function currentValue() {
    try {
        const text = prepareExpr(expr);
        if (!text) return 0;
        return simplify(tokenize(text));
    } catch (e) {
        const n = parseFloat(expr);
        return isNaN(n) ? 0 : n;
    }
}

/* ================= CALCULATE (=) ================= */

function calculate() {
    const text = prepareExpr(expr);
    if (!text) return;

    try {
        const tokens = tokenize(text);
        if (tokens.length === 1 && typeof tokens[0] === 'number') {
            expr = text;
            updateDisplay();
            return;
        }

        const result = simplify(tokens);
        addHistory(text, result);

        expr = fmtNum(result);
        justEvaluated = true;
    } catch (err) {
        errorText = err.message;
        expr = '';
        justEvaluated = false;
    }
    updateDisplay();
}

/* ================= HISTORY ================= */

function todayString() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function addHistory(text, result) {
    history.unshift({ date: todayString(), expression: text, result: fmtNum(result) });
    if (history.length > MAX_HISTORY) history.pop();
    renderHistory();
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        historyList.appendChild(el('div', 'history-empty', 'No history yet.'));
        return;
    }
    history.forEach(h => {
        const item = el('div', 'history-item');
        item.appendChild(el('div', 'h-date', h.date));
        item.appendChild(el('div', 'h-expr', showSymbols(h.expression) + ' ='));
        item.appendChild(el('div', 'h-result', h.result));
        item.addEventListener('click', () => {
            expr = h.result;
            justEvaluated = false;
            updateDisplay();
            showView('calc');
        });
        historyList.appendChild(item);
    });
}

/* ================= MEMORY ================= */

function updateMemoryIndicator() {
    memIndicator.textContent = memUsed ? 'M = ' + fmtNum(memory) : '';
}

function runMemory(action) {
    if (action === 'mc') {
        memory = 0;
        memUsed = false;
    } else if (action === 'mr') {
        appendText(fmtNum(memory));
        return;
    } else {
        const v = currentValue();
        memory = action === 'mplus' ? memory + v : memory - v;
        memUsed = true;
    }
    updateMemoryIndicator();
}

/* ================= VIEWS ================= */

function showView(name) {
    calcView.classList.toggle('hidden', name !== 'calc');
    historyView.classList.toggle('show', name === 'history');
    exchangeView.classList.toggle('show', name === 'exchange');
    btnHistory.classList.toggle('active', name === 'history');
    btnExchange.classList.toggle('active', name === 'exchange');
    if (name === 'history') renderHistory();
    if (name === 'exchange') {
        if (!fxRates) loadRates();
        convertFx();
    }
}

/* ================= COUNTRY → CURRENCY DATA ================= */

const COUNTRY_CURRENCIES = [
    'Afghanistan:AFN','Albania:ALL','Algeria:DZD','Andorra:EUR','Angola:AOA','Antigua and Barbuda:XCD',
    'Argentina:ARS','Armenia:AMD','Australia:AUD','Austria:EUR','Azerbaijan:AZN','Bahamas:BSD',
    'Bahrain:BHD','Bangladesh:BDT','Barbados:BBD','Belarus:BYN','Belgium:EUR','Belize:BZD',
    'Benin:XOF','Bhutan:BTN','Bolivia:BOB','Bosnia and Herzegovina:BAM','Botswana:BWP','Brazil:BRL',
    'Brunei:BND','Bulgaria:BGN','Burkina Faso:XOF','Burundi:BIF','Cabo Verde:CVE','Cambodia:KHR',
    'Cameroon:XAF','Canada:CAD','Central African Republic:XAF','Chad:XAF','Chile:CLP','China:CNY',
    'Colombia:COP','Comoros:KMF','Congo:XAF','Costa Rica:CRC','Croatia:EUR','Cuba:CUP','Cyprus:EUR',
    'Czechia:CZK','Denmark:DKK','Djibouti:DJF','Dominica:XCD','Dominican Republic:DOP','Ecuador:USD',
    'Egypt:EGP','El Salvador:USD','Equatorial Guinea:XAF','Eritrea:ERN','Estonia:EUR','Eswatini:SZL',
    'Ethiopia:ETB','Fiji:FJD','Finland:EUR','France:EUR','Gabon:XAF','Gambia:GMD','Georgia:GEL',
    'Germany:EUR','Ghana:GHS','Greece:EUR','Grenada:XCD','Guatemala:GTQ','Guinea:GNF',
    'Guinea-Bissau:XOF','Guyana:GYD','Haiti:HTG','Honduras:HNL','Hungary:HUF','Iceland:ISK',
    'India:INR','Indonesia:IDR','Iran:IRR','Iraq:IQD','Ireland:EUR','Israel:ILS','Italy:EUR',
    'Ivory Coast:XOF','Jamaica:JMD','Japan:JPY','Jordan:JOD','Kazakhstan:KZT','Kenya:KES',
    'Kiribati:AUD','Kuwait:KWD','Kyrgyzstan:KGS','Laos:LAK','Latvia:EUR','Lebanon:LBP','Lesotho:LSL',
    'Liberia:LRD','Libya:LYD','Liechtenstein:CHF','Lithuania:EUR','Luxembourg:EUR','Madagascar:MGA',
    'Malawi:MWK','Malaysia:MYR','Maldives:MVR','Mali:XOF','Malta:EUR','Marshall Islands:USD',
    'Mauritania:MRU','Mauritius:MUR','Mexico:MXN','Micronesia:USD','Moldova:MDL','Monaco:EUR',
    'Mongolia:MNT','Montenegro:EUR','Morocco:MAD','Mozambique:MZN','Myanmar:MMK','Namibia:NAD',
    'Nauru:AUD','Nepal:NPR','Netherlands:EUR','New Zealand:NZD','Nicaragua:NIO','Niger:XOF',
    'Nigeria:NGN','North Korea:KPW','North Macedonia:MKD','Norway:NOK','Oman:OMR','Pakistan:PKR',
    'Palau:USD','Panama:PAB','Papua New Guinea:PGK','Paraguay:PYG','Peru:PEN','Philippines:PHP',
    'Poland:PLN','Portugal:EUR','Qatar:QAR','Romania:RON','Russia:RUB','Rwanda:RWF',
    'Saint Kitts and Nevis:XCD','Saint Lucia:XCD','Saint Vincent and the Grenadines:XCD','Samoa:WST',
    'San Marino:EUR','Sao Tome and Principe:STN','Saudi Arabia:SAR','Senegal:XOF','Serbia:RSD',
    'Seychelles:SCR','Sierra Leone:SLE','Singapore:SGD','Slovakia:EUR','Slovenia:EUR',
    'Solomon Islands:SBD','Somalia:SOS','South Africa:ZAR','South Korea:KRW','South Sudan:SSP',
    'Spain:EUR','Sri Lanka:LKR','Sudan:SDG','Suriname:SRD','Sweden:SEK','Switzerland:CHF',
    'Syria:SYP','Taiwan:TWD','Tajikistan:TJS','Tanzania:TZS','Thailand:THB','Timor-Leste:USD',
    'Togo:XOF','Tonga:TOP','Trinidad and Tobago:TTD','Tunisia:TND','Turkey:TRY','Turkmenistan:TMT',
    'Tuvalu:AUD','Uganda:UGX','Ukraine:UAH','United Arab Emirates:AED','United Kingdom:GBP',
    'United States:USD','Uruguay:UYU','Uzbekistan:UZS','Vanuatu:VUV','Vatican City:EUR',
    'Venezuela:VES','Vietnam:VND','Yemen:YER','Zambia:ZMW','Zimbabwe:ZWL'
];

const COUNTRY_LIST = COUNTRY_CURRENCIES
    .map(pair => {
        const [country, code] = pair.split(':');
        return { country, code };
    })
    .sort((a, b) => a.country.localeCompare(b.country));

function codeOf(countryName) {
    const item = COUNTRY_LIST.find(c => c.country === countryName);
    return item ? item.code : null;
}

/* ================= LIVE CURRENCY EXCHANGE ================= */

const FX_PRIMARY = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
const FX_BACKUP  = 'https://open.er-api.com/v6/latest/USD';
const FX_REFRESH_MS = 60 * 1000;

const fxStatus = document.getElementById('fxStatus');
const fxAmount = document.getElementById('fxAmount');
const fxFrom = document.getElementById('fxFrom');
const fxTo = document.getElementById('fxTo');
const fxResult = document.getElementById('fxResult');
const fxRate = document.getElementById('fxRate');
const fxChange = document.getElementById('fxChange');
const fxUpdated = document.getElementById('fxUpdated');

let fxRates = null;
let fxPrevRates = null;
let fxSourceDate = null;
let fxLastChecked = null;

const fxSel = { from: 'United States', to: 'India' };

const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' });

function currencyName(code) {
    try {
        return currencyNames.of(code) || code;
    } catch (e) {
        return code;
    }
}

function setStatus(text, kind) {
    fxStatus.textContent = text;
    fxStatus.className = 'fx-status' + (kind ? ' ' + kind : '');
}

function normalizePrimary(data) {
    const raw = data.usd;
    if (!raw) throw new Error('Unexpected data from primary feed');
    const rates = { USD: 1 };
    Object.keys(raw).forEach(code => {
        const upper = code.toUpperCase();
        if (upper.length === 3 && typeof raw[code] === 'number' && currencyName(upper) !== upper) {
            rates[upper] = raw[code];
        }
    });
    return { rates, date: data.date ? new Date(data.date) : new Date() };
}

function normalizeBackup(data) {
    if (data.result !== 'success' || !data.rates) throw new Error('Unexpected data from backup feed');
    return { rates: data.rates, date: new Date(data.time_last_update_unix * 1000) };
}

async function fetchJson(url, normalize) {
    const res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('Server returned ' + res.status);
    return normalize(await res.json());
}

function fillCountryLists() {
    const available = COUNTRY_LIST.filter(c => fxRates[c.code]);

    [fxFrom, fxTo].forEach(select => {
        select.innerHTML = '';
        available.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.country;
            opt.textContent = `${c.country} — ${c.code} (${currencyName(c.code)})`;
            select.appendChild(opt);
        });
    });

    syncSelects();
}

function syncSelects() {
    fxFrom.value = fxSel.from;
    fxTo.value = fxSel.to;
}

async function loadRates() {
    if (!fxRates) setStatus('Loading live rates…', '');

    let result = null;
    let sourceName = '';
    try {
        result = await fetchJson(FX_PRIMARY, normalizePrimary);
        sourceName = 'primary feed';
    } catch (e1) {
        try {
            result = await fetchJson(FX_BACKUP, normalizeBackup);
            sourceName = 'backup feed';
        } catch (e2) {
            result = null;
        }
    }

    if (result) {
        fxPrevRates = fxRates;
        fxRates = result.rates;
        fxSourceDate = result.date;
        fxLastChecked = new Date();

        if (fxFrom.options.length === 0) fillCountryLists();

        setStatus(`Live rates loaded (${sourceName}). Refreshes every minute.`, 'ok');
    } else if (fxRates) {
        setStatus('Could not refresh right now. Showing the last rates loaded.', 'err');
    } else {
        setStatus('Could not load rates. Check your internet connection, then press Refresh.', 'err');
    }

    updateMeta();
    convertFx();
}

function updateMeta() {
    if (!fxSourceDate) {
        fxUpdated.textContent = '';
        return;
    }
    fxUpdated.textContent =
        `Source: ${fxSourceDate.toLocaleDateString()} · Checked: ${fxLastChecked.toLocaleTimeString()}`;
}

function fmtMoney(n) {
    if (!Number.isFinite(n)) return '—';
    const digits = Math.abs(n) >= 1 ? 2 : 6;
    return n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: digits });
}

function fmtRate(n) {
    if (!Number.isFinite(n)) return '—';
    return n.toLocaleString('en', { maximumSignificantDigits: 6 });
}

function pairRate(rates, from, to) {
    if (!rates || !rates[from] || !rates[to]) return NaN;
    return rates[to] / rates[from];
}

function convertFx() {
    const fromCode = codeOf(fxSel.from);
    const toCode = codeOf(fxSel.to);

    if (!fxRates || !fromCode || !toCode) {
        fxResult.textContent = '—';
        fxRate.textContent = 'Waiting for live rates…';
        fxChange.textContent = '';
        return;
    }

    const amount = parseFloat(fxAmount.value);
    const oneUnit = pairRate(fxRates, fromCode, toCode);

    fxResult.textContent = isNaN(amount)
        ? '—'
        : `${fmtMoney(amount)} ${fromCode} = ${fmtMoney(amount * oneUnit)} ${toCode}`;
    fxRate.textContent = `1 ${fromCode} (${fxSel.from}) = ${fmtRate(oneUnit)} ${toCode} (${fxSel.to})`;

    const before = pairRate(fxPrevRates, fromCode, toCode);
    if (!Number.isFinite(before) || before === oneUnit) {
        fxChange.textContent = 'No change since last check';
        fxChange.className = 'fx-change same';
    } else {
        const pct = ((oneUnit - before) / before) * 100;
        const up = oneUnit > before;
        fxChange.textContent = `${up ? '▲' : '▼'} ${up ? 'Up' : 'Down'} ${Math.abs(pct).toFixed(4)}% since last check`;
        fxChange.className = 'fx-change ' + (up ? 'up' : 'down');
    }
}

function swapCountries() {
    const tmp = fxSel.from;
    fxSel.from = fxSel.to;
    fxSel.to = tmp;
    syncSelects();
    convertFx();
}

fxFrom.addEventListener('change', () => { fxSel.from = fxFrom.value; convertFx(); });
fxTo.addEventListener('change', () => { fxSel.to = fxTo.value; convertFx(); });

fxAmount.addEventListener('input', convertFx);
document.getElementById('fxSwap').addEventListener('click', swapCountries);
document.getElementById('fxRefresh').addEventListener('click', loadRates);

setInterval(loadRates, FX_REFRESH_MS);

/* ================= ACTIONS ================= */

function setMode(scientific) {
    sciOn = scientific;
    sciPad.classList.toggle('hidden', !sciOn);
    btnSci.classList.toggle('active', sciOn);
    btnBasic.classList.toggle('active', !sciOn);
}

function toggleFraction() {
    fracOn = !fracOn;
    btnFrac.textContent = 'Fraction: ' + (fracOn ? 'ON' : 'OFF');
    btnFrac.classList.toggle('active', fracOn);
    updateDisplay();
}

function toggleSecond() {
    secondOn = !secondOn;
    secondBtn.classList.toggle('active', secondOn);
    document.querySelectorAll('[data-alt]').forEach(b => {
        b.textContent = secondOn ? b.dataset.altLabel : b.dataset.label;
    });
}

function runAction(name) {
    switch (name) {
        case 'ac':      clearAll(); break;
        case 'back':    backspace(); break;
        case 'sign':    toggleSign(); break;
        case 'equals':  calculate(); break;
        case 'rand':    appendText(fmtNum(Math.random())); break;
        case 'rad':
            angleMode = angleMode === 'rad' ? 'deg' : 'rad';
            angleBtn.textContent = angleMode === 'rad' ? 'Rad' : 'Deg';
            break;
        case 'second':  toggleSecond(); break;
        case 'mc':
        case 'mplus':
        case 'mminus':
        case 'mr':      runMemory(name); break;
    }
}

/* ================= EVENTS ================= */

calcView.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;

    clearError();

    if (btn.dataset.action) {
        runAction(btn.dataset.action);
    } else if (btn.dataset.op) {
        appendOperator(btn.dataset.op);
    } else if (btn.dataset.insert !== undefined) {
        const text = secondOn && btn.dataset.alt ? btn.dataset.alt : btn.dataset.insert;
        appendText(text);
    }

    if (secondOn && btn.dataset.action !== 'second') toggleSecond();
    updateDisplay();
});

btnBasic.addEventListener('click', () => setMode(false));
btnSci.addEventListener('click', () => setMode(true));
btnFrac.addEventListener('click', toggleFraction);
btnHistory.addEventListener('click', () => showView(historyView.classList.contains('show') ? 'calc' : 'history'));
btnExchange.addEventListener('click', () => showView(exchangeView.classList.contains('show') ? 'calc' : 'exchange'));
document.getElementById('historyBack').addEventListener('click', () => showView('calc'));
document.getElementById('exchangeBack').addEventListener('click', () => showView('calc'));
document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    history.length = 0;
    renderHistory();
});
document.getElementById('useDisplayBtn').addEventListener('click', () => {
    fxAmount.value = fmtNum(currentValue());
    convertFx();
});

document.addEventListener('keydown', event => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT') return;
    if (calcView.classList.contains('hidden')) return;
    const key = event.key;

    clearError();

    if (/^\d$/.test(key) || key === '.') {
        appendText(key);
    } else if (key === ',') {
        appendText('.');
    } else if (['+', '-', '*', '/', '^'].includes(key)) {
        if (key === '/') event.preventDefault();
        appendOperator(key);
    } else if (['%', '!', '(', ')'].includes(key)) {
        appendText(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        backspace();
    } else if (key === 'Escape') {
        clearAll();
    }
    updateDisplay();
});

/* ================= START ================= */
setMode(false);
updateDisplay();
updateMemoryIndicator();
renderHistory();
=======
/* ================= SETTINGS & STATE ================= */

const MAX_LENGTH = 40;
const MAX_HISTORY = 50;

let expr = '';
let justEvaluated = false;
let secondOn = false;
let sciOn = false;
let fracOn = false;
let angleMode = 'rad';
let memory = 0;
let memUsed = false;
let errorText = '';
const history = [];

/* ================= DOM REFERENCES ================= */

const displayEl = document.getElementById('display');
const errLine = document.getElementById('errLine');
const memIndicator = document.getElementById('memIndicator');
const calcView = document.getElementById('calcView');
const historyView = document.getElementById('historyView');
const exchangeView = document.getElementById('exchangeView');
const historyList = document.getElementById('historyList');
const sciPad = document.getElementById('sciPad');
const btnBasic = document.getElementById('btnBasic');
const btnSci = document.getElementById('btnSci');
const btnFrac = document.getElementById('btnFrac');
const btnHistory = document.getElementById('btnHistory');
const btnExchange = document.getElementById('btnExchange');
const secondBtn = document.getElementById('secondBtn');
const angleBtn = document.getElementById('angleBtn');

/* ================= MATH DEFINITIONS ================= */

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };

const toRad = x => (angleMode === 'deg' ? x * Math.PI / 180 : x);
const fromRad = x => (angleMode === 'deg' ? x * 180 / Math.PI : x);

// Removes floating-point noise: sin(180°) = 1.2e-16 becomes exactly 0,
// and sin(30°) = 0.49999999999999994 becomes exactly 0.5
const snap = r => (Math.abs(r) < 1e-15 ? 0 : parseFloat(r.toPrecision(15)));

const FUNCS = {
    sin:  x => snap(Math.sin(toRad(x))),
    cos:  x => snap(Math.cos(toRad(x))),
    tan:  x => {
        if (Math.abs(Math.cos(toRad(x))) < 1e-15) {
            throw new Error('tan is undefined at this angle (90°, 270°, ...).');
        }
        return snap(Math.tan(toRad(x)));
    },
    asin: x => snap(fromRad(Math.asin(x))),
    acos: x => snap(fromRad(Math.acos(x))),
    atan: x => snap(fromRad(Math.atan(x))),
    sinh: x => snap(Math.sinh(x)),
    cosh: x => snap(Math.cosh(x)),
    tanh: x => snap(Math.tanh(x)),
    asinh: x => snap(Math.asinh(x)),
    acosh: x => snap(Math.acosh(x)),
    atanh: x => snap(Math.atanh(x)),
    ln:   x => snap(Math.log(x)),
    log:  x => snap(Math.log10(x)),
    exp:  x => snap(Math.exp(x)),
    sqrt: x => snap(Math.sqrt(x)),
    cbrt: x => snap(Math.cbrt(x))
};

/* ================= FORMATTING ================= */

function fmtNum(n) {
    if (!Number.isFinite(n)) return String(n);
    const rounded = parseFloat(Number(n).toPrecision(12));
    return String(rounded).replace('e', 'E');
}

function showSymbols(s) {
    return s
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/-/g, '−')
        .replace(/pi/g, 'π')
        .replace(/sqrt\(/g, '√(');
}

/* ================= EXACT FORMS (fractions and roots) ================= */

function findFraction(y, maxDen, tol) {
    for (let q = 1; q <= maxDen; q++) {
        const p = Math.round(y * q);
        if (p > 0 && Math.abs(y - p / q) < tol) return [p, q];
    }
    return null;
}

function exactForm(v) {
    const TOL = 1e-10;
    const sign = v < 0 ? '-' : '';
    const a = Math.abs(v);

    if (Number.isInteger(a)) return sign + a;

    const f = findFraction(a, 1000, TOL);
    if (f) {
        const [p, q] = f;
        const whole = Math.floor(p / q);
        const rem = p - whole * q;
        if (whole === 0) return sign + rem + '/' + q;
        if (rem === 0) return sign + whole;
        return sign + whole + ' ' + rem + '/' + q;
    }

    for (const r of [2, 3, 5]) {
        const g = findFraction(a / Math.sqrt(r), 24, TOL);
        if (g) {
            const [p, q] = g;
            const num = (p === 1 ? '' : p) + '√' + r;
            return sign + (q === 1 ? num : num + '/' + q);
        }
    }

    return null;
}

function displayText() {
    if (expr === '') return '0';

    if (fracOn && /^-?\d+(\.\d+)?$/.test(expr)) {
        const exact = exactForm(parseFloat(expr));
        if (exact !== null) return exact;
    }

    return showSymbols(expr);
}

function updateDisplay() {
    displayEl.textContent = displayText();
    displayEl.scrollTop = displayEl.scrollHeight;
    errLine.textContent = errorText;
}

function clearError() {
    errorText = '';
}

/* ================= TYPING ================= */

function appendText(text) {
    if (justEvaluated) {
        if (/^[\d.(a-zA-Z]/.test(text) && text !== 'E') expr = '';
        justEvaluated = false;
    }

    if (text === '.') {
        const lastNum = expr.match(/[\d.]*$/)[0];
        if (lastNum.includes('.')) return;
        if (lastNum === '') expr += '0';
    }

    if (/^\d/.test(text)) {
        const lastNum = expr.match(/[\d.]*$/)[0];
        if (lastNum === '0') expr = expr.slice(0, -1);
    }

    if (text === 'E' && !/\d$/.test(expr)) return;
    if (expr.length >= MAX_LENGTH) return;

    expr += text;
    updateDisplay();
}

function appendOperator(op) {
    justEvaluated = false;
    const trimmed = expr.replace(/[+\-*/^]+$/, '');

    if (trimmed === '') {
        if (op === '-') expr = '-';
    } else if (trimmed.endsWith('(') && op === '-') {
        expr = trimmed + '-';
    } else {
        expr = trimmed + op;
    }
    updateDisplay();
}

function backspace() {
    justEvaluated = false;
    const fnMatch = expr.match(/(asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|ln|log|exp)\($/);
    if (fnMatch) expr = expr.slice(0, -fnMatch[0].length);
    else if (/pi$/.test(expr)) expr = expr.slice(0, -2);
    else expr = expr.slice(0, -1);
    updateDisplay();
}

function clearAll() {
    expr = '';
    justEvaluated = false;
    updateDisplay();
}

function toggleSign() {
    const m = expr.match(/(\d*\.?\d+(?:E[+-]?\d+)?)$/);
    if (!m) return;
    const before = expr.slice(0, m.index);
    const num = m[1];
    if (before.endsWith('-') && (before.length === 1 || /[+\-*\/^(]$/.test(before.slice(0, -1)))) {
        expr = before.slice(0, -1) + num;
    } else {
        expr = before + '-' + num;
    }
    updateDisplay();
}

/* ================= PARSING ================= */

const NUM_RE = /^(\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?/;

function tokenize(s) {
    const tokens = [];
    const lastToken = () => tokens[tokens.length - 1];
    const endsValue = () => {
        const t = lastToken();
        return t !== undefined && (typeof t === 'number' || t === ')' || t === '!' || t === '%');
    };

    let i = 0;
    while (i < s.length) {
        const ch = s[i];

        if (ch === ' ') { i++; continue; }

        if (/[\d.]/.test(ch)) {
            const m = s.slice(i).match(NUM_RE);
            if (!m) throw new Error(`Cannot read "${ch}".`);
            if (endsValue()) tokens.push('*');
            tokens.push(parseFloat(m[0]));
            i += m[0].length;
            continue;
        }

        if (/[a-zA-Z]/.test(ch)) {
            const word = s.slice(i).match(/^[a-zA-Z]+/)[0];
            if (word === 'pi' || word === 'e') {
                if (endsValue()) tokens.push('*');
                tokens.push(word === 'pi' ? Math.PI : Math.E);
            } else if (FUNCS[word]) {
                if (endsValue()) tokens.push('*');
                tokens.push({ fn: word });
            } else {
                throw new Error(`Unknown word "${word}".`);
            }
            i += word.length;
            continue;
        }

        if (ch === '(') {
            if (endsValue()) tokens.push('*');
            tokens.push('(');
            i++;
            continue;
        }

        if (ch === ')' || ch === '!' || ch === '%' || ch === '+' || ch === '*' || ch === '/' || ch === '^') {
            tokens.push(ch);
            i++;
            continue;
        }

        if (ch === '-') {
            const t = lastToken();
            const isUnary = t === undefined || (typeof t === 'string' && t !== ')' && t !== '!' && t !== '%');
            if (isUnary) {
                if (/[\d.]/.test(s[i + 1] || '')) {
                    const m = s.slice(i + 1).match(NUM_RE);
                    tokens.push(-parseFloat(m[0]));
                    i += 1 + m[0].length;
                } else {
                    tokens.push('neg');
                    i++;
                }
            } else {
                tokens.push('-');
                i++;
            }
            continue;
        }

        throw new Error(`Unknown symbol "${ch}".`);
    }
    return tokens;
}

/* ================= SOLVER ================= */

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error('Factorial (!) needs a whole number from 0 to 170.');
    }
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
}

function applyFunc(name, x) {
    const r = FUNCS[name](x);
    if (!Number.isFinite(r)) throw new Error(`${name}(${fmtNum(x)}) is not defined.`);
    return r;
}

function applyOp(op, a, b) {
    let r;
    switch (op) {
        case '+': r = a + b; break;
        case '-': r = a - b; break;
        case '*': r = a * b; break;
        case '/': r = a / b; break;
        case '^': r = Math.pow(a, b); break;
    }
    if (!Number.isFinite(r)) throw new Error('The result is too large or undefined.');
    return snap(r);
}

function simplify(input) {
    const t = input.slice();

    while (true) {
        // 1) Brackets
        const close = t.indexOf(')');
        if (close !== -1) {
            const open = t.lastIndexOf('(', close);
            if (open === -1) throw new Error('A closing bracket has no opening bracket.');
            const inner = t.slice(open + 1, close);
            if (inner.length === 0) throw new Error('Empty brackets ().');
            const value = simplify(inner);
            t.splice(open, close - open + 1, value);
            continue;
        }

        // 2) Functions
        let i = t.findIndex((x, k) => typeof x === 'object' && typeof t[k + 1] === 'number');
        if (i !== -1) {
            const r = applyFunc(t[i].fn, t[i + 1]);
            t.splice(i, 2, r);
            continue;
        }

        // 3) Factorial and percent
        i = t.findIndex((x, k) => typeof x === 'number' && (t[k + 1] === '!' || t[k + 1] === '%'));
        if (i !== -1) {
            const x = t[i];
            const r = t[i + 1] === '!' ? factorial(x) : x / 100;
            t.splice(i, 2, r);
            continue;
        }

        // 4) Negative sign before bracket or function
        i = t.findIndex((x, k) => x === 'neg' && typeof t[k + 1] === 'number');
        if (i !== -1) {
            t.splice(i, 2, -t[i + 1]);
            continue;
        }

        // 5) Finished
        if (t.length === 1) {
            if (typeof t[0] !== 'number') throw new Error('The expression is incomplete.');
            return t[0];
        }

        // 6) Binary operators: powers, then × ÷, then + −
        if (t.length % 2 === 0) throw new Error('The expression is incomplete. Check the operators.');

        let idx = -1;
        let best = -1;
        for (let k = 1; k < t.length; k += 2) {
            const op = t[k];
            if (typeof t[k - 1] !== 'number' || typeof t[k + 1] !== 'number' || !(op in PREC)) {
                throw new Error('Something is wrong near an operator. Check the expression.');
            }
            const p = PREC[op];
            if (p > best || (p === best && op === '^')) {
                best = p;
                idx = k;
            }
        }

        const op = t[idx];
        const a = t[idx - 1];
        const b = t[idx + 1];
        if (op === '/' && b === 0) throw new Error('You cannot divide by zero.');

        t.splice(idx - 1, 3, applyOp(op, a, b));
    }
}

function prepareExpr(s) {
    let t = s.replace(/E$/, '').replace(/[+\-*/^]+$/, '');
    const open = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
    if (open > 0) t += ')'.repeat(open);
    return t;
}

function currentValue() {
    try {
        const text = prepareExpr(expr);
        if (!text) return 0;
        return simplify(tokenize(text));
    } catch (e) {
        const n = parseFloat(expr);
        return isNaN(n) ? 0 : n;
    }
}

/* ================= CALCULATE (=) ================= */

function calculate() {
    const text = prepareExpr(expr);
    if (!text) return;

    try {
        const tokens = tokenize(text);
        if (tokens.length === 1 && typeof tokens[0] === 'number') {
            expr = text;
            updateDisplay();
            return;
        }

        const result = simplify(tokens);
        addHistory(text, result);

        expr = fmtNum(result);
        justEvaluated = true;
    } catch (err) {
        errorText = err.message;
        expr = '';
        justEvaluated = false;
    }
    updateDisplay();
}

/* ================= HISTORY ================= */

function todayString() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function addHistory(text, result) {
    history.unshift({ date: todayString(), expression: text, result: fmtNum(result) });
    if (history.length > MAX_HISTORY) history.pop();
    renderHistory();
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        historyList.appendChild(el('div', 'history-empty', 'No history yet.'));
        return;
    }
    history.forEach(h => {
        const item = el('div', 'history-item');
        item.appendChild(el('div', 'h-date', h.date));
        item.appendChild(el('div', 'h-expr', showSymbols(h.expression) + ' ='));
        item.appendChild(el('div', 'h-result', h.result));
        item.addEventListener('click', () => {
            expr = h.result;
            justEvaluated = false;
            updateDisplay();
            showView('calc');
        });
        historyList.appendChild(item);
    });
}

/* ================= MEMORY ================= */

function updateMemoryIndicator() {
    memIndicator.textContent = memUsed ? 'M = ' + fmtNum(memory) : '';
}

function runMemory(action) {
    if (action === 'mc') {
        memory = 0;
        memUsed = false;
    } else if (action === 'mr') {
        appendText(fmtNum(memory));
        return;
    } else {
        const v = currentValue();
        memory = action === 'mplus' ? memory + v : memory - v;
        memUsed = true;
    }
    updateMemoryIndicator();
}

/* ================= VIEWS ================= */

function showView(name) {
    calcView.classList.toggle('hidden', name !== 'calc');
    historyView.classList.toggle('show', name === 'history');
    exchangeView.classList.toggle('show', name === 'exchange');
    btnHistory.classList.toggle('active', name === 'history');
    btnExchange.classList.toggle('active', name === 'exchange');
    if (name === 'history') renderHistory();
    if (name === 'exchange') {
        if (!fxRates) loadRates();
        convertFx();
    }
}

/* ================= COUNTRY → CURRENCY DATA ================= */

const COUNTRY_CURRENCIES = [
    'Afghanistan:AFN','Albania:ALL','Algeria:DZD','Andorra:EUR','Angola:AOA','Antigua and Barbuda:XCD',
    'Argentina:ARS','Armenia:AMD','Australia:AUD','Austria:EUR','Azerbaijan:AZN','Bahamas:BSD',
    'Bahrain:BHD','Bangladesh:BDT','Barbados:BBD','Belarus:BYN','Belgium:EUR','Belize:BZD',
    'Benin:XOF','Bhutan:BTN','Bolivia:BOB','Bosnia and Herzegovina:BAM','Botswana:BWP','Brazil:BRL',
    'Brunei:BND','Bulgaria:BGN','Burkina Faso:XOF','Burundi:BIF','Cabo Verde:CVE','Cambodia:KHR',
    'Cameroon:XAF','Canada:CAD','Central African Republic:XAF','Chad:XAF','Chile:CLP','China:CNY',
    'Colombia:COP','Comoros:KMF','Congo:XAF','Costa Rica:CRC','Croatia:EUR','Cuba:CUP','Cyprus:EUR',
    'Czechia:CZK','Denmark:DKK','Djibouti:DJF','Dominica:XCD','Dominican Republic:DOP','Ecuador:USD',
    'Egypt:EGP','El Salvador:USD','Equatorial Guinea:XAF','Eritrea:ERN','Estonia:EUR','Eswatini:SZL',
    'Ethiopia:ETB','Fiji:FJD','Finland:EUR','France:EUR','Gabon:XAF','Gambia:GMD','Georgia:GEL',
    'Germany:EUR','Ghana:GHS','Greece:EUR','Grenada:XCD','Guatemala:GTQ','Guinea:GNF',
    'Guinea-Bissau:XOF','Guyana:GYD','Haiti:HTG','Honduras:HNL','Hungary:HUF','Iceland:ISK',
    'India:INR','Indonesia:IDR','Iran:IRR','Iraq:IQD','Ireland:EUR','Israel:ILS','Italy:EUR',
    'Ivory Coast:XOF','Jamaica:JMD','Japan:JPY','Jordan:JOD','Kazakhstan:KZT','Kenya:KES',
    'Kiribati:AUD','Kuwait:KWD','Kyrgyzstan:KGS','Laos:LAK','Latvia:EUR','Lebanon:LBP','Lesotho:LSL',
    'Liberia:LRD','Libya:LYD','Liechtenstein:CHF','Lithuania:EUR','Luxembourg:EUR','Madagascar:MGA',
    'Malawi:MWK','Malaysia:MYR','Maldives:MVR','Mali:XOF','Malta:EUR','Marshall Islands:USD',
    'Mauritania:MRU','Mauritius:MUR','Mexico:MXN','Micronesia:USD','Moldova:MDL','Monaco:EUR',
    'Mongolia:MNT','Montenegro:EUR','Morocco:MAD','Mozambique:MZN','Myanmar:MMK','Namibia:NAD',
    'Nauru:AUD','Nepal:NPR','Netherlands:EUR','New Zealand:NZD','Nicaragua:NIO','Niger:XOF',
    'Nigeria:NGN','North Korea:KPW','North Macedonia:MKD','Norway:NOK','Oman:OMR','Pakistan:PKR',
    'Palau:USD','Panama:PAB','Papua New Guinea:PGK','Paraguay:PYG','Peru:PEN','Philippines:PHP',
    'Poland:PLN','Portugal:EUR','Qatar:QAR','Romania:RON','Russia:RUB','Rwanda:RWF',
    'Saint Kitts and Nevis:XCD','Saint Lucia:XCD','Saint Vincent and the Grenadines:XCD','Samoa:WST',
    'San Marino:EUR','Sao Tome and Principe:STN','Saudi Arabia:SAR','Senegal:XOF','Serbia:RSD',
    'Seychelles:SCR','Sierra Leone:SLE','Singapore:SGD','Slovakia:EUR','Slovenia:EUR',
    'Solomon Islands:SBD','Somalia:SOS','South Africa:ZAR','South Korea:KRW','South Sudan:SSP',
    'Spain:EUR','Sri Lanka:LKR','Sudan:SDG','Suriname:SRD','Sweden:SEK','Switzerland:CHF',
    'Syria:SYP','Taiwan:TWD','Tajikistan:TJS','Tanzania:TZS','Thailand:THB','Timor-Leste:USD',
    'Togo:XOF','Tonga:TOP','Trinidad and Tobago:TTD','Tunisia:TND','Turkey:TRY','Turkmenistan:TMT',
    'Tuvalu:AUD','Uganda:UGX','Ukraine:UAH','United Arab Emirates:AED','United Kingdom:GBP',
    'United States:USD','Uruguay:UYU','Uzbekistan:UZS','Vanuatu:VUV','Vatican City:EUR',
    'Venezuela:VES','Vietnam:VND','Yemen:YER','Zambia:ZMW','Zimbabwe:ZWL'
];

const COUNTRY_LIST = COUNTRY_CURRENCIES
    .map(pair => {
        const [country, code] = pair.split(':');
        return { country, code };
    })
    .sort((a, b) => a.country.localeCompare(b.country));

function codeOf(countryName) {
    const item = COUNTRY_LIST.find(c => c.country === countryName);
    return item ? item.code : null;
}

/* ================= LIVE CURRENCY EXCHANGE ================= */

const FX_PRIMARY = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
const FX_BACKUP  = 'https://open.er-api.com/v6/latest/USD';
const FX_REFRESH_MS = 60 * 1000;

const fxStatus = document.getElementById('fxStatus');
const fxAmount = document.getElementById('fxAmount');
const fxFrom = document.getElementById('fxFrom');
const fxTo = document.getElementById('fxTo');
const fxResult = document.getElementById('fxResult');
const fxRate = document.getElementById('fxRate');
const fxChange = document.getElementById('fxChange');
const fxUpdated = document.getElementById('fxUpdated');

let fxRates = null;
let fxPrevRates = null;
let fxSourceDate = null;
let fxLastChecked = null;

const fxSel = { from: 'United States', to: 'India' };

const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' });

function currencyName(code) {
    try {
        return currencyNames.of(code) || code;
    } catch (e) {
        return code;
    }
}

function setStatus(text, kind) {
    fxStatus.textContent = text;
    fxStatus.className = 'fx-status' + (kind ? ' ' + kind : '');
}

function normalizePrimary(data) {
    const raw = data.usd;
    if (!raw) throw new Error('Unexpected data from primary feed');
    const rates = { USD: 1 };
    Object.keys(raw).forEach(code => {
        const upper = code.toUpperCase();
        if (upper.length === 3 && typeof raw[code] === 'number' && currencyName(upper) !== upper) {
            rates[upper] = raw[code];
        }
    });
    return { rates, date: data.date ? new Date(data.date) : new Date() };
}

function normalizeBackup(data) {
    if (data.result !== 'success' || !data.rates) throw new Error('Unexpected data from backup feed');
    return { rates: data.rates, date: new Date(data.time_last_update_unix * 1000) };
}

async function fetchJson(url, normalize) {
    const res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('Server returned ' + res.status);
    return normalize(await res.json());
}

function fillCountryLists() {
    const available = COUNTRY_LIST.filter(c => fxRates[c.code]);

    [fxFrom, fxTo].forEach(select => {
        select.innerHTML = '';
        available.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.country;
            opt.textContent = `${c.country} — ${c.code} (${currencyName(c.code)})`;
            select.appendChild(opt);
        });
    });

    syncSelects();
}

function syncSelects() {
    fxFrom.value = fxSel.from;
    fxTo.value = fxSel.to;
}

async function loadRates() {
    if (!fxRates) setStatus('Loading live rates…', '');

    let result = null;
    let sourceName = '';
    try {
        result = await fetchJson(FX_PRIMARY, normalizePrimary);
        sourceName = 'primary feed';
    } catch (e1) {
        try {
            result = await fetchJson(FX_BACKUP, normalizeBackup);
            sourceName = 'backup feed';
        } catch (e2) {
            result = null;
        }
    }

    if (result) {
        fxPrevRates = fxRates;
        fxRates = result.rates;
        fxSourceDate = result.date;
        fxLastChecked = new Date();

        if (fxFrom.options.length === 0) fillCountryLists();

        setStatus(`Live rates loaded (${sourceName}). Refreshes every minute.`, 'ok');
    } else if (fxRates) {
        setStatus('Could not refresh right now. Showing the last rates loaded.', 'err');
    } else {
        setStatus('Could not load rates. Check your internet connection, then press Refresh.', 'err');
    }

    updateMeta();
    convertFx();
}

function updateMeta() {
    if (!fxSourceDate) {
        fxUpdated.textContent = '';
        return;
    }
    fxUpdated.textContent =
        `Source: ${fxSourceDate.toLocaleDateString()} · Checked: ${fxLastChecked.toLocaleTimeString()}`;
}

function fmtMoney(n) {
    if (!Number.isFinite(n)) return '—';
    const digits = Math.abs(n) >= 1 ? 2 : 6;
    return n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: digits });
}

function fmtRate(n) {
    if (!Number.isFinite(n)) return '—';
    return n.toLocaleString('en', { maximumSignificantDigits: 6 });
}

function pairRate(rates, from, to) {
    if (!rates || !rates[from] || !rates[to]) return NaN;
    return rates[to] / rates[from];
}

function convertFx() {
    const fromCode = codeOf(fxSel.from);
    const toCode = codeOf(fxSel.to);

    if (!fxRates || !fromCode || !toCode) {
        fxResult.textContent = '—';
        fxRate.textContent = 'Waiting for live rates…';
        fxChange.textContent = '';
        return;
    }

    const amount = parseFloat(fxAmount.value);
    const oneUnit = pairRate(fxRates, fromCode, toCode);

    fxResult.textContent = isNaN(amount)
        ? '—'
        : `${fmtMoney(amount)} ${fromCode} = ${fmtMoney(amount * oneUnit)} ${toCode}`;
    fxRate.textContent = `1 ${fromCode} (${fxSel.from}) = ${fmtRate(oneUnit)} ${toCode} (${fxSel.to})`;

    const before = pairRate(fxPrevRates, fromCode, toCode);
    if (!Number.isFinite(before) || before === oneUnit) {
        fxChange.textContent = 'No change since last check';
        fxChange.className = 'fx-change same';
    } else {
        const pct = ((oneUnit - before) / before) * 100;
        const up = oneUnit > before;
        fxChange.textContent = `${up ? '▲' : '▼'} ${up ? 'Up' : 'Down'} ${Math.abs(pct).toFixed(4)}% since last check`;
        fxChange.className = 'fx-change ' + (up ? 'up' : 'down');
    }
}

function swapCountries() {
    const tmp = fxSel.from;
    fxSel.from = fxSel.to;
    fxSel.to = tmp;
    syncSelects();
    convertFx();
}

fxFrom.addEventListener('change', () => { fxSel.from = fxFrom.value; convertFx(); });
fxTo.addEventListener('change', () => { fxSel.to = fxTo.value; convertFx(); });

fxAmount.addEventListener('input', convertFx);
document.getElementById('fxSwap').addEventListener('click', swapCountries);
document.getElementById('fxRefresh').addEventListener('click', loadRates);

setInterval(loadRates, FX_REFRESH_MS);

/* ================= ACTIONS ================= */

function setMode(scientific) {
    sciOn = scientific;
    sciPad.classList.toggle('hidden', !sciOn);
    btnSci.classList.toggle('active', sciOn);
    btnBasic.classList.toggle('active', !sciOn);
}

function toggleFraction() {
    fracOn = !fracOn;
    btnFrac.textContent = 'Fraction: ' + (fracOn ? 'ON' : 'OFF');
    btnFrac.classList.toggle('active', fracOn);
    updateDisplay();
}

function toggleSecond() {
    secondOn = !secondOn;
    secondBtn.classList.toggle('active', secondOn);
    document.querySelectorAll('[data-alt]').forEach(b => {
        b.textContent = secondOn ? b.dataset.altLabel : b.dataset.label;
    });
}

function runAction(name) {
    switch (name) {
        case 'ac':      clearAll(); break;
        case 'back':    backspace(); break;
        case 'sign':    toggleSign(); break;
        case 'equals':  calculate(); break;
        case 'rand':    appendText(fmtNum(Math.random())); break;
        case 'rad':
            angleMode = angleMode === 'rad' ? 'deg' : 'rad';
            angleBtn.textContent = angleMode === 'rad' ? 'Rad' : 'Deg';
            break;
        case 'second':  toggleSecond(); break;
        case 'mc':
        case 'mplus':
        case 'mminus':
        case 'mr':      runMemory(name); break;
    }
}

/* ================= EVENTS ================= */

calcView.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;

    clearError();

    if (btn.dataset.action) {
        runAction(btn.dataset.action);
    } else if (btn.dataset.op) {
        appendOperator(btn.dataset.op);
    } else if (btn.dataset.insert !== undefined) {
        const text = secondOn && btn.dataset.alt ? btn.dataset.alt : btn.dataset.insert;
        appendText(text);
    }

    if (secondOn && btn.dataset.action !== 'second') toggleSecond();
    updateDisplay();
});

btnBasic.addEventListener('click', () => setMode(false));
btnSci.addEventListener('click', () => setMode(true));
btnFrac.addEventListener('click', toggleFraction);
btnHistory.addEventListener('click', () => showView(historyView.classList.contains('show') ? 'calc' : 'history'));
btnExchange.addEventListener('click', () => showView(exchangeView.classList.contains('show') ? 'calc' : 'exchange'));
document.getElementById('historyBack').addEventListener('click', () => showView('calc'));
document.getElementById('exchangeBack').addEventListener('click', () => showView('calc'));
document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    history.length = 0;
    renderHistory();
});
document.getElementById('useDisplayBtn').addEventListener('click', () => {
    fxAmount.value = fmtNum(currentValue());
    convertFx();
});

document.addEventListener('keydown', event => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT') return;
    if (calcView.classList.contains('hidden')) return;
    const key = event.key;

    clearError();

    if (/^\d$/.test(key) || key === '.') {
        appendText(key);
    } else if (key === ',') {
        appendText('.');
    } else if (['+', '-', '*', '/', '^'].includes(key)) {
        if (key === '/') event.preventDefault();
        appendOperator(key);
    } else if (['%', '!', '(', ')'].includes(key)) {
        appendText(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        backspace();
    } else if (key === 'Escape') {
        clearAll();
    }
    updateDisplay();
});

/* ================= START ================= */
setMode(false);
updateDisplay();
updateMemoryIndicator();
renderHistory();
>>>>>>> bcfc47757954cefc210ecde4773e8f532afe4800
loadRates();