# ZonaCómic Admin

Panel de administración de ZonaCómic, una tienda de cómics de demostración que corre en local. Desde aquí se administra el catálogo y se atienden los pedidos que llegan de la tienda.

## Qué se puede hacer

- **Productos**: en pestañas separadas, lo que hay en existencia, lo pendiente de pedir a la distribuidora y lo pedido que está por llegar. Buscar, crear, editar, activar o desactivar y eliminar cómics y mercancía. Cada producto tiene una o más variantes (portadas o ejemplares usados) con su precio, stock, condición e imágenes.
- **Importar catálogo**: traer de Lunar lo que cierra en un rango de fechas FOC, elegir qué vender y agregarlo a la tienda con precio, portadas y fechas. La importación de PRH está pendiente.
- **Clientes**: dar de alta a quien pide por WhatsApp, administrar las series que sigue, registrar sus pagos en efectivo o transferencia y marcarlo como de confianza para que pague al recoger.
- **Pedir a la distribuidora** y **Recibir**: ver cuántas copias pedir y quién falta por pagar, cambiar hasta cuándo reservan los clientes en cada cierre, hacer el pedido, descargarlo en CSV y registrar lo que llega.
- **Entregar**: la caja de cada cliente, para entregar en tienda o enviar con guía, cobrar lo apartado y avisar por WhatsApp.
- **Preventas**: las importadas se venden sin cupo hasta su fecha límite para clientes. En las que se crean a mano, el stock de sus variantes es el cupo.
- **Ajustes**: tipo de cambio, redondeo, fecha límite para clientes en días antes del FOC y descuento de pull list.
- **Creadores** y **Editoriales**: crear, editar y eliminar.
- **Pedidos de clientes**: filtrar por estado, ver el detalle, marcar como enviado o entregado, cancelar con motivo y marcar como hechos los reembolsos de OXXO, efectivo y transferencia, que se devuelven a mano.

Solo entran cuentas con rol de administrador. La API vuelve a comprobar el rol en cada petición.

## Requisitos

- Node.js 20 o posterior
- pnpm
- La API (`comic-store-api`) configurada
- El proyecto de Supabase que usa la API

## Configuración

```bash
pnpm install
cp .env.example .env.local
```

| Variable | Valor |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de la API, `http://localhost:3001` |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anon/publishable. Nunca la service role: esta clave llega al navegador |

La cuenta de administrador es un usuario de Supabase con `role: "ADMIN"` en `app_metadata`. La API incluye un script para asignar ese rol; después hay que cerrar sesión y volver a entrar.

## Arranque

1. La API, en el puerto 3001.
2. El panel:

```bash
pnpm dev
```

Queda en [http://localhost:3002](http://localhost:3002). La tienda (`comic-shop-store`) usa el puerto 3000 y puede estar abierta al mismo tiempo.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo en el puerto 3002 |
| `pnpm build` | Compila para producción |
| `pnpm start` | Sirve lo compilado en el puerto 3002 |
| `pnpm lint` | Revisa el código con ESLint |
| `pnpm exec tsc --noEmit` | Revisa los tipos |

Las variables `NEXT_PUBLIC_*` quedan fijas al compilar: si cambian, hay que repetir `pnpm build`.

## Tecnología

Next.js 15 (App Router), React 19, TypeScript, TanStack Query, React Hook Form con Zod, Axios, Supabase Auth, Tailwind CSS 4 y SCSS.
