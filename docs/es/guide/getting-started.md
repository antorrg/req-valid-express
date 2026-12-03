# Comenzar

`req-valid-express` no admite campos opcionales implícitos. Todo campo esperado debe estar definido explícitamente en el esquema de validación; si se necesita un campo opcional, deberá incluir un valor `default`.

La librería construye un objeto nuevo en base al `schema` declarado, descartando cualquier propiedad que no haya sido definida. Los datos resultantes corresponden exactamente, en nombre y tipo, a lo definido en el esquema.

Si un campo requerido no está presente (o llega como `null`/`undefined`) y no tiene `default`, se lanzará un error. Si tiene un valor por defecto declarado en el esquema, dicho valor será asignado automáticamente.

Esta librería puede utilizarse en proyectos que utilicen **CommonJS**, **ESM** (ECMAScript Modules) o **TypeScript**.

## Instalación

::: tip
Para instalar la librería ejecuta el siguiente comando:
:::

```bash
npm install req-valid-express
```

o con pnpm:

```bash
pnpm add req-valid-express
```

Una vez realizada la instalación, se recomienda crear los esquemas de validación con la herramienta interactiva provista por la librería para evitar errores de sintaxis (ver la sección [CLI](/es/guide/cli)).

## Uso

### En Express

```ts
import { Validator } from "req-valid-express";
```

o en CommonJS:

```js
const { Validator } = require("req-valid-express");
```

### En Node.js (Electron, Next.js, WebSockets, scripts)

```ts
import { NodeValidator } from "req-valid-express";
```

o en CommonJS:

```js
const { NodeValidator } = require("req-valid-express");
```

### Tipo `Schema` en TypeScript

```ts
import type { Schema } from "req-valid-express";
```

Los métodos y sus respectivos usos se detallan en las secciones de [Validator (Express)](/es/guide/validation-express) y [NodeValidator](/es/guide/validation-node).
