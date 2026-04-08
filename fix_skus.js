const fs = require('fs');
const files = ['data/fabrica.js', 'data/tienda.js', 'data/cocina.js'];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let allSkus = new Set();
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/sku:\s*'([^']+)'/g, (match, sku) => {
    let finalSku = sku;
    let counter = 2;
    while (allSkus.has(finalSku)) {
       finalSku = sku + '-' + counter;
       counter++;
    }
    allSkus.add(finalSku);
    return "sku: '" + finalSku + "'";
  });
  
  fs.writeFileSync(file, content);
}
console.log('Fixed duplications.');
