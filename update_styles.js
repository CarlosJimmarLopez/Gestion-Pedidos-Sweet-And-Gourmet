const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

// 1. Add :root and dark mode to the top (lines 1-13)
const newTop = `/* General Body Styles */
:root {
    --bg-gradient-top: #ffd1dc;
    --bg-gradient-bot: #F5F5DC;
    --text-color: #2b2b2b;
    --card-bg: rgba(255, 255, 255, 0.9);
    --header-bg: rgba(255, 192, 203, 0.95);
    --primary-color: #E91E63;
    --btn-primary-bg: #5D4037;
    --btn-primary-hover: #4E342E;
    --border-color: #eee;
    --input-bg: #f8f8f8;
    --input-focus: #fff;
    --shadow-sm: 0 4px 12px rgba(0,0,0,0.05);
    --shadow-md: 0 8px 24px rgba(0,0,0,0.1);
}

body.dark-mode {
    --bg-gradient-top: #2c1e22;
    --bg-gradient-bot: #1a1a1a;
    --text-color: #f1f1f1;
    --card-bg: rgba(35, 35, 35, 0.95);
    --header-bg: rgba(45, 30, 35, 0.95);
    --primary-color: #F48FB1;
    --btn-primary-bg: #4E342E;
    --btn-primary-hover: #6D4C41;
    --border-color: #444;
    --input-bg: #2a2a2a;
    --input-focus: #333;
    --shadow-sm: 0 4px 12px rgba(0,0,0,0.3);
    --shadow-md: 0 8px 24px rgba(0,0,0,0.5);
}

body {
    font-family: 'Outfit', sans-serif;
    margin: 0;
    background: linear-gradient(to bottom, var(--bg-gradient-top), var(--bg-gradient-bot));
    color: var(--text-color);
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    transition: background 0.4s ease, color 0.4s ease;
}
`;

css = css.replace(/body\s*{\s*[\s\S]*?min-height:\s*100vh;\s*}/, newTop);

// 2. Replace colors with variables
css = css.replace(/#FFC0CB/g, 'var(--header-bg)');
css = css.replace(/#fff\b/g, 'var(--card-bg)');
css = css.replace(/#ffffff\b/g, 'var(--card-bg)');
css = css.replace(/background-color:\s*#fff;/g, 'background-color: var(--card-bg);');
css = css.replace(/color:\s*#000000;/g, 'color: var(--text-color);');
css = css.replace(/color:\s*#333;/g, 'color: var(--text-color);');
css = css.replace(/color:\s*#555;/g, 'color: var(--text-color);');
css = css.replace(/border-bottom:\s*1px solid #eee;/g, 'border-bottom: 1px solid var(--border-color);');
css = css.replace(/border:\s*1px solid #ccc;/g, 'border: 1px solid var(--border-color);');
css = css.replace(/box-shadow:\s*0 4px 12px rgba\(0,0,0,0\.05\);/g, 'box-shadow: var(--shadow-sm);');
css = css.replace(/box-shadow:\s*0 5px 15px rgba\(0,0,0,0\.3\);/g, 'box-shadow: var(--shadow-md);');
css = css.replace(/background-color:\s*#f8f8f8;/g, 'background-color: var(--input-bg);');

// 3. Add styles for select, category filter, theme toggle, and toasts.

const additionalStyles = `

/* Novedades Premium */
.category-filter-container {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem;
}

.category-filter-container label {
    font-weight: 600;
    font-size: 1.1rem;
}

.premium-select {
    padding: 0.7rem 1rem;
    font-size: 1rem;
    border-radius: 10px;
    border: 1px solid var(--border-color);
    background-color: var(--input-bg);
    color: var(--text-color);
    min-width: 250px;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: var(--shadow-sm);
}

.premium-select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(233, 30, 99, 0.2);
}

/* Theme Toggle Button */
.floating-theme-btn {
    position: fixed;
    bottom: 25px;
    left: 25px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: var(--card-bg);
    color: var(--text-color);
    border: 2px solid var(--border-color);
    font-size: 1.5rem;
    cursor: pointer;
    box-shadow: var(--shadow-md);
    z-index: 9999;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: transform 0.3s ease, background-color 0.3s ease;
}

.floating-theme-btn:hover {
    transform: scale(1.1);
}

/* Toasts */
#toast-container {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.toast {
    background-color: var(--card-bg);
    color: var(--text-color);
    border-left: 4px solid var(--primary-color);
    padding: 1rem 1.5rem;
    border-radius: 6px;
    box-shadow: var(--shadow-md);
    min-width: 250px;
    font-weight: 500;
    animation: slideInRight 0.4s ease forwards, fadeOut 0.4s ease 3s forwards;
    transform: translateX(120%);
}

.toast.success { border-left-color: #28a745; }
.toast.error { border-left-color: #dc3545; }
.toast.info { border-left-color: #17a2b8; }

@keyframes slideInRight {
    to { transform: translateX(0); }
}

@keyframes fadeOut {
    to { opacity: 0; visibility: hidden; }
}

/* Update Modal BG for dark mode compatibility */
.modal-overlay {
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(3px); /* premium feel */
}

/* Improve header for blurred effect */
header {
    backdrop-filter: blur(10px);
}

/* Estilo para los botones +/- de cantidad y sus contenedores */
.qty-control {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.5rem;
}

.qty-btn {
    width: 30px;
    height: 30px;
    border-radius: 5px;
    border: 1px solid var(--border-color);
    background-color: var(--input-bg);
    color: var(--text-color);
    font-size: 1.2rem;
    font-weight: bold;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s;
}

.qty-btn:hover {
    background-color: var(--border-color);
}
`;

css += additionalStyles;

fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css modificado.');
