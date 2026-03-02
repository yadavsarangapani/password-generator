const output = document.getElementById('passwordOutput');
const copyBtn = document.getElementById('copyBtn');
const generateBtn = document.getElementById('generateBtn');
const slider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const passCard = document.querySelector('.password-card');
const toast = document.getElementById('toast');

const optUpper = document.getElementById('optUpper');
const optLower = document.getElementById('optLower');
const optNumbers = document.getElementById('optNumbers');
const optSymbols = document.getElementById('optSymbols');

const CHARS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// Crypto-secure random
function rand(max) {
    return crypto.getRandomValues(new Uint32Array(1))[0] % max;
}

// Fisher-Yates shuffle
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = rand(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Generate
function generate() {
    const len = +slider.value;
    const pools = [];
    if (optUpper.checked) pools.push(CHARS.upper);
    if (optLower.checked) pools.push(CHARS.lower);
    if (optNumbers.checked) pools.push(CHARS.numbers);
    if (optSymbols.checked) pools.push(CHARS.symbols);

    if (!pools.length) { showToast('Pick at least one type'); return; }

    // Guarantee one from each selected pool
    const chars = pools.map(p => p[rand(p.length)]);
    const all = pools.join('');
    for (let i = chars.length; i < len; i++) chars.push(all[rand(all.length)]);

    output.value = shuffle(chars).join('');
    updateStrength(output.value);
}

// Strength
function updateStrength(pw) {
    passCard.classList.remove('s-weak', 's-fair', 's-good', 's-strong');
    if (!pw) { strengthText.textContent = '—'; return; }

    let s = 0;
    if (pw.length >= 8) s++;
    if (pw.length >= 16) s++;
    if (/[a-z]/.test(pw)) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^a-zA-Z0-9]/.test(pw)) s++;

    const levels = [
        [2, 'weak', 'Weak'],
        [4, 'fair', 'Fair'],
        [5, 'good', 'Good'],
        [6, 'strong', 'Strong']
    ];

    for (const [min, cls, label] of levels) {
        if (s <= min || cls === 'strong') {
            passCard.classList.add('s-' + cls);
            strengthText.textContent = label;
            break;
        }
    }
}

// Copy
async function copy() {
    if (!output.value || output.value === 'Click Generate') {
        showToast('Generate a password first'); return;
    }
    try {
        await navigator.clipboard.writeText(output.value);
        showToast('Copied! 🔐');
    } catch {
        output.select();
        document.execCommand('copy');
        showToast('Copied!');
    }
}

// Toast
let tt;
function showToast(msg) {
    clearTimeout(tt);
    toast.textContent = msg;
    toast.classList.add('show');
    tt = setTimeout(() => toast.classList.remove('show'), 2000);
}

// Slider track fill
function updateSlider() {
    const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.background = `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`;
    lengthValue.textContent = slider.value;
}

// Events
generateBtn.addEventListener('click', generate);
copyBtn.addEventListener('click', copy);
slider.addEventListener('input', updateSlider);

updateSlider();
