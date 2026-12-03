# Manejo de errores en Express

Cuando cualquier middleware de `Validator` detecta un dato faltante, un tipo inválido, una regla incumplida o un exceso de profundidad (`maxDepth`), genera un error HTTP mediante `ErrorHandlers.expressError` y lo propaga llamando a `next(err)`.

## Estructura del error

El error propagado es una instancia estándar de `Error` con la propiedad adicional `status` (por defecto `400` en errores de validación):

```ts
Error & { status: number }
```

- `err.message`: mensaje descriptivo indicando el motivo y la ruta del campo (por ejemplo, `"Missing field: email at email"`, `"Invalid integer value"`, `"Invalid Content-Type header"`).
- `err.status`: código de estado HTTP (`400` para fallos de validación).

## Error handler global en Express

Para capturar estos errores y responder de forma consistente, define un middleware de manejo de errores con 4 parámetros `(err, req, res, next)` al final de tu aplicación Express (después de todas las rutas):

```ts
import express, { Request, Response, NextFunction } from "express";

const app = express();
app.use(express.json());

// ... tus rutas con Validator.*

app.use(
  (
    err: Error & { status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    const status = err.status ?? 500;
    const message = err.message ?? "Internal server error";
    res.status(status).json({ error: message });
  }
);

app.listen(3000);
```

## Ejemplos de mensajes de error frecuentes

| Escenario | Status | Mensaje |
| :--- | :--- | :--- |
| Campo requerido ausente | `400` | `Missing field: <campo> at <ruta>` |
| Campo llega como `null` o `undefined` sin `default` | `400` | `Missing required field at <ruta>` |
| Entero inválido | `400` | `Invalid integer value` |
| Decimal inválido | `400` | `Invalid float value` |
| Booleano inválido | `400` | `Invalid boolean value` |
| Array esperado | `400` | `Expected array at <ruta>` |
| Objeto esperado | `400` | `Expected object at <ruta>` |
| Profundidad excedida | `400` | `Schema validation exceeded maximum depth at <ruta>` |
| Valor fuera de `QueryRule` | `400` | `Invalid value for '<campo>'. Received: '<valor>'. Allowed: ...` |
| Header `content-type` ausente o inválido | `400` | `Missing required header: content-type` / `Invalid Content-Type header` |
| `validateRegex` fallido | `400` | `Invalid <campo> format! <mensaje opcional>` |
| `paramId` ausente o inválido | `400` | `Missing <campo>` / `Invalid parameters` |

::: tip Entornos sin Express
Si usas `NodeValidator` fuera de Express (Next.js, Electron, WebSockets, etc.), los errores se lanzan con `throw` e incluyen un `err.code` tipado. Consulta [Manejo de errores en Node](/es/guide/errors-node).
:::
