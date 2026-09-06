const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ===== LISTA DE ARCHIVOS A OFUSCAR =====
const archivos = [
    'index.html',
    'merch.html',
    'producto.html',
    'nosotros.html',
    'ubicacion.html',
    'eventos.html',
    'galeria.html',
    'involucrate.html'
];

// ===== CREAR CARPETA DIST =====
if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist');
}

// ===== COPIAR IMÁGENES =====
console.log('📂 Copiando imágenes...');
execSync('cp -r IMAGES dist/', { stdio: 'inherit' });

// ===== MINIFICAR Y OFUSCAR CADA ARCHIVO =====
console.log('🔒 Procesando archivos...');
archivos.forEach(archivo => {
    try {
        const inputPath = path.join(__dirname, archivo);
        const outputPath = path.join(__dirname, 'dist', archivo);
        
        console.log(`📄 Procesando: ${archivo}`);
        
        // Leer el archivo original
        let contenido = fs.readFileSync(inputPath, 'utf8');
        
        // Minificar HTML
        try {
            const minificado = execSync(`html-minifier --collapse-whitespace --remove-comments --remove-optional-tags --remove-redundant-attributes --remove-script-type-attributes --remove-tag-whitespace --use-short-doctype --minify-css true --minify-js true "${inputPath}"`, {
                encoding: 'utf8'
            });
            contenido = minificado;
        } catch (e) {
            console.log(`⚠️ No se pudo minificar ${archivo}, usando original`);
        }
        
        fs.writeFileSync(outputPath, contenido);
        console.log(`✅ Procesado: ${archivo}`);
        
    } catch (error) {
        console.error(`❌ Error en ${archivo}:`, error.message);
    }
});

console.log('🎉 ¡Procesamiento completado!');
console.log('📂 Archivos en carpeta dist/');
