# Sanitization

Sanitization automatically cleans and normalizes `"string"` values during validation with zero external dependencies.

## Available Options

All options are boolean flags configured under the `sanitize` property of a `"string"` field:

| Option | Description | Input → Output example |
| :--- | :--- | :--- |
| `trim` | Removes leading and trailing whitespace. | `"  hello  "` → `"hello"` |
| `escape` | Escapes dangerous HTML characters (`&`, `"`, `'`, `<`, `>`, `/`, `\`, `` ` ``) to mitigate XSS. | `"<script>"` → `"&lt;script&gt;"` |
| `lowercase` | Converts the string to lowercase. | `"User@Mail.COM"` → `"user@mail.com"` |
| `uppercase` | Converts the string to uppercase. | `"abc"` → `"ABC"` |

## Execution Order

When combining multiple options on a single field, the engine first validates that the value is a `string`, and then applies the sanitizers in this exact order:

1. `trim`
2. `escape`
3. `lowercase`
4. `uppercase`

::: warning Important
- Sanitization only applies to fields with `type: "string"`.
- If both `lowercase: true` and `uppercase: true` are enabled on the same field, `uppercase` wins because it runs last.
- When a missing field falls back to its `default` value, the `default` is returned as defined without passing through sanitization.
:::

## Usage Example

```ts
import type { Schema } from "req-valid-express";
import { Validator } from "req-valid-express";

const commentSchema: Schema = {
  email: {
    type: "string",
    sanitize: {
      trim: true,
      lowercase: true,
    },
  },
  comment: {
    type: "string",
    sanitize: {
      trim: true,
      escape: true,
    },
  },
  countryCode: {
    type: "string",
    default: "US",
    sanitize: {
      trim: true,
      uppercase: true,
    },
  },
};

router.post("/comments", Validator.validateBody(commentSchema), (req, res) => {
  // Input: { email: "  Ana@Example.COM ", comment: '  <script>alert("xss")</script>  ', countryCode: " es " }
  // Validated req.body:
  // {
  //   email: "ana@example.com",
  //   comment: "&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;",
  //   countryCode: "ES"
  // }
  res.json(req.body);
});
```

It also works on string arrays:

```ts
const tagSchema: Schema = {
  tags: [
    {
      type: "string",
      sanitize: { trim: true, lowercase: true },
    },
  ],
};
```
