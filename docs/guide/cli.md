# CLI

::: info Command Line Interface
Native Node.js interactive CLI (**zero external dependencies**).
:::

The library includes an interactive command-line tool that lets you build schemas step-by-step, reducing syntax errors and speeding up development.

## Running the CLI

Run it directly with `npx`:

```bash
npx validate-schema
```

or add a script to your `package.json`:

```json
{
  "scripts": {
    "gen:schema": "validate-schema",
    "start": "..."
  }
}
```

then run:

```bash
npm run gen:schema
```

## Interactive Flow

The terminal prompt looks like this:

<img src="../assets/capturaCLI1.png" alt="CLI Image" style="max-width: 100%;" />

When you run the command, it guides you step-by-step through:

1. **File location** (for example, `src/schemas`).
2. **Output format**:
   - **ESM** (`.mjs` with `export default ...`)
   - **CommonJS** (`.cjs` with `module.exports = ...`)
   - **TypeScript** (`.ts` with `import type { Schema } from "req-valid-express"`)
3. **File name** (without extension).
4. **Fields and attributes**: type (`string`, `int`, `float`, `boolean`, `object`, `array`), optional `default` value, and sanitizers for `string` fields (`trim`, `escape`, `lowercase`, `uppercase`).

![CLI Image](../assets/capturaCLI4.png)

---

## Generated TypeScript Example

```ts
import type { Schema } from "req-valid-express";

const usercreate: Schema = {
  email: {
    type: "string",
    sanitize: {
      trim: true,
      lowercase: true,
    },
  },
  password: {
    type: "string",
  },
  age: {
    type: "int",
    default: 18,
  },
};

export default usercreate;
```

In the following sections you will see how to use these schemas with [Validator (Express)](/guide/validation-express) and [NodeValidator](/guide/validation-node).
