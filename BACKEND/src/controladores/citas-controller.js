
/* Controlador que gestiona el CRUD de citas */

const db = require('../config/database');
const Cita = require('../modelos/citas');

const esFechaValida = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
const esHoraValida = (value) => /^\d{2}:\d{2}(:\d{2})?$/.test(String(value || ''));
const esNumeroPositivo = (value) => !Number.isNaN(Number(value)) && Number(value) > 0;
const normalizarEstado = (value) => {
    const estado = String(value || '').trim().toLowerCase();
    if (estado === 'confirmada' || estado === 'confirmado') return 'completada';
    if (estado === 'cancelado') return 'cancelada';
    return estado;
};
const esEstadoValido = (value) => ['pendiente', 'completada', 'cancelada'].includes(String(value || '').toLowerCase());
const esFechaHoraActualOFutura = (fecha, hora) => {
    const horaNormalizada = String(hora).length === 5 ? `${hora}:00` : hora;
    const fechaHoraCita = new Date(`${fecha}T${horaNormalizada}`);

    // Si por algún motivo la fecha/hora no puede parsearse, lo tratamos como inválido.
    if (Number.isNaN(fechaHoraCita.getTime())) return false;

    return fechaHoraCita >= new Date();
};

// OBTENER EL HISTORIAL DE UN USUARIO AUTENTICADO
// El usuario solo ve sus propias citas.
exports.getCitas  = (req, res) => {
    
    // req.user.id viene del JWT verificado en authMiddleware.
    // Si esta función se ejecuta, significa el token es válido y pertenece a un usuario.
    const userId = req.user.id; 

    // Consulta SQL: SELECT todas las citas del usuario.
    const query = `SELECT * FROM citas WHERE usuario_id = ? ORDER BY fecha DESC, hora DESC`;

    //Ejecuta la consulta
    db.query(query, [userId], (err, results) => {
        if(err) return res.status(500).json(err); // Error de la DB
        res.json(results); //Lista de citas
    });
};

// OBTENER UNA CITA ESPECÍFICA POR SU ID
// El acceso se valida por AMBAS: solo el propietario puede ver su cita.
exports.getCitaId = (req, res) => {

    // cita_id viene de URL: GET /citas/:id
    const citaId = req.params.id;

    // Validación temprana: rechaza IDs inválidas antes de tocar BD.
    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    // usuario_id viene del JWT verificado en authMiddleware.
    const userId = req.user.id;

    // RELACIÓN: WHERE cita_id = ? AND usuario_id = ?
    // Ambas condiciones deben cumplirse:
    // 1. La cita existe (cita_id es válido).
    // 2. La cita pertenece a este usuario (usuario_id coincide).
    // Si cualquiera falla, la cita no aparece en resultados (privacidad).
    const query = `SELECT * FROM citas WHERE cita_id = ? AND usuario_id = ?`;

    db.query(query, [citaId, userId], (err, results) => {
        if(err) return res.status(500).json(err);

        // results.length === 0 puede significar:
        // a) Cita no existe en la BD.
        // b) Cita existe pero usuario_id no coincide (no es el propietario).
        // En ambos casos, responder 404 es correcto: desde el punto de vista del cliente,
        // la cita no existe o no tiene permiso de acceso.
        if(results.length === 0)
            return res.status(404).json({message: "Cita no encontrada"});

        // Si pasa las dos validaciones (ID + usuario), devuelve la cita completa.
        res.json(results[0]);
    });             
};

// CREAR CITA NUEVA
exports.crearCita = (req, res) => {

    //id del usuario autenticado
    const userId = req.user.id;

    
    // El backend obtiene el precio real solo desde tabla servicios
  
    const body = req.body || {};
    const { fecha, hora, nota, servicio_id, profesional_id } = body;

    //Validaciones
    if (!fecha || !hora || !servicio_id || !profesional_id) {
        return res.status(400).json({ message: 'Faltan campos obligatorios' });
    }

    if (!esFechaValida(fecha)) {
        return res.status(400).json({ message: 'Formato de fecha inválido (YYYY-MM-DD)' });
    }

    if (!esHoraValida(hora)) {
        return res.status(400).json({ message: 'Formato de hora inválido ' });
    }

    // Evita reservar citas en una fecha/hora ya pasada.
    if (!esFechaHoraActualOFutura(fecha, hora)) {
        return res.status(400).json({ message: 'No se puede crear una cita en fecha/hora pasada' });
    }

    if (!esNumeroPositivo(servicio_id) || !esNumeroPositivo(profesional_id)) {
        return res.status(400).json({ message: 'servicio_id y profesional_id no son correctos' });
    }


    // Consultamos la tabla servicios para obtener datos oficiales.
    // Lo que extraemos:
    //   - precio: El REAL del servicio
    //   - profesional_id: El profesional que oficialmente ofrece este servicio.
    const datosServicioQuery = `SELECT precio, profesional_id FROM servicios WHERE servicio_id = ? LIMIT 1`;

    db.query(datosServicioQuery, [servicio_id], (errorServicio, servicioRows) => {
        if (errorServicio) return res.status(500).json(errorServicio);

        // Si no existe el servicio, no podemos crear la cita.
        if (!servicioRows || servicioRows.length === 0) {
            return res.status(400).json({ message: 'El servicio indicado no existe' });
        }

        // cada servicio está asignado a un profesional específico en la BD.
        // El cliente envía profesional_id. Validamos que coincida con el oficial del servicio.
        // Esto PREVIENE reservas incoherentes
        const profesionalDelServicio = Number(servicioRows[0].profesional_id);
        if (profesionalDelServicio !== Number(profesional_id)) {
            return res.status(400).json({ message: 'El profesional no corresponde al servicio seleccionado' });
        }

        const precioServicio = Number(servicioRows[0].precio);


        // Construimos el objeto Cita con datos validados:
        // - userId: del JWT (usuario autenticado).
        // - servicio_id: del cliente, pero ya validado que existe.
        // - profesional_id: del cliente, pero ya validado que coincide con el servicio.
        // - precio: REAL, obtenido de servicios, no del cliente.
        const nuevaCita = new Cita(
            null, // cita_id 
            userId,  // usuario_id: el dueño de esta cita
            fecha,
            hora,
            nota,
            servicio_id,
            profesional_id,
            'pendiente',
            precioServicio  
        );

// 4) INSERT con RELACIONES establecidas:
        // - usuario_id → usuarios (propietario de la cita).
        // - servicio_id → servicios (servicio reservado).
        // - profesional_id → profesionales (vía relación con servicio).
        // - precio → el real de servicios (inmutable desde cliente).
        const query =
            `INSERT INTO citas (usuario_id, fecha, hora, nota, servicio_id, profesional_id, estado, precio)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

        db.query(
            query,
            [
                nuevaCita.usuario_id,
                nuevaCita.fecha,
                nuevaCita.hora,
                nuevaCita.nota,
                nuevaCita.servicio_id,
                nuevaCita.profesional_id,
                nuevaCita.estado,
                nuevaCita.precio
            ],
            (err, result) => {
                if (err) return res.status(500).json(err);
                return res.status(201).json({
                    message: 'Cita creada correctamente',
                    citaId: result.insertId
                });
            }
        );
    });
    };

// MODIFICAR UNA CITA   

// Solo el propietario puede modificar su cita.
exports.modificarCita = (req, res) => {

    // cita_id viene de URL: PUT /citas/:id
    const citaId = req.params.id;
    // usuario_id viene del JWT (usuario autenticado).
    const userId = req.user.id;
    const body = req.body || {};
    const { fecha, hora, nota, estado } = body;
    const estadoNormalizado = normalizarEstado(estado);

    if (!body || Object.keys(body).length === 0) {
        return res.status(400).json({
            message: 'Body vacío. Envía JSON o x-www-form-urlencoded con fecha, hora, nota y estado'
        });
    }

    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    if (!fecha || !hora || !nota || !estado) {
        return res.status(400).json({
            message: 'Faltan campos obligatorios para actualizar',
            requeridos: ['fecha', 'hora', 'nota', 'estado']
        });
    }

    if (!esEstadoValido(estadoNormalizado)) {
        return res.status(400).json({ message: 'Estado inválido. Usa: pendiente, completada o cancelada' });
    }

    if (!esFechaValida(fecha)) {
        return res.status(400).json({ message: 'Formato de fecha inválido (YYYY-MM-DD)' });
    }

    if (!esHoraValida(hora)) {
        return res.status(400).json({ message: 'Formato de hora inválido (HH:mm o HH:mm:ss)' });
    }

    // También bloqueamos mover una cita a una fecha/hora pasada.
    if (!esFechaHoraActualOFutura(fecha, hora)) {
        return res.status(400).json({ message: 'No se puede actualizar una cita a fecha/hora pasada' });
    }

// UPDATE con condiciones de SEGURIDAD:
    // WHERE cita_id = ? AND usuario_id = ?
    // Si la cita no existe O no pertenece al usuario, NO se actualiza nada.
    const query = 
        `UPDATE citas SET fecha = ?, hora = ?,  nota = ?, estado = ?
        WHERE cita_id = ? AND usuario_id = ?`;
        
    db.query(query, [
        fecha,
        hora,
        nota,
        estadoNormalizado,
        citaId,
        userId
    ], (err, result) => {
        if(err) {
            return res.status(500).json({
                message: 'Error al actualizar la cita',
                detail: err.sqlMessage || err.message
            });
        }
        if(result.affectedRows === 0)
            return res.status(400).json ({message: 'Cita no encontrada'});
        res.json({message: 'Cita actualizada'});
    });
};

// ELIMINAR CITA
// Solo el propietario puede cancelar su cita.
exports.eliminarCita = (req, res) => {

    // cita_id viene de URL: DELETE /citas/:id
    const citaId = req.params.id;
    // usuario_id viene del JWT (usuario autenticado).
    const userId = req.user.id;

    // Validación temprana: rechaza ID inválida antes de tocar BD.
    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    // Primero comprobamos si la cita existe, para poder diferenciar:
    // - 404: la cita no existe
    // - 403: existe, pero pertenece a otro usuario
    const existeQuery = 'SELECT cita_id, usuario_id FROM citas WHERE cita_id = ? LIMIT 1';

    db.query(existeQuery, [citaId], (errExiste, rowsExiste) => {
        if (errExiste) return res.status(500).json(errExiste);

        if (!rowsExiste || rowsExiste.length === 0) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }

        if (Number(rowsExiste[0].usuario_id) !== Number(userId)) {
            return res.status(403).json({ message: 'No puedes eliminar una cita de otro usuario' });
        }

        const query = `
            DELETE FROM citas
            WHERE cita_id = ? AND usuario_id = ?`;

        db.query(query, [citaId, userId], (err, result) => {
            if(err) return res.status(500).json(err);
            if(result.affectedRows === 0)
                return res.status(404).json({message: 'Cita no encontrada'});

            res.json({message: 'Cita eliminada correctamente'});
        });
    });
};


