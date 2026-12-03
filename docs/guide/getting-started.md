# Getting Started

`req-valid-express` does not support implicit optional fields. Every expected field must be explicitly defined in the validation schema; if a field can be omitted, it must provide a `default` value.

The library builds a new object based on the declared `schema`, stripping any undeclared properties. The resulting data strictly matches the names and types defined in your schema.

If a required field is missing (or arrives as `null`/`undefined`) and has no `default`, an error is thrown. If a default value is defined in the schema, it is assigned automatically.

This library works seamlessly in **CommonJS**, **ESM** (ECMAScript Modules), and **TypeScript** projects.

## Installation

::: tip
To install the library, run the following command:
:::

```bash
npm install req-valid-express
```

or with pnpm:

```bash
pnpm add req-valid-express
```

Once installed, it is strongly recommended to generate validation schemas using the interactive CLI provided by the library to avoid syntax mistakes (see the [CLI](/guide/cli) section).

## Usage

### In Express

```ts
import { Validator } from "req-valid-express";
```

or in CommonJS:

```js
const { Validator } = require("req-valid-express");
```

### In Node.js (Electron, Next.js, WebSockets, scripts)

```ts
import { NodeValidator } from "req-valid-express";
```

or in CommonJS:

```js
const { NodeValidator } = require("req-valid-express");
```

### `Schema` type in TypeScript

```ts
import type { Schema } from "req-valid-express";
```

See [Validator (Express)](/guide/validation-express) and [NodeValidator](/guide/validation-node) for detailed method usage.
