// Serves the finished build in dist/ for the tests.
import { preview } from 'astro';

await preview({ logLevel: 'error', server: { port: 4329 } });
