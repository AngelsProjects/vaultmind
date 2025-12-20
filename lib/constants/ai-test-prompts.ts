export const AI_TEST_PROMPTS = {
  // Test code generation with syntax highlighting
  codeGeneration: [
    'Write a TypeScript function to debounce API calls with full JSDoc comments',
    'Create a Python class for a binary search tree with insert, delete, and search methods',
    'Show me a SQL query to find the top 10 customers by total purchase amount',
    'Write a bash script to backup a database and compress it',
    'Create a React component with TypeScript that handles form validation',
  ],

  // Test mathematical explanations
  mathExplanations: [
    'Explain the quadratic formula with mathematical notation',
    'Derive the formula for the area of a circle using calculus',
    'Explain matrix multiplication with examples',
    'Show the Taylor series expansion of e^x',
    'Explain the Pythagorean theorem with a proof',
  ],

  // Test tables and comparisons
  tablesAndComparisons: [
    'Create a comparison table of React, Vue, and Angular frameworks',
    'Show me a table comparing different sorting algorithms by time complexity',
    'Create a pricing comparison table for AWS, Azure, and Google Cloud',
    'Compare SQL vs NoSQL databases in a table format',
    'Show HTTP status codes in a table with descriptions',
  ],

  // Test lists and structured content
  listsAndStructure: [
    'List the steps to deploy a Next.js app to Vercel',
    'Explain the SOLID principles with examples',
    'What are the main features of ES2023? List them with descriptions',
    'List best practices for React performance optimization',
    'Explain the Git workflow with step-by-step instructions',
  ],

  // Test mixed complex content
  mixedContent: [
    'Explain how JWT authentication works with code examples, diagrams in text, and security considerations',
    'Write a tutorial on building a REST API with examples, code snippets, and best practices',
    'Explain Docker containerization with examples, commands, and a comparison table',
    'Describe the React rendering lifecycle with code examples and flowchart in text',
    'Explain database indexing with SQL examples, performance comparisons, and when to use them',
  ],

  // Test documentation style
  documentation: [
    'Write API documentation for a user authentication endpoint',
    'Create a README for a TypeScript library with installation, usage, and examples',
    'Write documentation for a React hook with parameters, return values, and examples',
    'Document a GraphQL schema with queries, mutations, and examples',
    'Write a technical specification for a real-time chat feature',
  ],

  // Test edge cases
  edgeCases: [
    'Explain regular expressions with special characters and escape sequences',
    'Show me code with very long lines and how to handle them',
    'Write content with multiple code blocks in different languages back-to-back',
    'Explain Unicode, emojis, and internationalization with examples',
    'Show me nested blockquotes with code and math inside',
  ],
  stickyHeaderTest: [
    'Write a complete Express.js REST API with authentication, middleware, error handling, and database integration. Include at least 200 lines of code.',
    'Create a full React component library with TypeScript. Include Button, Input, Modal, Table, and Form components with all props and styling.',
    'Write a Python web scraper with error handling, retry logic, data validation, and export to CSV. Make it at least 150 lines.',
    'Create a complete Dockerfile with multi-stage build, nginx configuration, and docker-compose.yml for a full-stack application.',
    'Write a comprehensive SQL schema for an e-commerce platform with products, orders, users, payments, and inventory management.',
  ],
};

// Helper to get random prompt
export function getRandomPrompt(
  category?: keyof typeof AI_TEST_PROMPTS
): string {
  if (category && AI_TEST_PROMPTS[category]) {
    const prompts = AI_TEST_PROMPTS[category];
    return prompts[Math.floor(Math.random() * prompts.length)]!;
  }

  // Get random category
  const categories = Object.keys(AI_TEST_PROMPTS) as Array<
    keyof typeof AI_TEST_PROMPTS
  >;
  const randomCategory =
    categories[Math.floor(Math.random() * categories.length)]!;
  const prompts = AI_TEST_PROMPTS[randomCategory];
  return prompts[Math.floor(Math.random() * prompts.length)]!;
}
