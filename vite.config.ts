import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

/** Gives public/sw.js a new id on every build, so phones drop the old cached version after each deploy. */
function stampServiceWorker(): Plugin {
  return {
    name: 'stamp-service-worker',
    apply: 'build',
    writeBundle(options) {
      const file = join(options.dir ?? '', 'sw.js');
      if (!existsSync(file)) return;
      const build=Date.now().toString(36);
      writeFileSync(file, readFileSync(file, 'utf8').replace('__BUILD_ID__', build));
      const root=options.dir??'';
      const urls:string[]=[];
      function walk(dir:string,prefix:string){for(const entry of readdirSync(dir,{withFileTypes:true})){const path=join(dir,entry.name),url=prefix+'/'+entry.name;if(entry.isDirectory())walk(path,url);else if(/\.(js|css|woff2?|png|jpe?g|webp|svg|ico)$/.test(entry.name))urls.push(url);}}
      walk(join(root,'assets'),'/assets');walk(join(root,'brand'),'/brand');walk(join(root,'dishes'),'/dishes');
      writeFileSync(join(root,'offline-pack.json'),JSON.stringify({build,urls:[...urls,'/food-data/foods.json','/food-data/dishes.json']}));
    },
  };
}

// The Cloudflare plugin runs the Worker (API + D1 + KV) inside `npm run dev`, exactly like production.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src/client', import.meta.url)) } },
  plugins: [react(), tailwindcss(), cloudflare(), stampServiceWorker()],
  server: { port: 5174, strictPort: true },
});
