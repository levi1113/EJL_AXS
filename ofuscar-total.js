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

console.log('🔒 Ofuscando archivos...');

archivos.forEach(archivo => {
    try {
        const inputPath = path.join(__dirname, 'dist', archivo);
        if (!fs.existsSync(inputPath)) {
            console.log(`⚠️ ${archivo} no existe en dist/`);
            return;
        }
        
        let contenido = fs.readFileSync(inputPath, 'utf8');
        const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
        let nuevoContenido = contenido;
        const scripts = contenido.match(regex);
        
        if (scripts) {
            scripts.forEach(script => {
                const jsContent = script.replace(/<script\b[^>]*>/, '').replace(/<\/script>/, '');
                if (jsContent.trim() && !jsContent.includes('import {') && !jsContent.includes('from ')) {
                    try {
                        const ofuscado = execSync(`javascript-obfuscator --output /dev/stdout`, {
                            input: jsContent,
                            encoding: 'utf8',
                            shell: '/bin/bash'
                        });
                        const nuevoScript = `<script>${ofuscado}</script>`;
                        nuevoContenido = nuevoContenido.replace(script, nuevoScript);
                        console.log(`  ✅ JS ofuscado en ${archivo}`);
                    } catch (e) {
                        console.log(`  ⚠️ No se pudo ofuscar JS en ${archivo}`);
                    }
                }
            });
        }
        
        fs.writeFileSync(inputPath, nuevoContenido);
        console.log(`✅ Procesado: ${archivo}`);
    } catch (error) {
        console.error(`❌ Error en ${archivo}:`, error.message);
    }
});

console.log('🎉 ¡Ofuscación completada!');
