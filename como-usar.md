# Productora de Seguros - Manual de Usuario

Sistema de gestión integral para la administración de pólizas de seguros, clientes, aseguradoras y siniestros.

---

## Requisitos Previos

- Node.js 18+ instalado
- Base de datos Neon PostgreSQL configurada

---

## Instalación y Configuración

### 1. Configurar la base de datos

1. Crear cuenta en [neon.tech](https://neon.tech)
2. Crear un nuevo proyecto PostgreSQL
3. Copiar la cadena de conexión del proyecto
4. Editar el archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="postgresql://usuario:contraseña@ep-xxx-xxx-xxx.neon.tech/seguros?sslmode=require"
```

### 2. Aplicar migraciones

```bash
cd seguros-productora
npx prisma migrate dev --name init
```

Esto creará todas las tablas en la base de datos.

### 3. Iniciar el servidor

```bash
npm run dev
```

El sistema estará disponible en `http://localhost:3000`

---

## Navegación

El menú lateral (sidebar) contiene todos los módulos del sistema:

| Módulo | Descripción |
|--------|-------------|
| **Dashboard** | Vista general del sistema |
| **Clientes** | Gestión de asegurados |
| **Aseguradoras** | Compañías de seguros asociadas |
| **Pólizas** | Contratos de seguro activos |
| **Bienes** | Elementos asegurados (autos, viviendas) |
| **Pagos** | Control de cobros y pagos |
| **Siniestros** | Reclamos y eventos |

---

## Módulos

### Clientes

Registra los asegurados (personas físicas o jurídicas).

**Campos:**
- Tipo: Física o Jurídica
- DNI/CUIT: Número de identificación
- Nombre (para personas físicas) o Razón Social (para empresas)
- Teléfono, Email, Dirección
- Observaciones adicionales

**Acciones:**
- **Nuevo Cliente**: Botón "Nuevo Cliente" → Completar formulario → Crear
- **Editar**: Click en "Editar" en la fila correspondiente
- **Eliminar**: Click en "Eliminar" (confirma antes de borrar)

---

### Aseguradoras

Compañías de seguros con las que trabaja la productora.

**Campos:**
- Nombre de la empresa
- Teléfono de contacto
- Email
- Nombre del contacto comercial

---

### Pólizas

El núcleo del sistema. Cada póliza está vinculada a un cliente y una aseguradora.

**Campos:**
- Número de Póliza (identificador único)
- Cliente (selección de la lista)
- Aseguradora (selección de la lista)
- Tipo de seguro: auto, hogar, vida, comercial, accidentes, otro
- Fecha de inicio y fecha de fin
- Suma asegurada (monto máximo de cobertura)
- Prima (costo del seguro)
- Estado: activa, vencida, cancelada

---

### Bienes Asegurados

Elementos específicos asegurados dentro de una póliza.

**Campos:**
- Póliza asociada
- Tipo: auto, vivienda, moto, bicicleta, comercio, equipo, otro
- Descripción (detalles adicionales)
- Identificador (patente del auto, dirección de la vivienda, etc.)

> **Ejemplo:** Si tenés una póliza de auto, el bien sería "Toyota Hilux - Patent ABC123"

---

### Pagos

Control de cobros realizados o pendientes.

**Campos:**
- Póliza asociada
- Fecha de pago
- Monto
- Medio de pago: efectivo, transferencia, tarjeta, cheque, otro
- Estado: pendiente, pagado, vencido

---

### Siniestros

Reclamos o eventos ocurridos relacionados a pólizas.

**Campos:**
- Póliza asociada
- Fecha del evento
- Tipo: robo, choque, incendio, inundación, granizo, otro
- Descripción del hecho
- Estado: en proceso, aprobado, rechazado
- Monto reclamado (lo que pide el cliente)
- Monto pagado (lo que se le terminó pagando)

---

## Estados de los Registros

### Pólizas
| Estado | Significado |
|--------|-------------|
| Activa | Póliza vigente, cobertura disponible |
| Vencida | Póliza expirada sin renovar |
| Cancelada | Póliza terminada anticipadamente |

### Pagos
| Estado | Significado |
|--------|-------------|
| Pendiente | Pago no realizado |
| Pagado | Pago confirmado |
| Vencido | Pago no realizado en término |

### Siniestros
| Estado | Significado |
|--------|-------------|
| En proceso | Reclamo en evaluación |
| Aprobado | Reclamo validado, se paga |
| Rechazado | Reclamo denegado |

---

## Tecnologías Utilizadas

| Componente | Tecnología |
|------------|------------|
| Frontend | Next.js 16 (App Router) |
| UI Components | shadcn/ui + Tailwind CSS |
| Backend | API Routes (Next.js) |
| Base de datos | PostgreSQL (Neon) |
| ORM | Prisma 7 |
| Fuentes | Geist (Next.js) |

---

## Estructura de la Base de Datos

```
Cliente ─────┬──── Póliza ─────┬──── Bien
             │                 │
             │                 ├──── Pago
             │                 │
             │                 └──── Siniestro
             │
             └──── Aseguradora
```

Cada póliza pertenece a un cliente y una aseguradora, y puede tener múltiples bienes, pagos y siniestros.

---

## Notas Importantes

- Los cambios se guardan automáticamente al confirmar los formularios
- Las listas muestran los registros más recientes primero
- Los diálogos de creación/edición se cierran automáticamente tras guardar
- Las notificaciones toast confirman el éxito de cada operación