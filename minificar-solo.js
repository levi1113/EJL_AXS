const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, 'dist', 'merch.html');
console.log('🔧 Minificando merch.html...');

let contenido = fs.readFileSync(inputPath, 'utf8');
contenido = contenido.replace(/<!--[\s\S]*?-->/g, '');
contenido = contenido.replace(/\/\/.*$/gm, '');
contenido = contenido.replace(/\/\*[\s\S]*?\*\//g, '');
contenido = contenido.replace(/>\s+</g, '><');
contenido = contenido.replace(/\s{2,}/g, ' ');
contenido = contenido.replace(/\s*=\s*/g, '=');
contenido = contenido.replace(/\s*:\s*/g, ':');

fs.writeFileSync(inputPath, contenido);
console.log('✅ merch.html minificado');
