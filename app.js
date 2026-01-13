// Matrix Effect Background
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const characters = "01";
const fontSize = 16;
const columns = canvas.width / fontSize;
const drops = Array(Math.floor(columns)).fill(1);

function drawMatrix() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#00f3ff";
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
        const text = characters[Math.floor(Math.random() * characters.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}
setInterval(drawMatrix, 50);

// Cyber Clock Logic
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('de-DE', { hour12: false });
    const dateStr = now.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

    document.getElementById('clock-time').textContent = timeStr;
    document.getElementById('clock-date').textContent = dateStr;
}
setInterval(updateClock, 1000);
updateClock();

// Terminal Logging
const terminal = document.getElementById('terminal-output');
function log(msg) {
    const entry = document.createElement('p');
    entry.className = "log-entry";
    entry.textContent = `> ${msg}`;
    terminal.appendChild(entry);
    if (terminal.children.length > 4) terminal.removeChild(terminal.children[0]);
}

// Data Persistence (LocalStorage)
let shoppingList = JSON.parse(localStorage.getItem('cyber-shop-list-v2')) || [];
const medCheck = document.getElementById('med-check');

// Med Check logic
medCheck.checked = (localStorage.getItem('med-taken-today') === new Date().toLocaleDateString());
medCheck.addEventListener('change', () => {
    if (medCheck.checked) {
        localStorage.setItem('med-taken-today', new Date().toLocaleDateString());
        log("Medication logged for today.");
    } else {
        localStorage.removeItem('med-taken-today');
        log("Medication log cleared.");
    }
});

// Shopping List Logic
const shopListContainer = document.getElementById('shopping-list-container');
const shopInput = document.getElementById('shop-input');
const shopCategory = document.getElementById('shop-category');
const addBtn = document.getElementById('add-shop-btn');

function renderShoppingList() {
    shopListContainer.innerHTML = '';

    // Grouping by category
    const grouped = shoppingList.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
    }, {});

    for (const category in grouped) {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'category-group';

        const title = document.createElement('div');
        title.className = 'category-title';
        title.textContent = category;
        groupDiv.appendChild(title);

        const ul = document.createElement('ul');
        ul.style.listStyle = 'none';
        ul.style.padding = '0';

        grouped[category].forEach((item) => {
            const li = document.createElement('li');
            li.className = 'shopping-item';
            li.innerHTML = `
                <span>${item.name}</span>
                <button class="delete-btn" onclick="deleteItem('${item.id}')">X</button>
            `;
            ul.appendChild(li);
        });

        groupDiv.appendChild(ul);
        shopListContainer.appendChild(groupDiv);
    }
    localStorage.setItem('cyber-shop-list-v2', JSON.stringify(shoppingList));
}

window.deleteItem = (id) => {
    shoppingList = shoppingList.filter(item => item.id !== id);
    renderShoppingList();
    log("Item removed from disk.");
};

addBtn.addEventListener('click', () => {
    const val = shopInput.value.trim();
    const cat = shopCategory.value;
    if (val) {
        shoppingList.push({
            id: Date.now().toString(),
            name: val,
            category: cat
        });
        shopInput.value = '';
        renderShoppingList();
        log(`Added to ${cat}: ${val}`);
    }
});

// "Enter" key for adding items
shopInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addBtn.click();
});

// Clear All
document.getElementById('clear-all-btn').addEventListener('click', () => {
    if (confirm("Wipe all local records?")) {
        localStorage.clear();
        shoppingList = [];
        medCheck.checked = false;
        renderShoppingList();
        log("MEMORY WIPED.");
    }
});

// Initial Render
renderShoppingList();
log("Life Tracker (Categorized) online.");
