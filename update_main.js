const fs = require('fs');

let mainJs = fs.readFileSync('main.js', 'utf8');

// 1. Replace categoryTabs with categorySelect & add new elements
mainJs = mainJs.replace(
    /const categoryTabs = document.getElementById\('category-tabs'\);/,
    `const categorySelect = document.getElementById('category-select');
        const themeToggle = document.getElementById('theme-toggle');
        const toastContainer = document.getElementById('toast-container');`
);

// 2. Add Toasts, Dark Mode, and LocalStorage functions right before showOrderScreen
const newFunctions = `
        // --- UTILIDADES ---
        function showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = \`toast \${type}\`;
            toast.textContent = message;
            toastContainer.appendChild(toast);
            
            setTimeout(() => {
                if (toastContainer.contains(toast)) {
                    toastContainer.removeChild(toast);
                }
            }, 3500);
        }

        // --- SISTEMA MODO OSCURO ---
        const currentTheme = localStorage.getItem('theme') || 'light';
        if (currentTheme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '☀️';
        }
        
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
                themeToggle.textContent = '☀️';
            } else {
                localStorage.setItem('theme', 'light');
                themeToggle.textContent = '🌙';
            }
        });

        // --- LOCAL STORAGE PEDIDOS ---
        function saveOrdersLocally() {
            if (currentLocation) {
                localStorage.setItem(\`orders_\${currentLocation}\`, JSON.stringify(currentOrders));
            }
        }

        function loadOrdersLocally() {
            if (currentLocation) {
                const saved = localStorage.getItem(\`orders_\${currentLocation}\`);
                if (saved) {
                    try {
                        currentOrders = JSON.parse(saved);
                    } catch (e) {
                         console.error('Error parseando JSON de autoguardado', e);
                         currentOrders = [];
                    }
                }
            }
        }
`;

mainJs = mainJs.replace(/function showOrderScreen\(location\) \{/, newFunctions + '\n        function showOrderScreen(location) {');

// 3. Update alerts to toasts
mainJs = mainJs.replace(/alert\(\`No se encontró la ubicación "\$\{location\}"\.\`\);/g, 'showToast(`No se encontró la ubicación "${location}".`, "error");');
mainJs = mainJs.replace(/alert\('Por favor, completa un nombre y una cantidad válida\.'\);/g, 'showToast("Por favor, completa un nombre y una cantidad válida.", "error");');
mainJs = mainJs.replace(/alert\('No se pudo exportar el archivo\.'\);/g, 'showToast("No se pudo exportar el archivo.", "error");');
mainJs = mainJs.replace(/alert\('No hay pedidos para generar\.'\);/g, 'showToast("No hay pedidos para generar.", "error");');
mainJs = mainJs.replace(/alert\('Ocurrió un error en el arranque\. Por favor, abre la consola para más detalles\.'\);/g, 'showToast("Ocurrió un error inicializando.", "error");');

// 4. Update showOrderScreen to load local orders
mainJs = mainJs.replace(
    /currentOrders = \[\]; \/\/ Limpiar pedidos al cambiar de local/,
    `currentOrders = [];
            loadOrdersLocally(); // Cargar estado previo si existe`
);

mainJs = mainJs.replace(/renderCategoryTabs\(locationCategories\);/, 'renderCategorySelect(locationCategories);');
mainJs = mainJs.replace(
    /categoryTabs\.innerHTML = '';\s*productItems\.innerHTML = '<tr><td colspan="8">No hay categorías definidas\.<\/td><\/tr>';/,
    `categorySelect.innerHTML = '';
                productItems.innerHTML = '<tr><td colspan="8">No hay categorías definidas.</td></tr>';`
);

mainJs = mainJs.replace(/categoryTabs\.innerHTML = '';/g, "categorySelect.innerHTML = '';");

// 5. Replace renderCategoryTabs with renderCategorySelect
mainJs = mainJs.replace(
    /function renderCategoryTabs\(categories\) \{[\s\S]*?\}/,
    `function renderCategorySelect(categories) {
            categorySelect.innerHTML = '';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
                categorySelect.appendChild(option);
            });
        }`
);

// 6. Update selectCategory logic
mainJs = mainJs.replace(
    /document\.querySelectorAll\('\.category-tab'\)\.forEach\(tab => \{[\s\S]*?\}\);/,
    `categorySelect.value = category;`
);

// 7. Inject event listener for the new select
mainJs = mainJs.replace(
    /searchInput\.addEventListener\('input', displayProducts\);/,
    `searchInput.addEventListener('input', displayProducts);
        categorySelect.addEventListener('change', (e) => selectCategory(e.target.value));`
);

// 8. Auto-save triggers
mainJs = mainJs.replace(/updateOrderSummary\(\);\s*\}\s*function updateOrderSummary/m, `updateOrderSummary();\n            saveOrdersLocally();\n        }\n\n        function updateOrderSummary`);
mainJs = mainJs.replace(/displayProducts\(\);\s*updateOrderSummary\(\);\s*\}/m, `displayProducts(); \n            updateOrderSummary();\n            saveOrdersLocally();\n        }`);

// For handleNewProductSubmit saving
mainJs = mainJs.replace(/updateOrderSummary\(\);\s*selectCategory\(targetCategory\);/m, `updateOrderSummary();\n            saveOrdersLocally();\n            selectCategory(targetCategory);`);

// For confirmAndDownload clean order saving and toast success
mainJs = mainJs.replace(/currentOrders = \[\];\s*updateOrderSummary\(\);/, `currentOrders = [];\n                saveOrdersLocally();\n                updateOrderSummary();\n                showToast("Pedido Excel descargado correctamente.", "success");`);

fs.writeFileSync('main.js', mainJs, 'utf8');
console.log('main.js actualizado.');
