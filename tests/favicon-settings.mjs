import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Liquid} from 'liquidjs';
process.env.RENDER_ONLY='1';
const {renderPage,globals}=await import('./fixture-server.mjs');
const root=new URL('../',import.meta.url);
const schema=JSON.parse(await readFile(new URL('config/settings_schema.json',root),'utf8'));
const identity=schema.find(group=>group.name==='Videira — Identidade');
const field=identity.settings.find(setting=>setting.id==='favicon');
assert.equal(field.type,'image_picker');assert.equal(field.label,'Favicon');
assert.ok(field.info.includes('96 × 96'));assert.ok(field.info.includes('PNG'));
assert.equal(schema.flatMap(group=>group.settings||[]).filter(setting=>setting.id==='favicon').length,1);
assert.ok(identity.settings.some(setting=>setting.id==='brand_logo'&&setting.type==='image_picker'));
const layout=await readFile(new URL('layout/theme.liquid',root),'utf8');
assert.equal((layout.match(/rel="icon"/g)||[]).length,1);
assert.equal(/rel="(?:shortcut icon|apple-touch-icon)"/.test(layout),false);
assert.equal(layout.includes('videira-favicon-'),false,'remove hardcoded declarations');
const start=layout.indexOf('{% if settings.favicon');
const block=layout.slice(start,layout.indexOf('{% endif %}',start)+'{% endif %}'.length);
assert.ok(start<layout.indexOf('</head>'));
const engine=new Liquid();
let transformations=[];
engine.registerFilter('image_url',(image,...args)=>{
 const params=Object.fromEntries(args);transformations.push(params);
 const url=new URL(image.src);for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
 return url.href;
});
for(const size of [96,192,512]){
 const html=await engine.parseAndRender(block,{settings:{favicon:{src:'https://cdn.shopify.com/s/files/1/test/files/favicon.png',width:size,height:size}}});
 const outputSize=Math.min(192,size);
 assert.ok(html.includes(`sizes="${outputSize}x${outputSize}"`));
 assert.deepEqual(transformations.at(-1),{width:outputSize,height:outputSize,crop:'center'});
 assert.ok(html.includes('https://cdn.shopify.com/'));
}
for(const favicon of [undefined,null,'']){
 assert.equal((await engine.parseAndRender(block,{settings:{favicon,brand_logo:{src:'https://example.test/logo.png'}}})).trim(),'');
}
const pages=['index','collection','product','cart','search','404','page','list-collections','collection.descobrir','collection.informacoes'];
const body=html=>html.slice(html.indexOf('<body'));
const icon=html=>html.match(/<link rel="icon"[^>]*>/g)||[];
for(const type of pages){
 const settings={...globals(type).settings,brand_logo:{src:'/independent-logo.png'}};
 const original=await renderPage(type,{settings});
 const first=await renderPage(type,{settings:{...settings,favicon:{src:'https://cdn.shopify.com/favicon-one.png',width:192,height:192}}});
 const second=await renderPage(type,{settings:{...settings,favicon:{src:'https://cdn.shopify.com/favicon-two.png',width:96,height:96}}});
 const removed=await renderPage(type,{settings:{...settings,favicon:null}});
 assert.equal(icon(first).length,1,type);assert.ok(icon(first)[0].includes('favicon-one.png'));
 assert.equal(icon(second).length,1,type);assert.ok(icon(second)[0].includes('favicon-two.png'));
 assert.equal(icon(removed).length,0,type);
 assert.equal(body(first),body(original),type+' body unchanged when selecting favicon');
 assert.equal(body(second),body(original),type+' body unchanged when replacing favicon');
 assert.equal(body(removed),body(original),type+' body unchanged when removing favicon');
}
console.log('PASS favicon: independent image picker, 96/192px public image URLs, one declaration, replacement/removal across 10 templates; logo and page bodies unchanged.');
