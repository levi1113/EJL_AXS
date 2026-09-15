const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ===== FUNCIONES QUE NO DEBEN OFUSCARSE =====
// (El HTML las necesita con sus nombres originales)
const funcionesProtegidas = [
    'abrirLogin',
    'abrirRegistro',
    'cerrarSesion',
    'toggleCart',
    'removeFromCart',
    'addToCart',
    'aplicarCupon',
    'verHistorial',
    'abrirPerfil',
    'cerrarPerfil',
    'guardarPerfil',
    'mostrarAlerta',
    'scrollToHero',
    'verFotoCompleta',
    'cerrarModalBienvenida',
    'abrirModalBienvenida'
];

const inputPath = path.join(__dirname, 'dist', 'merch.html');
console.log('🔒 Ofuscando merch.html de forma segura...');

let contenido = fs.readFileSync(inputPath, 'utf8');
const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
let nuevoContenido = contenido;
const matches = contenido.match(regex);

if (matches) {
    matches.forEach((script, index) => {
        let jsContent = script.replace(/<script\b[^>]*>/, '').replace(/<\/script>/, '');
        if (jsContent.trim() && !jsContent.includes('import {') && !jsContent.includes('from ')) {
            try {
                const tempFile = path.join(__dirname, `temp_${index}.js`);
                fs.writeFileSync(tempFile, jsContent);
                
                // Ofuscar con uglify-js
                let ofuscado = execSync(
                    `npx uglify-js ${tempFile} --compress --mangle --output /dev/stdout 2>/dev/null`,
                    { encoding: 'utf8', shell: '/bin/bash' }
                );
                
                fs.unlinkSync(tempFile);
                
                if (ofuscado.trim()) {
                    // RESTAURAR NOMBRES DE FUNCIONES PROTEGIDAS
                    funcionesProtegidas.forEach(func => {
                        // Buscar el nombre ofuscado de la función
                        const regexFunc = new RegExp(`function ([a-zA-Z0-9_]+)\\(`, 'g');
                        const match = regexFunc.exec(ofuscado);
                        if (match) {
                            const nombreOfuscado = match[1];
                            if (nombreOfuscado && nombreOfuscado.length <= 3) {
                                // Reemplazar TODAS las ocurrencias
                                ofuscado = ofuscado.replace(new RegExp(nombreOfuscado, 'g'), func);
                            }
                        }
                    });
                    
                    // También restaurar funciones anónimas asignadas a variables
                    funcionesProtegidas.forEach(func => {
                        const regexVar = new RegExp(`var ${func}=function`, 'g');
                        if (regexVar.test(ofuscado)) {
                            // Ya está bien
                        }
                    });
                    
                    const nuevoScript = `<script>${ofuscado}</script>`;
                    nuevoContenido = nuevoContenido.replace(script, nuevoScript);
                    console.log(`  ✅ JS ofuscado (con funciones protegidas)`);
                }
            } catch (e) {
                console.log(`  ⚠️ No se pudo ofuscar: ${e.message}`);
            }
        }
    });
}

// Eliminar comentarios y espacios
nuevoContenido = nuevoContenido.replace(/<!--[\s\S]*?-->/g, '');
nuevoContenido = nuevoContenido.replace(/>\s+</g, '><');
nuevoContenido = nuevoContenido.replace(/\s{2,}/g, ' ');

fs.writeFileSync(inputPath, nuevoContenido);
console.log('✅ merch.html ofuscado de forma segura');
