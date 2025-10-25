// tracking.tools.ts
// Socle unique regroupant tous les tools MCP pour Variable, Page et Event
// Auteur : Lead Dev
// Règle d'or : structure répétée → maintenabilité maximale

import { z } from 'zod';
import { prisma } from '../prisma/client';

// ========================= VARIABLE =========================

export const variableCreate = {
  inputSchema: {
    description: 'Crée une nouvelle variable globale',
    inputSchema: {
      var_name: z.string(),
      var_scope: z.string(),
      var_type: z.string().optional(),
      var_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const created = await PrismaClient.variable.create({
      data: {
        var_name: params.var_name,
        var_scope: params.var_scope,
        var_type: params.var_type ?? null,
        var_description: params.var_description ?? null
      }
    });
    return { success: true, data: created };
  }
};

export const variableDelete = {
  inputSchema: {
    description: 'Supprime une variable et ses liaisons éventuelles',
    inputSchema: { var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.variable.findUnique({
      where: { var_id: params.var_id }
    });
    if (!existing) return { success: false, error: `Variable ${params.var_id} introuvable` };

    await PrismaClient.variableOnPage.deleteMany({
      where: { var_on_page_variableId: params.var_id }
    });
    await PrismaClient.variableOnEvent.deleteMany({
      where: { var_on_event_variableId: params.var_id }
    });
    await PrismaClient.variable.delete({ where: { var_id: params.var_id } });

    return { success: true, message: `Variable ${params.var_id} supprimée` };
  }
};

export const variableList = {
  inputSchema: {
    description: 'Liste toutes les variables globales',
    inputSchema: {} as const
  },
  handler: async () => {
    const variables = await PrismaClient.variable.findMany({
      orderBy: { var_createdAt: 'desc' }
    });
    return { success: true, count: variables.length, data: variables };
  }
};

export const variableUpdate = {
  inputSchema: {
    description: 'Met à jour une variable existante',
    inputSchema: {
      var_id: z.string(),
      var_name: z.string().optional(),
      var_scope: z.string().optional(),
      var_type: z.string().optional(),
      var_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.variable.findUnique({ where: { var_id: params.var_id } });
    if (!existing) return { success: false, error: `Variable ${params.var_id} introuvable` };

    const data: Record<string, any> = {};
    if (params.var_name) data.var_name = params.var_name;
    if (params.var_scope) data.var_scope = params.var_scope;
    if (params.var_type) data.var_type = params.var_type;
    if (params.var_description) data.var_description = params.var_description;

    const updated = await PrismaClient.variable.update({ where: { var_id: params.var_id }, data });
    return { success: true, data: updated };
  }
};

export const variableSearch = {
  inputSchema: {
    description: 'Recherche des variables par nom ou scope',
    inputSchema: { query: z.string() } as const
  },
  handler: async (params: any) => {
    const variables = await PrismaClient.variable.findMany({
      where: {
        OR: [
          { var_name: { contains: params.query, mode: 'insensitive' } },
          { var_scope: { contains: params.query, mode: 'insensitive' } }
        ]
      },
      orderBy: { var_createdAt: 'desc' }
    });
    return { success: true, count: variables.length, data: variables };
  }
};

export const variableGetFullConfig = {
  inputSchema: {
    description: 'Retourne la configuration complète d’une variable',
    inputSchema: { var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const variable = await PrismaClient.variable.findUnique({
      where: { var_id: params.var_id },
      include: {
        var_on_page: { include: { page: true } },
        var_on_event: { include: { event: true } }
      }
    });
    if (!variable) return { success: false, error: `Variable ${params.var_id} introuvable` };

    return {
      success: true,
      data: {
        ...variable,
        pages: variable.var_on_page.map(p => p.page),
        events: variable.var_on_event.map(e => e.event)
      }
    };
  }
};

// =========================== PAGE ===========================

export const pageCreate = {
  inputSchema: {
    description: 'Crée une nouvelle page',
    inputSchema: {
      page_name: z.string(),
      page_url: z.string()
    } as const
  },
  handler: async (params: any) => {
    const created = await PrismaClient.page.create({
      data: { page_name: params.page_name, page_url: params.page_url }
    });
    return { success: true, data: created };
  }
};

export const pageDelete = {
  inputSchema: {
    description: 'Supprime une page et ses liaisons',
    inputSchema: { page_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.page.findUnique({ where: { page_id: params.page_id } });
    if (!existing) return { success: false, error: `Page ${params.page_id} introuvable` };

    await PrismaClient.eventOnPage.deleteMany({ where: { event_on_page_pageId: params.page_id } });
    await PrismaClient.variableOnPage.deleteMany({ where: { var_on_page_pageId: params.page_id } });
    await PrismaClient.page.delete({ where: { page_id: params.page_id } });

    return { success: true, message: `Page ${params.page_id} supprimée` };
  }
};

export const pageList = {
  inputSchema: {
    description: 'Liste toutes les pages',
    inputSchema: {} as const
  },
  handler: async () => {
    const pages = await PrismaClient.page.findMany({
      orderBy: { page_createdAt: 'desc' }
    });
    return { success: true, count: pages.length, data: pages };
  }
};

export const pageUpdate = {
  inputSchema: {
    description: 'Met à jour une page',
    inputSchema: {
      page_id: z.string(),
      page_name: z.string().optional(),
      page_url: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.page.findUnique({ where: { page_id: params.page_id } });
    if (!existing) return { success: false, error: `Page ${params.page_id} introuvable` };

    const data: Record<string, any> = {};
    if (params.page_name) data.page_name = params.page_name;
    if (params.page_url) data.page_url = params.page_url;

    const updated = await PrismaClient.page.update({ where: { page_id: params.page_id }, data });
    return { success: true, data: updated };
  }
};

export const pageSearch = {
  inputSchema: {
    description: 'Recherche des pages par nom ou URL',
    inputSchema: { query: z.string() } as const
  },
  handler: async (params: any) => {
    const pages = await PrismaClient.page.findMany({
      where: {
        OR: [
          { page_name: { contains: params.query, mode: 'insensitive' } },
          { page_url: { contains: params.query, mode: 'insensitive' } }
        ]
      },
      orderBy: { page_createdAt: 'desc' }
    });
    return { success: true, count: pages.length, data: pages };
  }
};

export const pageGetFullConfig = {
  inputSchema: {
    description: 'Retourne la configuration complète d’une page',
    inputSchema: { page_id: z.string() } as const
  },
  handler: async (params: any) => {
    const page = await PrismaClient.page.findUnique({
      where: { page_id: params.page_id },
      include: {
        var_on_page: { include: { variable: true } },
        event_on_page: { include: { event: true } }
      }
    });
    if (!page) return { success: false, error: `Page ${params.page_id} introuvable` };

    return {
      success: true,
      data: {
        ...page,
        variables: page.var_on_page.map(v => v.variable),
        events: page.event_on_page.map(e => e.event)
      }
    };
  }
};

export const pageGetVariable = {
  inputSchema: {
    description: 'Retourne toutes les variables liées à une page',
    inputSchema: { page_id: z.string() } as const
  },
  handler: async (params: any) => {
    const vars = await PrismaClient.variableOnPage.findMany({
      where: { var_on_page_pageId: params.page_id },
      include: { variable: true }
    });
    return { success: true, count: vars.length, data: vars };
  }
};

export const pageAddVariable = {
  inputSchema: {
    description: 'Ajoute une variable à une page',
    inputSchema: { page_id: z.string(), var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.variableOnPage.findFirst({
      where: {
        var_on_page_pageId: params.page_id,
        var_on_page_variableId: params.var_id
      }
    });
    if (existing) return { success: false, error: 'Déjà liée' };

    const binding = await PrismaClient.variableOnPage.create({
      data: {
        var_on_page_pageId: params.page_id,
        var_on_page_variableId: params.var_id
      }
    });
    return { success: true, data: binding };
  }
};

export const pageRemoveVariable = {
  inputSchema: {
    description: 'Supprime une variable d’une page',
    inputSchema: { page_id: z.string(), var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const binding = await PrismaClient.variableOnPage.findFirst({
      where: {
        var_on_page_pageId: params.page_id,
        var_on_page_variableId: params.var_id
      }
    });
    if (!binding) return { success: false, error: 'Non liée' };

    await PrismaClient.variableOnPage.delete({ where: { var_on_page_id: binding.var_on_page_id } });
    return { success: true, message: `Variable ${params.var_id} supprimée de la page` };
  }
};

// =========================== EVENT ===========================

export const eventCreate = {
  inputSchema: {
    description: 'Crée un nouvel événement',
    inputSchema: {
      event_name: z.string(),
      event_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const created = await PrismaClient.event.create({
      data: {
        event_name: params.event_name,
        event_description: params.event_description ?? null
      }
    });
    return { success: true, data: created };
  }
};

export const eventDelete = {
  inputSchema: {
    description: 'Supprime un événement et ses liaisons',
    inputSchema: { event_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.event.findUnique({ where: { event_id: params.event_id } });
    if (!existing) return { success: false, error: `Event ${params.event_id} introuvable` };

    await PrismaClient.variableOnEvent.deleteMany({ where: { var_on_event_eventId: params.event_id } });
    await PrismaClient.eventOnPage.deleteMany({ where: { event_on_page_eventId: params.event_id } });
    await PrismaClient.event.delete({ where: { event_id: params.event_id } });

    return { success: true, message: `Event ${params.event_id} supprimé` };
  }
};

export const eventList = {
  inputSchema: {
    description: 'Liste tous les événements',
    inputSchema: {} as const
  },
  handler: async () => {
    const events = await PrismaClient.event.findMany({
      orderBy: { event_createdAt: 'desc' }
    });
    return { success: true, count: events.length, data: events };
  }
};

export const eventUpdate = {
  inputSchema: {
    description: 'Met à jour un événement',
    inputSchema: {
      event_id: z.string(),
      event_name: z.string().optional(),
      event_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.event.findUnique({ where: { event_id: params.event_id } });
    if (!existing) return { success: false, error: `Event ${params.event_id} introuvable` };

    const data: Record<string, any> = {};
    if (params.event_name) data.event_name = params.event_name;
    if (params.event_description) data.event_description = params.event_description;

    const updated = await PrismaClient.event.update({ where: { event_id: params.event_id }, data });
    return { success: true, data: updated };
  }
};

export const eventSearch = {
  inputSchema: {
    description: 'Recherche des événements par nom ou description',
    inputSchema: { query: z.string() } as const
  },
  handler: async (params: any) => {
    const events = await PrismaClient.event.findMany({
      where: {
        OR: [
          { event_name: { contains: params.query, mode: 'insensitive' } },
          { event_description: { contains: params.query, mode: 'insensitive' } }
        ]
      },
      orderBy: { event_createdAt: 'desc' }
    });
    return { success: true, count: events.length, data: events };
  }
};

export const eventGetFullConfig = {
  inputSchema: {
    description: 'Retourne la configuration complète d’un événement',
    inputSchema: { event_id: z.string() } as const
  },
  handler: async (params: any) => {
    const event = await PrismaClient.event.findUnique({
      where: { event_id: params.event_id },
      include: {
        var_on_event: { include: { variable: true } },
        event_on_page: { include: { page: true } }
      }
    });
    if (!event) return { success: false, error: `Event ${params.event_id} introuvable` };

    return {
      success: true,
      data: {
        ...event,
        variables: event.var_on_event.map(v => v.variable),
        pages: event.event_on_page.map(p => p.page)
      }
    };
  }
};

export const eventGetVariable = {
  inputSchema: {
    description: 'Retourne toutes les variables liées à un événement',
    inputSchema: { event_id: z.string() } as const
  },
  handler: async (params: any) => {
    const vars = await PrismaClient.variableOnEvent.findMany({
      where: { var_on_event_eventId: params.event_id },
      include: { variable: true }
    });
    return { success: true, count: vars.length, data: vars };
  }
};

export const eventAddVariable = {
  inputSchema: {
    description: 'Ajoute une variable à un événement',
    inputSchema: { event_id: z.string(), var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.variableOnEvent.findFirst({
      where: {
        var_on_event_eventId: params.event_id,
        var_on_event_variableId: params.var_id
      }
    });
    if (existing) return { success: false, error: 'Déjà liée' };

    const binding = await PrismaClient.variableOnEvent.create({
      data: {
        var_on_event_eventId: params.event_id,
        var_on_event_variableId: params.var_id
      }
    });
    return { success: true, data: binding };
  }
};

export const eventRemoveVariable = {
  inputSchema: {
    description: 'Supprime une variable d’un événement',
    inputSchema: { event_id: z.string(), var_id: z.string() } as const
  },
  handler: async (params: any) => {
    const binding = await PrismaClient.variableOnEvent.findFirst({
      where: {
        var_on_event_eventId: params.event_id,
        var_on_event_variableId: params.var_id
      }
    });
    if (!binding) return { success: false, error: 'Non liée' };

    await PrismaClient.variableOnEvent.delete({ where: { var_on_event_id: binding.var_on_event_id } });
    return { success: true, message: `Variable ${params.var_id} supprimée de l'événement` };
  }
};

// ========================== JOURNEY ==========================

export const journeyCreate = {
  inputSchema: {
    description: 'Crée une nouvelle journey',
    inputSchema: {
      journey_name: z.string(),
      journey_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const created = await PrismaClient.journey.create({
      data: {
        journey_name: params.journey_name,
        journey_description: params.journey_description ?? null
      }
    });
    return { success: true, data: created };
  }
};

export const journeyDelete = {
  inputSchema: {
    description: 'Supprime une journey et ses liaisons aux pages',
    inputSchema: { journey_id: z.string() } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.journey.findUnique({
      where: { journey_id: params.journey_id }
    });
    if (!existing) return { success: false, error: `Journey ${params.journey_id} introuvable` };

    await PrismaClient.page.updateMany({
      where: { journeyId: params.journey_id },
      data: { journeyId: null }
    });

    await PrismaClient.journey.delete({ where: { journey_id: params.journey_id } });
    return { success: true, message: `Journey ${params.journey_id} supprimée` };
  }
};

export const journeyList = {
  inputSchema: {
    description: 'Liste toutes les journeys',
    inputSchema: {} as const
  },
  handler: async () => {
    const journeys = await PrismaClient.journey.findMany({
      orderBy: { journey_createdAt: 'desc' }
    });
    return { success: true, count: journeys.length, data: journeys };
  }
};

export const journeyUpdate = {
  inputSchema: {
    description: 'Met à jour une journey',
    inputSchema: {
      journey_id: z.string(),
      journey_name: z.string().optional(),
      journey_description: z.string().optional()
    } as const
  },
  handler: async (params: any) => {
    const existing = await PrismaClient.journey.findUnique({
      where: { journey_id: params.journey_id }
    });
    if (!existing) return { success: false, error: `Journey ${params.journey_id} introuvable` };

    const data: Record<string, any> = {};
    if (params.journey_name) data.journey_name = params.journey_name;
    if (params.journey_description) data.journey_description = params.journey_description;

    const updated = await PrismaClient.journey.update({
      where: { journey_id: params.journey_id },
      data
    });
    return { success: true, data: updated };
  }
};

export const journeySearch = {
  inputSchema: {
    description: 'Recherche des journeys par nom ou description',
    inputSchema: { query: z.string() } as const
  },
  handler: async (params: any) => {
    const journeys = await PrismaClient.journey.findMany({
      where: {
        OR: [
          { journey_name: { contains: params.query, mode: 'insensitive' } },
          { journey_description: { contains: params.query, mode: 'insensitive' } }
        ]
      },
      orderBy: { journey_createdAt: 'desc' }
    });
    return { success: true, count: journeys.length, data: journeys };
  }
};

export const journeyGetFullConfig = {
  inputSchema: {
    description: 'Retourne la configuration complète d’une journey avec ses pages, events et variables',
    inputSchema: { journey_id: z.string() } as const
  },
  handler: async (params: any) => {
    const journey = await PrismaClient.journey.findUnique({
      where: { journey_id: params.journey_id },
      include: {
        journey_pages: {
          include: {
            var_on_page: { include: { variable: true } },
            event_on_page: {
              include: {
                event: {
                  include: {
                    var_on_event: { include: { variable: true } }
                  }
                }
              }
            }
          }
        }
      }
    });
    if (!journey) return { success: false, error: `Journey ${params.journey_id} introuvable` };

    return {
      success: true,
      data: journey
    };
  }
};

export const journeyAddPage = {
  inputSchema: {
    description: 'Ajoute une page à une journey',
    inputSchema: {
      journey_id: z.string(),
      page_id: z.string()
    } as const
  },
  handler: async (params: any) => {
    const page = await PrismaClient.page.findUnique({ where: { page_id: params.page_id } });
    if (!page) return { success: false, error: `Page ${params.page_id} introuvable` };

    const updated = await PrismaClient.page.update({
      where: { page_id: params.page_id },
      data: { journeyId: params.journey_id }
    });

    return { success: true, data: updated };
  }
};

export const journeyRemovePage = {
  inputSchema: {
    description: 'Retire une page d’une journey',
    inputSchema: {
      journey_id: z.string(),
      page_id: z.string()
    } as const
  },
  handler: async (params: any) => {
    const page = await PrismaClient.page.findUnique({ where: { page_id: params.page_id } });
    if (!page) return { success: false, error: `Page ${params.page_id} introuvable` };

    await PrismaClient.page.update({
      where: { page_id: params.page_id },
      data: { journeyId: null }
    });

    return { success: true, message: `Page ${params.page_id} retirée de la journey` };
  }
};

export const journeyGetPages = {
  inputSchema: {
    description: 'Retourne toutes les pages associées à une journey',
    inputSchema: { journey_id: z.string() } as const
  },
  handler: async (params: any) => {
    const pages = await PrismaClient.page.findMany({
      where: { journeyId: params.journey_id },
      orderBy: { page_createdAt: 'asc' }
    });
    return { success: true, count: pages.length, data: pages };
  }
};

export const journeyReorderPages = {
  inputSchema: {
    description: 'Met à jour l’ordre des pages dans une journey',
    inputSchema: {
      journey_id: z.string(),
      orderedPageIds: z.array(z.string())
    } as const
  },
  handler: async (params: any) => {
    const updates = await Promise.all(
      params.orderedPageIds.map((id: string, index: number) =>
        PrismaClient.page.update({
          where: { page_id: id },
          data: { page_order: index + 1 }
        })
      )
    );
    return { success: true, count: updates.length };
  }
};


// Export all tools
export const MCPTools = {
  // Variable Tools
  variableCreate,
  variableDelete,
  variableList,
  variableUpdate,
  variableSearch,
  variableGetFullConfig,

  // Page Tools
  pageCreate,
  pageDelete,
  pageList,
  pageUpdate,
  pageSearch,
  pageGetFullConfig,
  pageGetVariable,
  pageAddVariable,
  pageRemoveVariable,

  // Event Tools
  eventCreate,
  eventDelete,
  eventList,
  eventUpdate,
  eventSearch,
  eventGetFullConfig,
  eventGetVariable,
  eventAddVariable,
  eventRemoveVariable,

  // Journey Tools
  journeyCreate,
  journeyDelete,
  journeyList,
  journeyUpdate,
  journeySearch,
  journeyGetFullConfig,
  journeyAddPage,
  journeyRemovePage,
  journeyGetPages,
  journeyReorderPages
};  