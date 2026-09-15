const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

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

console.log('🔒 Ofuscando TODOS los archivos...\n');

archivos.forEach(archivo => {
    try {
        const inputPath = path.join(__dirname, 'dist', archivo);
        if (!fs.existsSync(inputPath)) {
            console.log(`⚠️ ${archivo} no existe en dist/`);
            return;
        }
        
        console.log(`📄 Procesando: ${archivo}`);
        let contenido = fs.readFileSync(inputPath, 'utf8');
        const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
        let nuevoContenido = contenido;
        const matches = contenido.match(regex);
        
        if (matches) {
            matches.forEach((script, index) => {
                const jsContent = script.replace(/<script\b[^>]*>/, '').replace(/<\/script>/, '');
                if (jsContent.trim() && !jsContent.includes('import {') && !jsContent.includes('from ')) {
                    try {
                        const tempFile = path.join(__dirname, `temp_${index}.js`);
                        fs.writeFileSync(tempFile, jsContent);
                        const ofuscado = execSync(
                            `javascript-obfuscator ${tempFile} --output ${tempFile}.out 2>/dev/null`,
                            { encoding: 'utf8', shell: '/bin/bash' }
                        );
                        const ofuscadoContent = fs.readFileSync(`${tempFile}.out`, 'utf8');
                        fs.unlinkSync(tempFile);
                        fs.unlinkSync(`${tempFile}.out`);
                        const nuevoScript = `<script>${ofuscadoContent}</script>`;
                        nuevoContenido = nuevoContenido.replace(script, nuevoScript);
                        console.log(`  ✅ JS ofuscado en ${archivo}`);
                    } catch (e) {
                        console.log(`  ⚠️ No se pudo ofuscar JS en ${archivo}: ${e.message}`);
                    }
                }
            });
        }
        
        nuevoContenido = nuevoContenido.replace(/<!--[\s\S]*?-->/g, '');
        nuevoContenido = nuevoContenido.replace(/>\s+</g, '><');
        nuevoContenido = nuevoContenido.replace(/\s{2,}/g, ' ');
        
        fs.writeFileSync(inputPath, nuevoContenido);
        console.log(`✅ Completado: ${archivo}\n`);
    } catch (error) {
        console.error(`❌ Error en ${archivo}:`, error.message);
    }
});

console.log('🎉 ¡Ofuscación completada!');
