import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'

test('GitHub Pages 하위 경로에서 모든 모듈과 이미지가 빌드 없이 연결된다',()=>{
 const root=new URL('https://example.org/earth_temp_game/')
 const seen=new Set()
 function check(ref,base){
  const url=new URL(ref,base)
  assert.ok(url.href.startsWith(root.href),url.href)
  if(seen.has(url.href))return
  seen.add(url.href)
  const file=new URL('../'+url.href.slice(root.href.length),import.meta.url)
  assert.ok(statSync(file).isFile(),url.href)
  if(url.pathname.endsWith('.js')){
   for(const [,source] of readFileSync(file,'utf8').matchAll(/^import\s+.*?from\s+['"]([^'"]+)['"]/gm)){
    assert.match(source,/^\.{1,2}\/.*\.js$/)
    check(source,url)
   }
  }else if(url.pathname.endsWith('.css')){
   for(const [,img] of readFileSync(file,'utf8').matchAll(/url\(['"]?([^)'"]+)['"]?\)/g))check(img,url)
  }
 }
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 for(const [,ref] of html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)=["']([^"']+)["']/g))check(ref,root)
 for(const path of ['src/main.js','src/styles/base.css','src/art/ice.webp','src/data/cards.js']){
  assert.ok(seen.has(new URL(path,root).href),path)
 }
})
