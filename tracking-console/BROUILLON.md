// tracking.tools.ts
// Socle unique regroupant tous les tools MCP pour Variable, Page et Event
// Auteur : Lead Dev
// Règle d'or : structure répétée → maintenabilité maximale

import { z } from 'zod';
import { prisma } from '../prisma/client';

/* ============================================================
   ========================= VARIABLE ==========================
============================================================ */

/* CREATE VARIABLE */
export const variableCreateSchema = {
  description: 'Crée une nouvelle variable globale',
  inputSchema: {
    var_name: z.string(),
    var_scope: z.string(),
    var_type: z.string().optional(),
    var_description: z.string().optional()
  } as const
};

export async function variableCreateHandler(params: any) {
  const created = await basePrisma.variable.create({
    data: {
      var_name: params.var_name,
      var_scope: params.var_scope,
      var_type: params.var_type ?? null,
      var_description: params.var_description ?? null
    }
  });
  return { success: true, data: created };
}

/* DELETE VARIABLE */
export const variableDeleteSchema = {
  description: 'Supprime une variable et ses liaisons éventuelles',
  inputSchema: { var_id: z.string() } as const
};

export async function variableDeleteHandler(params: any) {
  const existing = await basePrisma.variable.findUnique({
    where: { var_id: params.var_id }
  });
  if (!existing) return { success: false, error: `Variable ${params.var_id} introuvable` };

  await basePrisma.variableOnPage.deleteMany({
    where: { var_on_page_variableId: params.var_id }
  });
  await basePrisma.variableOnEvent.deleteMany({
    where: { var_on_event_variableId: params.var_id }
  });
  await basePrisma.variable.delete({ where: { var_id: params.var_id } });

  return { success: true, message: `Variable ${params.var_id} supprimée` };
}

/* LIST VARIABLES */
export const variableListSchema = {
  description: 'Liste toutes les variables globales',
  inputSchema: {} as const
};

export async function variableListHandler() {
  const variables = await basePrisma.variable.findMany({
    orderBy: { var_createdAt: 'desc' }
  });
  return { success: true, count: variables.length, data: variables };
}

/* UPDATE VARIABLE */
export const variableUpdateSchema = {
  description: 'Met à jour une variable existante',
  inputSchema: {
    var_id: z.string(),
    var_name: z.string().optional(),
    var_scope: z.string().optional(),
    var_type: z.string().optional(),
    var_description: z.string().optional()
  } as const
};

export async function variableUpdateHandler(params: any) {
  const existing = await basePrisma.variable.findUnique({ where: { var_id: params.var_id } });
  if (!existing) return { success: false, error: `Variable ${params.var_id} introuvable` };

  const data: Record<string, any> = {};
  if (params.var_name) data.var_name = params.var_name;
  if (params.var_scope) data.var_scope = params.var_scope;
  if (params.var_type) data.var_type = params.var_type;
  if (params.var_description) data.var_description = params.var_description;

  const updated = await basePrisma.variable.update({ where: { var_id: params.var_id }, data });
  return { success: true, data: updated };
}

/* SEARCH VARIABLE */
export const variableSearchSchema = {
  description: 'Recherche des variables par nom ou scope',
  inputSchema: { query: z.string() } as const
};

export async function variableSearchHandler(params: any) {
  const variables = await basePrisma.variable.findMany({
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

/* GET FULL CONFIG VARIABLE */
export const variableGetFullConfigSchema = {
  description: 'Retourne la configuration complète d’une variable',
  inputSchema: { var_id: z.string() } as const
};

export async function variableGetFullConfigHandler(params: any) {
  const variable = await basePrisma.variable.findUnique({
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

/* ============================================================
   =========================== PAGE ===========================
============================================================ */

/* CREATE PAGE */
export const pageCreateSchema = {
  description: 'Crée une nouvelle page',
  inputSchema: {
    page_name: z.string(),
    page_url: z.string()
  } as const
};

export async function pageCreateHandler(params: any) {
  const created = await basePrisma.page.create({
    data: { page_name: params.page_name, page_url: params.page_url }
  });
  return { success: true, data: created };
}

/* DELETE PAGE */
export const pageDeleteSchema = {
  description: 'Supprime une page et ses liaisons',
  inputSchema: { page_id: z.string() } as const
};

export async function pageDeleteHandler(params: any) {
  const existing = await basePrisma.page.findUnique({ where: { page_id: params.page_id } });
  if (!existing) return { success: false, error: `Page ${params.page_id} introuvable` };

  await basePrisma.eventOnPage.deleteMany({ where: { event_on_page_pageId: params.page_id } });
  await basePrisma.variableOnPage.deleteMany({ where: { var_on_page_pageId: params.page_id } });
  await basePrisma.page.delete({ where: { page_id: params.page_id } });

  return { success: true, message: `Page ${params.page_id} supprimée` };
}

/* LIST PAGES */
export const pageListSchema = {
  description: 'Liste toutes les pages',
  inputSchema: {} as const
};

export async function pageListHandler() {
  const pages = await basePrisma.page.findMany({
    orderBy: { page_createdAt: 'desc' }
  });
  return { success: true, count: pages.length, data: pages };
}

/* UPDATE PAGE */
export const pageUpdateSchema = {
  description: 'Met à jour une page',
  inputSchema: {
    page_id: z.string(),
    page_name: z.string().optional(),
    page_url: z.string().optional()
  } as const
};

export async function pageUpdateHandler(params: any) {
  const existing = await basePrisma.page.findUnique({ where: { page_id: params.page_id } });
  if (!existing) return { success: false, error: `Page ${params.page_id} introuvable` };

  const data: Record<string, any> = {};
  if (params.page_name) data.page_name = params.page_name;
  if (params.page_url) data.page_url = params.page_url;

  const updated = await basePrisma.page.update({ where: { page_id: params.page_id }, data });
  return { success: true, data: updated };
}

/* SEARCH PAGE */
export const pageSearchSchema = {
  description: 'Recherche des pages par nom ou URL',
  inputSchema: { query: z.string() } as const
};

export async function pageSearchHandler(params: any) {
  const pages = await basePrisma.page.findMany({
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

/* GET FULL CONFIG PAGE */
export const pageGetFullConfigSchema = {
  description: 'Retourne la configuration complète d’une page',
  inputSchema: { page_id: z.string() } as const
};

export async function pageGetFullConfigHandler(params: any) {
  const page = await basePrisma.page.findUnique({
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

/* GET VARIABLES ON PAGE */
export const pageGetVariableSchema = {
  description: 'Retourne toutes les variables liées à une page',
  inputSchema: { page_id: z.string() } as const
};

export async function pageGetVariableHandler(params: any) {
  const vars = await basePrisma.variableOnPage.findMany({
    where: { var_on_page_pageId: params.page_id },
    include: { variable: true }
  });
  return { success: true, count: vars.length, data: vars };
}

/* ADD VARIABLE TO PAGE */
export const pageAddVariableValueSchema = {
  description: 'Ajoute une variable à une page',
  inputSchema: { page_id: z.string(), var_id: z.string() } as const
};

export async function pageAddVariableValueHandler(params: any) {
  const existing = await basePrisma.variableOnPage.findFirst({
    where: {
      var_on_page_pageId: params.page_id,
      var_on_page_variableId: params.var_id
    }
  });
  if (existing) return { success: false, error: 'Déjà liée' };

  const binding = await basePrisma.variableOnPage.create({
    data: {
      var_on_page_pageId: params.page_id,
      var_on_page_variableId: params.var_id
    }
  });
  return { success: true, data: binding };
}

/* REMOVE VARIABLE FROM PAGE */
export const pageRemoveVariableValueSchema = {
  description: 'Supprime une variable d’une page',
  inputSchema: { page_id: z.string(), var_id: z.string() } as const
};

export async function pageRemoveVariableValueHandler(params: any) {
  const binding = await basePrisma.variableOnPage.findFirst({
    where: {
      var_on_page_pageId: params.page_id,
      var_on_page_variableId: params.var_id
    }
  });
  if (!binding) return { success: false, error: 'Non liée' };

  await basePrisma.variableOnPage.delete({ where: { var_on_page_id: binding.var_on_page_id } });
  return { success: true, message: `Variable ${params.var_id} supprimée de la page` };
}

/* ============================================================
   =========================== EVENT ==========================
============================================================ */

/* CREATE EVENT */
export const eventCreateSchema = {
  description: 'Crée un nouvel événement',
  inputSchema: {
    event_name: z.string(),
    event_description: z.string().optional()
  } as const
};

export async function eventCreateHandler(params: any) {
  const created = await basePrisma.event.create({
    data: {
      event_name: params.event_name,
      event_description: params.event_description ?? null
    }
  });
  return { success: true, data: created };
}

/* DELETE EVENT */
export const eventDeleteSchema = {
  description: 'Supprime un événement et ses liaisons',
  inputSchema: { event_id: z.string() } as const
};

export async function eventDeleteHandler(params: any) {
  const existing = await basePrisma.event.findUnique({ where: { event_id: params.event_id } });
  if (!existing) return { success: false, error: `Event ${params.event_id} introuvable` };

  await basePrisma.variableOnEvent.deleteMany({ where: { var_on_event_eventId: params.event_id } });
  await basePrisma.eventOnPage.deleteMany({ where: { event_on_page_eventId: params.event_id } });
  await basePrisma.event.delete({ where: { event_id: params.event_id } });

  return { success: true, message: `Event ${params.event_id} supprimé` };
}

/* LIST EVENTS */
export const eventListSchema = {
  description: 'Liste tous les événements',
  inputSchema: {} as const
};

export async function eventListHandler() {
  const events = await basePrisma.event.findMany({
    orderBy: { event_createdAt: 'desc' }
  });
  return { success: true, count: events.length, data: events };
}

/* UPDATE EVENT */
export const eventUpdateSchema = {
  description: 'Met à jour un événement',
  inputSchema: {
    event_id: z.string(),
    event_name: z.string().optional(),
    event_description: z.string().optional()
  } as const
};

export async function eventUpdateHandler(params: any) {
  const existing = await basePrisma.event.findUnique({ where: { event_id: params.event_id } });
  if (!existing) return { success: false, error: `Event ${params.event_id} introuvable` };

  const data: Record<string, any> = {};
  if (params.event_name) data.event_name = params.event_name;
  if (params.event_description) data.event_description = params.event_description;

  const updated = await basePrisma.event.update({ where: { event_id: params.event_id }, data });
  return { success: true, data: updated };
}

/* SEARCH EVENT */
export const eventSearchSchema = {
  description: 'Recherche des événements par nom ou description',
  inputSchema: { query: z.string() } as const
};

export async function eventSearchHandler(params: any) {
  const events = await basePrisma.event.findMany({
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

/* GET FULL CONFIG EVENT */
export const eventGetFullConfigSchema = {
  description: 'Retourne la configuration complète d’un événement',
  inputSchema: { event_id: z.string() } as const
};

export async function eventGetFullConfigHandler(params: any) {
  const event = await basePrisma.event.findUnique({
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

/* GET VARIABLES ON EVENT */
export const eventGetVariableSchema = {
  description: 'Retourne toutes les variables liées à un événement',
  inputSchema: { event_id: z.string() } as const
};

export async function eventGetVariableHandler(params: any) {
  const vars = await basePrisma.variableOnEvent.findMany({
    where: { var_on_event_eventId: params.event_id },
    include: { variable: true }
  });
  return { success: true, count: vars.length, data: vars };
}

/* ADD VARIABLE TO EVENT */
export const eventAddVariableValueSchema = {
  description: 'Ajoute une variable à un événement',
  inputSchema: { event_id: z.string(), var_id: z.string() } as const
};

export async function eventAddVariableValueHandler(params: any) {
  const existing = await basePrisma.variableOnEvent.findFirst({
    where: {
      var_on_event_eventId: params.event_id,
      var_on_event_variableId: params.var_id
    }
  });
  if (existing) return { success: false, error: 'Déjà liée' };

  const binding = await basePrisma.variableOnEvent.create({
    data: {
      var_on_event_eventId: params.event_id,
      var_on_event_variableId: params.var_id
    }
  });
  return { success: true, data: binding };
}

/* REMOVE VARIABLE FROM EVENT */
export const eventRemoveVariableValueSchema = {
  description: 'Supprime une variable d’un événement',
  inputSchema: { event_id: z.string(), var_id: z.string() } as const
};

export async function eventRemoveVariableValueHandler(params: any) {
  const binding = await basePrisma.variableOnEvent.findFirst({
    where: {
      var_on_event_eventId: params.event_id,
      var_on_event_variableId: params.var_id
    }
  });
  if (!binding) return { success: false, error: 'Non liée' };

  await basePrisma.variableOnEvent.delete({ where: { var_on_event_id: binding.var_on_event_id } });
  return { success: true, message: `Variable ${params.var_id} supprimée de l'événement` };
}

/* ============================================================
   ========================== JOURNEY ==========================
============================================================ */

/* CREATE JOURNEY */
export const journeyCreateSchema = {
  description: 'Crée une nouvelle journey',
  inputSchema: {
    journey_name: z.string(),
    journey_description: z.string().optional()
  } as const
};

export async function journeyCreateHandler(params: any) {
  const created = await basePrisma.journey.create({
    data: {
      journey_name: params.journey_name,
      journey_description: params.journey_description ?? null
    }
  });
  return { success: true, data: created };
}

/* DELETE JOURNEY */
export const journeyDeleteSchema = {
  description: 'Supprime une journey et ses liaisons aux pages',
  inputSchema: { journey_id: z.string() } as const
};

export async function journeyDeleteHandler(params: any) {
  const existing = await basePrisma.journey.findUnique({
    where: { journey_id: params.journey_id }
  });
  if (!existing) return { success: false, error: `Journey ${params.journey_id} introuvable` };

  // Supprime les liaisons pages-journey
  await basePrisma.page.updateMany({
    where: { journeyId: params.journey_id },
    data: { journeyId: null }
  });

  await basePrisma.journey.delete({ where: { journey_id: params.journey_id } });
  return { success: true, message: `Journey ${params.journey_id} supprimée` };
}

/* LIST JOURNEYS */
export const journeyListSchema = {
  description: 'Liste toutes les journeys',
  inputSchema: {} as const
};

export async function journeyListHandler() {
  const journeys = await basePrisma.journey.findMany({
    orderBy: { journey_createdAt: 'desc' }
  });
  return { success: true, count: journeys.length, data: journeys };
}

/* UPDATE JOURNEY */
export const journeyUpdateSchema = {
  description: 'Met à jour une journey',
  inputSchema: {
    journey_id: z.string(),
    journey_name: z.string().optional(),
    journey_description: z.string().optional()
  } as const
};

export async function journeyUpdateHandler(params: any) {
  const existing = await basePrisma.journey.findUnique({
    where: { journey_id: params.journey_id }
  });
  if (!existing) return { success: false, error: `Journey ${params.journey_id} introuvable` };

  const data: Record<string, any> = {};
  if (params.journey_name) data.journey_name = params.journey_name;
  if (params.journey_description) data.journey_description = params.journey_description;

  const updated = await basePrisma.journey.update({
    where: { journey_id: params.journey_id },
    data
  });
  return { success: true, data: updated };
}

/* SEARCH JOURNEY */
export const journeySearchSchema = {
  description: 'Recherche des journeys par nom ou description',
  inputSchema: { query: z.string() } as const
};

export async function journeySearchHandler(params: any) {
  const journeys = await basePrisma.journey.findMany({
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

/* GET FULL CONFIG JOURNEY */
export const journeyGetFullConfigSchema = {
  description: 'Retourne la configuration complète d’une journey avec ses pages, events et variables',
  inputSchema: { journey_id: z.string() } as const
};

export async function journeyGetFullConfigHandler(params: any) {
  const journey = await basePrisma.journey.findUnique({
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

/* ADD PAGE TO JOURNEY */
export const journeyAddPageSchema = {
  description: 'Ajoute une page à une journey',
  inputSchema: {
    journey_id: z.string(),
    page_id: z.string()
  } as const
};

export async function journeyAddPageHandler(params: any) {
  const page = await basePrisma.page.findUnique({ where: { page_id: params.page_id } });
  if (!page) return { success: false, error: `Page ${params.page_id} introuvable` };

  const updated = await basePrisma.page.update({
    where: { page_id: params.page_id },
    data: { journeyId: params.journey_id }
  });

  return { success: true, data: updated };
}

/* REMOVE PAGE FROM JOURNEY */
export const journeyRemovePageSchema = {
  description: 'Retire une page d’une journey',
  inputSchema: {
    journey_id: z.string(),
    page_id: z.string()
  } as const
};

export async function journeyRemovePageHandler(params: any) {
  const page = await basePrisma.page.findUnique({ where: { page_id: params.page_id } });
  if (!page) return { success: false, error: `Page ${params.page_id} introuvable` };

  await basePrisma.page.update({
    where: { page_id: params.page_id },
    data: { journeyId: null }
  });

  return { success: true, message: `Page ${params.page_id} retirée de la journey` };
}

/* GET PAGES OF JOURNEY */
export const journeyGetPagesSchema = {
  description: 'Retourne toutes les pages associées à une journey',
  inputSchema: { journey_id: z.string() } as const
};

export async function journeyGetPagesHandler(params: any) {
  const pages = await basePrisma.page.findMany({
    where: { journeyId: params.journey_id },
    orderBy: { page_createdAt: 'asc' }
  });
  return { success: true, count: pages.length, data: pages };
}

/* REORDER PAGES IN JOURNEY (OPTIONNEL) */
export const journeyReorderPagesSchema = {
  description: 'Met à jour l’ordre des pages dans une journey',
  inputSchema: {
    journey_id: z.string(),
    orderedPageIds: z.array(z.string())
  } as const
};

export async function journeyReorderPagesHandler(params: any) {
  const updates = await Promise.all(
    params.orderedPageIds.map((id: string, index: number) =>
      basePrisma.page.update({
        where: { page_id: id },
        data: { page_order: index + 1 }
      })
    )
  );

  return { success: true, count: updates.length };
}
