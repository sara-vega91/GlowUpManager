const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Glow Up Manager API',
            version: '1.0.0',
            description: 'Documentacion API del backend de Glow Up Manager'
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor local'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                LoginBody: {
                    type: 'object',
                    required: ['email', 'contrasenia'],
                    properties: {
                        email: { type: 'string', example: 'ana@mail.com' },
                        contrasenia: { type: 'string', example: '123456' }
                    }
                },
                RegistroBody: {
                    type: 'object',
                    required: ['nombre', 'apellidos', 'email', 'contrasenia'],
                    properties: {
                        nombre: { type: 'string', example: 'Ana' },
                        apellidos: { type: 'string', example: 'Lopez' },
                        email: { type: 'string', example: 'ana@mail.com' },
                        contrasenia: { type: 'string', example: '123456' },
                        telefono: { type: 'string', example: '600123123' },
                        fecha_nacimiento: { type: 'string', example: '1998-03-20' },
                        patologia: { type: 'string', example: 'ninguna' }
                    }
                },
                CrearCitaBody: {
                    type: 'object',
                    required: ['fecha', 'hora', 'servicio_id', 'profesional_id'],
                    properties: {
                        fecha: { type: 'string', example: '2026-04-10' },
                        hora: { type: 'string', example: '10:30' },
                        nota: { type: 'string', example: 'Primera visita' },
                        servicio_id: { type: 'integer', example: 1 },
                        profesional_id: { type: 'integer', example: 2 }
                    }
                },
                ActualizarCitaBody: {
                    type: 'object',
                    required: ['fecha', 'hora', 'nota', 'estado'],
                    properties: {
                        fecha: { type: 'string', example: '2026-04-15' },
                        hora: { type: 'string', example: '12:00' },
                        nota: { type: 'string', example: 'Cambio de hora' },
                        estado: {
                            type: 'string',
                            enum: ['pendiente', 'completada', 'cancelada', 'confirmada', 'confirmado', 'cancelado'],
                            example: 'pendiente'
                        }
                    }
                }
            }
        },
        paths: {
            '/': {
                get: {
                    summary: 'Health check',
                    responses: {
                        200: {
                            description: 'Servidor activo'
                        }
                    }
                }
            },
            '/usuarios': {
                get: {
                    summary: 'Listar usuarios',
                    responses: {
                        200: { description: 'Listado de usuarios' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/usuarios/registro': {
                post: {
                    summary: 'Registrar usuario',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/RegistroBody' }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Usuario creado' },
                        400: { description: 'Datos invalidos' },
                        409: { description: 'Email ya registrado' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/usuarios/login': {
                post: {
                    summary: 'Login usuario',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/LoginBody' }
                            }
                        }
                    },
                    responses: {
                        200: { description: 'Login correcto, devuelve token' },
                        400: { description: 'Falta email o contrasenia' },
                        401: { description: 'Credenciales invalidas' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/servicios': {
                get: {
                    summary: 'Listar servicios',
                    responses: {
                        200: { description: 'Listado de servicios' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/profesionales': {
                get: {
                    summary: 'Listar profesionales',
                    responses: {
                        200: { description: 'Listado de profesionales' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/citas': {
                get: {
                    summary: 'Listar citas del usuario autenticado',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'Listado de citas' },
                        401: { description: 'No autorizado' },
                        500: { description: 'Error de servidor' }
                    }
                },
                post: {
                    summary: 'Crear cita',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/CrearCitaBody' }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Cita creada' },
                        400: { description: 'Datos invalidos' },
                        401: { description: 'No autorizado' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/citas/my': {
                get: {
                    summary: 'Alias de /citas',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'Listado de citas' },
                        401: { description: 'No autorizado' },
                        500: { description: 'Error de servidor' }
                    }
                }
            },
            '/citas/{id}': {
                get: {
                    summary: 'Obtener cita por id',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: { type: 'integer' }
                        }
                    ],
                    responses: {
                        200: { description: 'Cita encontrada' },
                        400: { description: 'Id invalido' },
                        401: { description: 'No autorizado' },
                        404: { description: 'No encontrada' },
                        500: { description: 'Error de servidor' }
                    }
                },
                put: {
                    summary: 'Actualizar cita',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: { type: 'integer' }
                        }
                    ],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ActualizarCitaBody' }
                            }
                        }
                    },
                    responses: {
                        200: { description: 'Cita actualizada' },
                        400: { description: 'Datos invalidos' },
                        401: { description: 'No autorizado' },
                        404: { description: 'No encontrada' },
                        500: { description: 'Error de servidor' }
                    }
                },
                delete: {
                    summary: 'Eliminar cita',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: { type: 'integer' }
                        }
                    ],
                    responses: {
                        200: { description: 'Cita eliminada' },
                        400: { description: 'Id invalido' },
                        401: { description: 'No autorizado' },
                        403: { description: 'Sin permiso' },
                        404: { description: 'No encontrada' },
                        500: { description: 'Error de servidor' }
                    }
                }
            }
        }
    },
    apis: []
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = {
    swaggerUi,
    swaggerSpec
};
