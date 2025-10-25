// mcp/index.ts

import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { MCPTools } from './tools.js';

const app = express();
const transport = new StreamableHTTPServerTransport(app);

const server = new McpServer(
  {
    name: 'tracking-console-provider',
    version: '1.0.0',
    description: 'Provider MCP exposant les outils de gestion du plan de marquage (variables, pages, events, journeys)',
  },
  transport
);

for (const [name, tool] of Object.entries(MCPTools)) {
  server.registerTool(name, tool.inputSchema, tool.handler);
}

