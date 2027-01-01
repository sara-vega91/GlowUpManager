
/* CRUD de citas */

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

    // Si la fecha/hora no es valida, devolvemos false.
    if (Number.isNaN(fechaHoraCita.getTime())) return false;

    return fechaHoraCita >= new Date();
};

const normalizarHoraParaDate = (hora) => {
    const valor = String(hora || '').trim();
    if (!valor) return null;
    if (valor.length === 5) return `${valor}:00`;
    return valor;
};

const normalizarFechaParaDate = (fecha) => {
    if (!fecha) return null;

    // Si MySQL devuelve DATE como objeto Date, lo pasamos a YYYY-MM-DD local.
    if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        return `${anio}-${mes}-${dia}`;
    }

    const valor = String(fecha).trim();
    if (!valor) return null;

    // Si viene en formato ISO datetime, nos quedamos solo con la fecha.
    if (valor.includes('T')) return valor.split('T')[0];
    if (valor.includes(' ')) return valor.split(' ')[0];

    return valor;
};

// Validar que el usuario no tenga otra cita en la misma fecha/hora (solapamiento)
const validarSolapamientoCitas = (db, userId, fecha, hora, citaIdExcluir, servicioId, callback) => {
    const horaNormalizada = String(hora).length === 5 ? `${hora}:00` : hora;
    
    let query = `
        SELECT cita_id FROM citas
        WHERE (usuario_id = ?
            OR profesional_id = (SELECT profesional_id FROM servicios WHERE servicio_id = ?))
        AND fecha = ?
        AND hora = ?
        AND estado != 'cancelada'`;
    
    const params = [userId, servicioId, fecha, horaNormalizada];
    
    // Si estamos editando, excluir la cita actual
    if (citaIdExcluir) {
        query += ` AND cita_id != ?`;
        params.push(citaIdExcluir);
    }
    
    query += ` LIMIT 1`;
    
    db.query(query, params, (err, results) => {
        if (err) {
            return callback(err, null);
        }
        
        if (results && results.length > 0) {
            return callback(null, { solapamiento: true });
        }
        
        return callback(null, { solapamiento: false });
    });
};

// En cada carga de citas, si la cita ya paso y no esta cancelada, se cambia automaticamente a completada.
const esCitaVencidaNoCancelada = (cita) => {
    const estado = String(cita.estado || '').trim().toLowerCase();
    if (estado === 'cancelada' || estado === 'completada') return false;

    const fechaNormalizada = normalizarFechaParaDate(cita.fecha);
    const horaNormalizada = normalizarHoraParaDate(cita.hora);
    if (!fechaNormalizada || !horaNormalizada) return false;

    const fechaHoraCita = new Date(`${fechaNormalizada}T${horaNormalizada}`);
    if (Number.isNaN(fechaHoraCita.getTime())) return false;

    const ahora = new Date();
    const vencida = fechaHoraCita < ahora;

    return vencida;
};

const actualizarVencidasEnResultados = (userId, citas, callback) => {
    const idsVencidas = citas
        .filter(esCitaVencidaNoCancelada)
        .map((cita) => Number(cita.cita_id));

    if (idsVencidas.length === 0) return callback(null, citas);

    const updateQuery = `
        UPDATE citas
        SET estado = 'completada'
        WHERE usuario_id = ?
        AND cita_id IN (?)`;

    db.query(updateQuery, [userId, idsVencidas], (err) => {
        if (err) return callback(err);

        const idsSet = new Set(idsVencidas);
        const citasActualizadas = citas.map((cita) => {
            if (idsSet.has(Number(cita.cita_id))) {
                return { ...cita, estado: 'completada' };
            }
            return cita;
        });

        return callback(null, citasActualizadas);
    });
};

// DEVUELVE LA LISTA DE CITAS
exports.getCitas  = (req, res) => {
    const userId = req.user.id; 

    // Consulta de citas del usuario.
    const query = `SELECT * FROM citas WHERE usuario_id = ? ORDER BY fecha DESC, hora DESC`;
    db.query(query, [userId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error interno del servidor' });

        actualizarVencidasEnResultados(userId, results, (errUpdate, resultsActualizados) => {
            if (errUpdate) return res.status(500).json({ message: 'Error interno del servidor' });
            return res.json(resultsActualizados);
        });
    });
};

//  DEVUELVE UNA CITA CONCRETA DEL USUARIO QUE YA EXISTE
exports.getCitaId = (req, res) => {

    const citaId = req.params.id;

    // Validacion basica del id.
    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    const userId = req.user.id;

    // Solo busca la cita si pertenece al usuario.
    const query = `SELECT * FROM citas WHERE cita_id = ? AND usuario_id = ?`;

    db.query(query, [citaId, userId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error interno del servidor' });
        if (results.length === 0) return res.status(404).json({message: 'Cita no encontrada'});

        const cita = results[0];
        if (!esCitaVencidaNoCancelada(cita)) {
            return res.json(cita);
        }

        const updateQuery = `
            UPDATE citas
            SET estado = 'completada'
            WHERE cita_id = ? AND usuario_id = ?`;

        db.query(updateQuery, [citaId, userId], (errUpdate) => {
            if (errUpdate) return res.status(500).json({ message: 'Error interno del servidor' });
            return res.json({ ...cita, estado: 'completada' });
        });
    });
};

// CREA UNA NUEVA CITA
const crearCitaDelServicio = (res, userId, fecha, hora, nota, servicio_id, profesional_id) => {
    const datosServicioQuery = `SELECT precio, profesional_id FROM servicios WHERE servicio_id = ? LIMIT 1`;

    db.query(datosServicioQuery, [servicio_id], (errorServicio, servicioRows) => {
        if (errorServicio) return res.status(500).json({ message: 'Error interno del servidor' });

        if (!servicioRows || servicioRows.length === 0) {
            return res.status(400).json({ message: 'El servicio indicado no existe' });
        }

        const profesionalDelServicio = Number(servicioRows[0].profesional_id);
        if (profesionalDelServicio !== Number(profesional_id)) {
            return res.status(400).json({ message: 'El profesional no corresponde al servicio seleccionado' });
        }

        const precioServicio = Number(servicioRows[0].precio);
        const nuevaCita = new Cita(
            null,
            userId,
            fecha,
            hora,
            nota,
            servicio_id,
            profesional_id,
            'pendiente',
            precioServicio
        );

        const query = `
            INSERT INTO citas (usuario_id, fecha, hora, nota, servicio_id, profesional_id, estado, precio)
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
                if (err) return res.status(500).json({ message: 'Error interno del servidor' });
                return res.status(201).json({
                    message: 'Cita creada correctamente',
                    citaId: result.insertId
                });
            }
        );
    });
};

exports.crearCita = (req, res) => {
    const userId = req.user.id;
    const body = req.body || {};
    const { fecha, hora, nota, servicio_id, profesional_id } = body;

    if (!fecha || !hora || !servicio_id || !profesional_id) {
        return res.status(400).json({ message: 'Faltan campos obligatorios' });
    }

    if (!esFechaValida(fecha)) {
        return res.status(400).json({ message: 'Formato de fecha inválido (YYYY-MM-DD)' });
    }

    if (!esHoraValida(hora)) {
        return res.status(400).json({ message: 'Formato de hora inválido' });
    }

    if (!esFechaHoraActualOFutura(fecha, hora)) {
        return res.status(400).json({ message: 'No se puede crear una cita en fecha/hora pasada' });
    }

    if (!esNumeroPositivo(servicio_id) || !esNumeroPositivo(profesional_id)) {
        return res.status(400).json({ message: 'servicio_id y profesional_id no son correctos' });
    }

    validarSolapamientoCitas(db, userId, fecha, hora, null, servicio_id, (errSolapamiento, resultadoSolapamiento) => {
        if (errSolapamiento) {
            return res.status(500).json({ message: 'Error interno del servidor' });
        }

        if (resultadoSolapamiento.solapamiento) {
            return res.status(409).json({ message: 'Ese horario no está disponible' });
        }

        crearCitaDelServicio(res, userId, fecha, hora, nota, servicio_id, profesional_id);
    });
};

// ACTUALIZA UNA CITA
exports.modificarCita = (req, res) => {

    const citaId = req.params.id;
    const userId = req.user.id;
    const {fecha, hora, nota, estado, servicio_id } = req.body ||{};
    const estadoNormalizado = normalizarEstado(estado);

    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    if (!fecha || !hora || !estado) {
        return res.status(400).json({ message: 'Faltan campos: fecha, hora, estado' });
    }

    if (!esFechaValida(fecha)) {
        return res.status(400).json({ message: 'Formato de fecha inválido (YYYY-MM-DD)' });
    }

    if (!esHoraValida(hora)) {
        return res.status(400).json({ message: 'Formato de hora inválido (HH:mm o HH:mm:ss)' });
    }

    if (!esEstadoValido(estadoNormalizado)) {
        return res.status(400).json({ message: 'Estado inválido. Usa: pendiente, completada o cancelada' });
    }

    if (!esFechaHoraActualOFutura(fecha, hora)) {
        return res.status(400).json({ message: 'No se puede actualizar una cita a fecha/hora pasada' });
    }

    validarSolapamientoCitas(db, userId, fecha, hora, citaId, servicio_id || null, (errSolapamiento, resultadoSolapamiento) => {
        if (errSolapamiento) {
            return res.status(500).json({ message: 'Error interno del servidor' });
        }

        if (resultadoSolapamiento.solapamiento) {
            return res.status(409).json({ message: 'Ese horario no está disponible' });
        }

        // Si llega un servicio, se actualizan también su profesional y su precio
        const conServicio = esNumeroPositivo(servicio_id);
        const query = `
            UPDATE citas c
            ${conServicio ? 'JOIN servicios s ON s.servicio_id = ?' : ''}
            SET c.fecha = ?, c.hora = ?, c.nota = ?, c.estado = ?
            ${conServicio ? ', c.servicio_id = s.servicio_id, c.profesional_id = s.profesional_id, c.precio = s.precio' : ''}
            WHERE c.cita_id = ? AND c.usuario_id = ? AND c.estado = 'pendiente'`;
        const parametros = [fecha, hora, nota || null, estadoNormalizado, citaId, userId];
        if (conServicio) parametros.unshift(servicio_id);

        db.query(query, parametros, (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Error al actualizar la cita' });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Cita no encontrada' });
            }

            res.json({ message: 'Cita actualizada' });
        });
    });
};

// ELIMINA UNA CITA DE USUARIO  
exports.eliminarCita = (req, res) => {

    const citaId = req.params.id;
    const userId = req.user.id;

    // Validacion basica del id.
    if (!esNumeroPositivo(citaId)) {
        return res.status(400).json({ message: 'Id de cita inválido' });
    }

    // Primero comprueba existencia y propietario.
    const existeQuery = 'SELECT cita_id, usuario_id FROM citas WHERE cita_id = ? LIMIT 1';

    db.query(existeQuery, [citaId], (errExiste, rowsExiste) => {
        if (errExiste) return res.status(500).json({ message: 'Error interno del servidor' });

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
            if(err) return res.status(500).json({ message: 'Error interno del servidor' });
            if(result.affectedRows === 0)
                return res.status(404).json({message: 'Cita no encontrada'});

            res.json({message: 'Cita eliminada correctamente'});
        });
    });
};


