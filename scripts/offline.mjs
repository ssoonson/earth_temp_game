// Build a self-contained HTML file from the project's named imports and local images.
import fs from 'node:fs'
import path from 'node:path'
const read=p=>fs.readFileSync(p,'utf8')
const visited=new Set()
function bundle(file){
 if(visited.has(file))return ''
 visited.add(file)
 let deps=''
 const code=read(file).replace(/^import\s+(.+?)\s+from\s+['"](.+?)['"];?\s*$/gm,(_,name,link)=>{
  const p=path.join(path.dirname(file),link)
  if(p.endsWith('.json'))deps+='const '+name+'='+read(p)+';\n'
  else deps+=bundle(p)
  return ''
 }).replace(/^export /gm,'')
 return deps+'\n'+code+'\n;\n'
}
const app=bundle('src/main.js')
new Function(app)
const html=read('index.html').replace(/<link rel="stylesheet" href="(.*?)">/g,(_,p)=>'<style>'+read(p).replace(/url\('(.*?)'\)/g,(_,url)=>"url('data:image/webp;base64,"+fs.readFileSync(path.join(path.dirname(p),url)).toString('base64')+"')")+'</style>').replace(/<script.*?<\/script>/,()=>'<script>(()=>{\n"use strict";\n'+app+'\n})()</script>')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
console.log('Offline build OK',visited.size,'modules')
