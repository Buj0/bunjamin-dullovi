import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const out=new URL('../../outputs/',import.meta.url);mkdirSync(out,{recursive:true});
let html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8');
const image='data:image/webp;base64,'+readFileSync(new URL('./public/images/bank-hotel.webp',import.meta.url)).toString('base64');
html=html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,src)=>'<script type="module">'+readFileSync(new URL('./dist'+src,import.meta.url),'utf8').replaceAll('/images/bank-hotel.webp',image).replaceAll('</script','<\\/script')+'</script>');
html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,src)=>'<style>'+readFileSync(new URL('./dist'+src,import.meta.url),'utf8')+'</style>');
html=html.replaceAll('/fonts/inter-latin.woff2','data:font/woff2;base64,'+readFileSync(new URL('./public/fonts/inter-latin.woff2',import.meta.url)).toString('base64'));
html=html.replace('href="/favicon.svg"','href="data:image/svg+xml,'+encodeURIComponent(readFileSync(new URL('./public/favicon.svg',import.meta.url),'utf8'))+'"');
writeFileSync(new URL('Bunjamin-Dullovi-Preview.html',out),html);
console.log('Standalone preview exported.');

