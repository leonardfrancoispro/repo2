// app/services.mcp.ts
// Service unique pour tous les appels MCP

import type { Variable, Page, Event } from '@project/prisma';

// Types pour les réponses MCP
type MCPResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

type VariableWithCounts = Variable & {
  _count: {
    var_on_event: number;
    var_on_page: number;
  };
};

// Configuration MCP
const MCP_BASE_URL = 'http://localhost:3030'; // À ajuster selon votre config

/**
 * Appel générique vers le serveur MCP
 */
async function callMCP<T>(toolName: string, params?: Record<string, any>): Promise<MCPResponse<T>> {
  try {
    const response = await fetch(`${MCP_BASE_URL}/tool/${toolName}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[MCP Error] ${toolName}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ==================== VARIABLES ====================

export async function listVariables(): Promise<MCPResponse<VariableWithCounts[]>> {
  return callMCP<VariableWithCounts[]>('variable.list');
}

export async function searchVariables(query: string): Promise<MCPResponse<VariableWithCounts[]>> {
  return callMCP<VariableWithCounts[]>('variable.search', { query });
}

export async function getVariableFullConfig(var_id: string): Promise<MCPResponse<any>> {
  return callMCP('variable.getFullConfig', { var_id });
}

export async function createVariable(data: {
  var_name: string;
  var_scope: string;
  var_type?: string;
  var_description?: string;
}): Promise<MCPResponse<Variable>> {
  return callMCP<Variable>('variable.create', data);
}

export async function updateVariable(
  var_id: string,
  data: Partial<Omit<Variable, 'var_id' | 'var_createdAt' | 'var_updatedAt'>>
): Promise<MCPResponse<Variable>> {
  return callMCP<Variable>('variable.update', { var_id, ...data });
}

export async function deleteVariable(var_id: string): Promise<MCPResponse<void>> {
  return callMCP<void>('variable.delete', { var_id });
}

// ==================== PAGES ====================

export async function listPages(): Promise<MCPResponse<Page[]>> {
  return callMCP<Page[]>('page.list');
}

export async function searchPages(query: string): Promise<MCPResponse<Page[]>> {
  return callMCP<Page[]>('page.search', { query });
}

// ==================== EVENTS ====================

export async function listEvents(): Promise<MCPResponse<Event[]>> {
  return callMCP<Event[]>('event.list');
}

export async function searchEvents(query: string): Promise<MCPResponse<Event[]>> {
  return callMCP<Event[]>('event.search', { query });
}

// Export par défaut
export default {
  variables: {
    list: listVariables,
    search: searchVariables,
    getFullConfig: getVariableFullConfig,
    create: createVariable,
    update: updateVariable,
    delete: deleteVariable,
  },
  pages: {
    list: listPages,
    search: searchPages,
  },
  events: {
    list: listEvents,
    search: searchEvents,
  },
};
