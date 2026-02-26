import type {ServerResponse} from "http";
import type {IncomingMessage} from "node:http";
import type {OrderResponse} from "./types.ts";

type NextFunction = (err?: unknown) => void;

// Change configuration here:
const API_URL = '';
const ACCESS_TOKEN = '';

export function exampleServerMiddleware(req: IncomingMessage, res: ServerResponse, next: NextFunction) {
    if (req.url === '/api/example' && req.method === 'POST') {
        try {
            let body = '';

            req.on('data', (chunk: string) => {
                body += chunk;
            });

            req.on('end', async () => {
                const apiResponse = await fetch(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/hal+json',
                        'Accept-language': 'en',
                        'Authorization': `Bearer ${ACCESS_TOKEN}`,
                        'Content-Type': 'application/json',
                        'User-agent': 'RocketAssistanceDriverApp/PartnerIntegration',
                    },
                    body,
                });
                const orderResponse = await apiResponse.json() as OrderResponse;

                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({message: 'Success', received: orderResponse}));
            });
        } catch (e) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({message: e.message}));
        }
    } else {
        next();
    }
}
