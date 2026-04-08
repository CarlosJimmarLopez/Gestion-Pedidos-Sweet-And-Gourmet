const fs = require('fs');
['data/fabrica.js', 'data/cocina.js', 'data/tienda.js'].forEach(f => {
    let c = fs.readFileSync(f, 'utf8');
    c = c.replace(/(sku:\s*'[^']+)(?:-2|-3|-4|-5|-6)'/g, "$1'");
    fs.writeFileSync(f, c);
    console.log(f + ' updated');
});
