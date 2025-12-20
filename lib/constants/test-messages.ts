export const TEST_MESSAGES = {
  // 1. Headers Test
  headers: `# H1 - Main Title
## H2 - Section Title
### H3 - Subsection Title
#### H4 - Minor Section
##### H5 - Small Section
###### H6 - Tiny Section

Regular paragraph text after headers.`,

  // 2. Text Formatting
  textFormatting: `**Bold text** for strong emphasis
*Italic text* for subtle emphasis
***Bold and italic*** for maximum emphasis
~~Strikethrough~~ for corrections
\`inline code\` for technical terms
Regular text with **bold**, *italic*, and \`code\` mixed together.

Multiple paragraphs work correctly.

Even with spacing.`,

  // 3. Lists
  lists: `### Unordered List
- First item
- Second item with **bold**
- Third item with \`code\`
  - Nested item 1
  - Nested item 2
    - Deep nested item
- Back to root level

### Ordered List
1. First step
2. Second step with *emphasis*
3. Third step with [link](https://example.com)
   1. Sub-step A
   2. Sub-step B
4. Final step

### Mixed Lists
1. Ordered item
   - Unordered nested
   - Another unordered
2. Another ordered
   1. Nested ordered
   2. Another nested

### Task Lists
- [x] Completed task
- [ ] Incomplete task
- [x] Another completed task with **bold**
- [ ] Task with \`code\``,

  // 4. Code Blocks
  codeBlocks: `### JavaScript Example
\`\`\`javascript
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // Output: 55
\`\`\`

### Python Example
\`\`\`python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

print(quicksort([3, 6, 8, 10, 1, 2, 1]))
\`\`\`

### TypeScript Example
\`\`\`typescript
interface User {
  id: number;
  name: string;
  email: string;
}

async function fetchUser(id: number): Promise<User> {
  const response = await fetch(\`/api/users/\${id}\`);
  return response.json();
}
\`\`\`

### SQL Example
\`\`\`sql
SELECT u.name, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at > '2024-01-01'
GROUP BY u.id, u.name
HAVING COUNT(o.id) > 5
ORDER BY order_count DESC;
\`\`\`

### Bash Example
\`\`\`bash
#!/bin/bash
for file in *.txt; do
  echo "Processing $file"
  cat "$file" | grep -i "error" >> errors.log
done
\`\`\``,

  // 5. Inline Code
  inlineCode: `Use \`npm install\` to install dependencies.
The \`useState\` hook is essential in React.
File paths like \`/app/api/route.ts\` should be in code format.
Commands: \`git commit -m "message"\`, \`docker ps\`, \`kubectl get pods\`

Multiple inline \`code\` snippets in \`one\` sentence \`work\` fine.`,

  // 6. Math (LaTeX)
  math: `### Inline Math
The famous equation $E = mc^2$ relates energy and mass.
The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.
Einstein's field equations: $R_{\\mu\\nu} - \\frac{1}{2}Rg_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}$

### Block Math
The Gaussian integral:
$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

Matrix representation:
$$
\\begin{bmatrix}
a & b \\\\
c & d
\\end{bmatrix}
\\begin{bmatrix}
x \\\\
y
\\end{bmatrix}
=
\\begin{bmatrix}
ax + by \\\\
cx + dy
\\end{bmatrix}
$$

Summation notation:
$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$

Limit definition:
$$
\\lim_{x \\to \\infty} \\frac{1}{x} = 0
$$`,

  // 7. Tables
  tables: `### Simple Table
| Name | Age | City |
|------|-----|------|
| Alice | 30 | NYC |
| Bob | 25 | LA |
| Charlie | 35 | Chicago |

### Table with Alignment
| Left Aligned | Center Aligned | Right Aligned |
|:-------------|:--------------:|--------------:|
| Text | Text | Text |
| More text | More text | More text |

### Complex Table
| Feature | Free | Pro | Enterprise |
|---------|:----:|:---:|:----------:|
| Users | 1 | 10 | Unlimited |
| Storage | 1GB | 100GB | Custom |
| Support | Email | Priority | 24/7 |
| API Access | ❌ | ✅ | ✅ |
| Custom Domain | ❌ | ✅ | ✅ |

### Table with Formatting
| Command | Description | Example |
|---------|-------------|---------|
| \`npm install\` | Install dependencies | \`npm install react\` |
| \`npm start\` | Start dev server | \`npm start\` |
| **Important** | *Critical step* | ~~Deprecated~~ |`,

  // 8. Links
  links: `### Regular Links
Visit [Google](https://google.com) for search.
Check out [GitHub](https://github.com) for code.
Read the [documentation](https://nextjs.org/docs).

### Links with Titles
[MDN Web Docs](https://developer.mozilla.org "Best web resource")
[Stack Overflow](https://stackoverflow.com "Get help with coding")

### Reference Links
[React][1] is a JavaScript library.
[Next.js][2] is a React framework.
[TypeScript][3] adds types to JavaScript.

[1]: https://react.dev
[2]: https://nextjs.org
[3]: https://typescriptlang.org

### Auto Links
https://example.com
user@example.com`,

  // 9. Blockquotes
  blockquotes: `### Simple Blockquote
> This is a simple blockquote.

### Multi-line Blockquote
> This is a longer blockquote
> that spans multiple lines
> and continues here.

### Blockquote with Formatting
> **Important:** This is a critical message.
> 
> It can contain *italic text*, \`code\`, and [links](https://example.com).

### Nested Blockquotes
> First level quote
>> Second level quote
>>> Third level quote

### Blockquote with Code
> Here's an example:
> \`\`\`javascript
> console.log("Hello from blockquote");
> \`\`\``,

  // 10. Horizontal Rules
  horizontalRules: `Content before rule

---

Content after first rule

***

Content after second rule

___

Content after third rule`,

  // 11. Mixed Complex Content
  mixedComplex: `# Full Feature Demonstration

## Introduction
This document demonstrates **all formatting features** in action.

### Code Example
Here's a React component:

\`\`\`tsx
interface Props {
  title: string;
  count: number;
}

export function Counter({ title, count }: Props) {
  return (
    <div className="counter">
      <h2>{title}</h2>
      <p>Count: {count}</p>
    </div>
  );
}
\`\`\`

### Mathematical Formula
The quadratic formula is given by:

$$
x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}
$$

Where $a \\neq 0$.

### Feature Comparison

| Feature | Our App | Competitor A | Competitor B |
|---------|:-------:|:------------:|:------------:|
| Speed | ⚡ Fast | 🐌 Slow | 😐 Medium |
| Price | \$9/mo | \$19/mo | \$14/mo |
| Support | 24/7 | Business hrs | Email only |

### Important Notes

> **Warning:** Always backup your data before proceeding.
> 
> This operation cannot be undone.

### Steps to Follow

1. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure environment**
   - Copy \`.env.example\` to \`.env\`
   - Update API keys
   - Set database URL

3. **Run migrations**
   \`\`\`bash
   npm run migrate
   \`\`\`

4. **Start the server**
   \`\`\`bash
   npm run dev
   \`\`\`

### Resources
- [Documentation](https://docs.example.com)
- [GitHub Repository](https://github.com/example/repo)
- [Discord Community](https://discord.gg/example)

---

**Last updated:** ${new Date().toLocaleDateString()}`,

  // 12. Edge Cases
  edgeCases: `### Special Characters
This has \`backticks\` and *asterisks* and **double asterisks**.
Underscores_in_words should work.
Email addresses like test@example.com should work.

### HTML Entities
&copy; 2024 &mdash; All rights reserved
&lt;div&gt; HTML tags &lt;/div&gt;

### URLs in Text
Visit https://example.com or http://test.org
FTP links: ftp://files.example.com

### Code with Special Characters
\`\`\`javascript
const regex = /[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g;
const str = "Hello-World_foo_bar";
\`\`\`

### Empty Elements
- 
- Item with content
- 

### Multiple Consecutive Elements
**bold****bold**
\`code\`\`code\`

### Long Words
Supercalifragilisticexpialidocious
Pneumonoultramicroscopicsilicovolcanoconiosis

### Long URLs
https://www.example.com/very/long/path/that/goes/on/and/on/with/many/segments/and/parameters?param1=value1&param2=value2&param3=value3

### Unicode
🚀 Emojis work: 😀 😃 😄 😁
Chinese: 你好世界
Arabic: مرحبا بالعالم
Japanese: こんにちは世界
Mathematical: ∑ ∫ ∂ ∇ ≈ ≠ ≤ ≥`,

  // 13. Performance Test (Long Content)
  performance: `# Performance Test Document

${Array.from(
  { length: 50 },
  (_, i) => `
## Section ${i + 1}

This is paragraph ${i + 1} with **bold**, *italic*, and \`code\` formatting.

\`\`\`javascript
function example${i}() {
  console.log("Section ${i + 1}");
  return ${i + 1};
}
\`\`\`

Mathematical expression: $f(x) = ${i}x^2 + ${i}x + ${i}$

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Data ${i} | Value ${i} | Item ${i} |

`
).join('\n')}`,

  // 14. Real-world Examples
  realWorld: `# API Documentation

## Authentication

All API requests require authentication using an API key:

\`\`\`bash
curl -H "Authorization: Bearer YOUR_API_KEY" \\
  https://api.example.com/v1/users
\`\`\`

## Endpoints

### GET /users

Retrieve a list of users.

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| \`page\` | integer | No | Page number (default: 1) |
| \`limit\` | integer | No | Items per page (default: 20) |
| \`sort\` | string | No | Sort field (default: "created_at") |

**Response:**
\`\`\`json
{
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  ],
  "meta": {
    "page": 1,
    "total": 100
  }
}
\`\`\`

### POST /users

Create a new user.

**Request Body:**
\`\`\`json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure_password"
}
\`\`\`

**Response Codes:**
- \`201\` - User created successfully
- \`400\` - Invalid request data
- \`409\` - User already exists

> **Note:** Passwords must be at least 8 characters long and contain:
> - One uppercase letter
> - One lowercase letter
> - One number
> - One special character

## Rate Limiting

The API implements rate limiting:

$$
\\text{Requests per hour} = \\begin{cases}
100 & \\text{Free tier} \\\\
1000 & \\text{Pro tier} \\\\
\\infty & \\text{Enterprise tier}
\\end{cases}
$$

When rate limited, you'll receive a \`429\` status code.

## Error Handling

Errors follow this format:

\`\`\`typescript
interface APIError {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
\`\`\`

**Common Error Codes:**
1. \`AUTH_INVALID\` - Invalid authentication
2. \`RATE_LIMITED\` - Too many requests
3. \`NOT_FOUND\` - Resource not found
4. \`VALIDATION_ERROR\` - Invalid input data

---

For more information, visit our [developer portal](https://developers.example.com).`,
};

// Edge case categories
export const EDGE_CASE_CATEGORIES = {
  malformed: {
    unclosedCode: '```javascript\nconst x = 1;\n// Missing closing backticks',
    unclosedMath: 'This has math $x = 1 but no closing dollar',
    unbalancedBold: '**This is bold but not closed',
    unbalancedItalic: '*This is italic but not closed',
    mixedDelimiters: '**bold and *italic** but wrong order*',
  },

  whitespace: {
    extraSpaces: 'Multiple    spaces    between    words',
    tabCharacters: 'Text\twith\ttabs\tbetween',
    trailingSpaces: 'Line with trailing spaces    \nNext line',
    leadingSpaces: '    Leading spaces on this line',
    emptyLines:
      'First paragraph\n\n\n\n\nSecond paragraph after many empty lines',
  },

  specialCharacters: {
    htmlTags: 'This has <script>alert("xss")</script> HTML tags',
    htmlEntities: 'Special chars: &lt; &gt; &amp; &quot; &apos;',
    backslashes: 'Path: C:\\Users\\Documents\\file.txt',
    quotes: `Mixed quotes: "double" and 'single' and \`backticks\``,
    unicode: '🚀 Unicode: café, naïve, Zürich, 北京',
  },

  boundaries: {
    veryLongLine: 'x'.repeat(1000),
    veryLongWord: 'Supercalifragilisticexpialidocious'.repeat(10),
    deepNesting: '> '.repeat(10) + 'Deeply nested quote',
    manyListItems: Array.from(
      { length: 100 },
      (_, i) => `${i + 1}. Item ${i + 1}`
    ).join('\n'),
  },
};
