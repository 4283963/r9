import type { Response } from 'express';

export class SseBus {
  private static instance: SseBus;
  private clients = new Set<Response>();

  private constructor() {}

  static getInstance(): SseBus {
    if (!SseBus.instance) SseBus.instance = new SseBus();
    return SseBus.instance;
  }

  register(res: Response) {
    this.clients.add(res);
    res.req.on('close', () => this.clients.delete(res));
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write('retry: 10000\n\n');
    res.write(`data: ${JSON.stringify({ event: 'connected' })}\n\n`);
  }

  broadcast(event: string, data: unknown) {
    const payload = `data: ${JSON.stringify({ event, data })}\n\n`;
    for (const client of this.clients) {
      try {
        client.write(payload);
      } catch {
        this.clients.delete(client);
      }
    }
  }
}

export const sseBus = SseBus.getInstance();
