import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { extractMealWithAi, resolveAiConfig, type AiConfig } from './aiMealExtractor';

const ROUTE = '/api/analyze-meal';
const MAX_BODY_BYTES = 8 * 1024;
const MAX_DESCRIPTION_CHARS = 1000;

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    // Keep draining oversized bodies so the 413 response can still be delivered.
    if (size <= MAX_BODY_BYTES) chunks.push(chunk as Buffer);
  }
  return size > MAX_BODY_BYTES ? null : Buffer.concat(chunks).toString('utf8');
}

function createHandler(config: AiConfig | null): Connect.NextHandleFunction {
  return async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return sendJson(res, 405, { error: 'Use POST' });
    }
    // Requiring JSON forces a CORS preflight, so other websites cannot spend the API key.
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return sendJson(res, 415, { error: 'Send application/json' });
    }
    if (!config) {
      return sendJson(res, 503, { error: 'AI is not configured' });
    }

    let payload: Record<string, unknown>;
    try {
      const raw = await readBody(req);
      if (raw === null) return sendJson(res, 413, { error: 'Request is too large' });
      payload = JSON.parse(raw) ?? {};
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON' });
    }

    const read = (key: string) => {
      const value = payload[key];
      return typeof value === 'string' ? value.trim() : '';
    };
    const description = read('description');
    if (!description || description.length > MAX_DESCRIPTION_CHARS) {
      return sendJson(res, 400, {
        error: `description must be 1-${MAX_DESCRIPTION_CHARS} characters`,
      });
    }

    try {
      const meal = await extractMealWithAi(
        {
          description,
          clarificationQuestion: read('clarificationQuestion').slice(0, 200),
          clarificationAnswer: read('clarificationAnswer').slice(0, 200),
        },
        config
      );
      sendJson(res, 200, meal);
    } catch (error) {
      console.error(`[analyze-meal] ${error instanceof Error ? error.message : 'failed'}`);
      sendJson(res, 502, { error: 'AI analysis failed' });
    }
  };
}

/** Serves POST /api/analyze-meal from `vite` and `vite preview`, keeping keys on the server. */
export function mealApiPlugin(env: Record<string, string | undefined>): Plugin {
  const config = resolveAiConfig(env);
  const status = config
    ? `[analyze-meal] Live AI enabled with model "${config.model}"`
    : '[analyze-meal] AI not configured, the app will use Demo Mode (see .env.example)';

  return {
    name: 'nutrighar-meal-api',
    configureServer(server) {
      server.config.logger.info(status);
      server.middlewares.use(ROUTE, createHandler(config));
    },
    configurePreviewServer(server) {
      server.config.logger.info(status);
      server.middlewares.use(ROUTE, createHandler(config));
    },
  };
}
