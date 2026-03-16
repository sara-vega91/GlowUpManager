
/* Script para hashear las contraseñas que ya existían en texto plano en la base de datos */

const bcrypt = require('bcryptjs');
const connection = require('../src/config/database');

// Detecta hashes bcrypt
const esHashBcrypt = (valor) => /^\$2[aby]\$\d{2}\$/.test(valor || '');

async function migrar(){
    connection.query('SELECT usuario_id, contrasenia FROM usuarios', async (err, filas) => {
        if(err) {
            console.error('Error leyendo usuarios:', err.message);
            process.exit(1); 
        }
        console.log(`Usuarios encontrados:  ${filas.length}`);

        let migrados = 0;
        let omitidos = 0;

        try{
            for(const fila of filas){
                const {usuario_id, contrasenia} = fila;

                //Ya está hasheada o vacía: no tocar
                if(!contrasenia || esHashBcrypt(contrasenia)){
                    omitidos++;
                    continue;
                }

                const hash = await bcrypt.hash(contrasenia, 10);

                await new Promise((resolve, reject) => {
                    connection.query(
                        'UPDATE usuarios SET contrasenia = ? WHERE usuario_id = ?',
                        [hash, usuario_id],
                        (e) => ( e ? reject(e) : resolve())
                    );
                });

                migrados++;
                console.log(`Usuario ${usuario_id} migrado`);
            }

            console.log(`Fin migración. Migrados ${migrados}, omitidos ${omitidos}`);
            connection.end();
        } catch(e){
            console.error('Error durante la migración;', e.message);
            connection.end();
            process.exit(1);
        }
    });
}

migrar();