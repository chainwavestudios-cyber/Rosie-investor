import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';

export default defineConfig({
 plugins:[react()],
 resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},
 server:{host:'127.0.0.1',proxy:{
  '/api/insureiq':{target:'http://127.0.0.1:3000'},
  '/auth/core':{target:'http://127.0.0.1:3000'},
 }},
 build:{sourcemap:false},
});
