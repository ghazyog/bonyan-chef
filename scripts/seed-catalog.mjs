import {readFileSync,writeFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../seed/catalog.json',import.meta.url),'utf8'));
const quote=x=>"'"+JSON.stringify(x).replaceAll("'","''")+"'";
const sql=["INSERT OR IGNORE INTO settings (id,name,tagline,color) VALUES (1,'تغذية بنيان','وجباتك وأهدافك الغذائية اليومية','#234B3C');",...data.ingredients.map(i=>`INSERT OR IGNORE INTO ingredients_catalog (id,data) VALUES ('${i.id}',${quote(i)});`),...data.recipes.map(r=>`INSERT OR IGNORE INTO recipes_catalog (id,data,state,revision) VALUES ('${r.id}',${quote(r)},'${r.state}',${r.revision});`)];
writeFileSync(new URL('../seed/seed.sql',import.meta.url),sql.join('\n'));
