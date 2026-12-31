const r=require('./fau-tabs-before/_report.json');
for(const k of Object.keys(r)){ for(const s of r[k].shots){
  console.log('==',k,s.file.split('/').pop(),'view='+s.view);
  console.log(' warp',JSON.stringify(s.warp),'uni',JSON.stringify(s.uni));
  console.log(' scrollers:',(s.scrollers||[]).map(x=>x.n+'('+x.sh+'/'+x.ch+','+x.ovY+')').join(' | '));
  console.log(' clipped:',(s.clipped||[]).length, (s.clipped||[]).slice(0,10).map(x=>x.n+':'+x.top+'-'+x.bottom+(x.t?' "'+x.t+'"':'')).join(' ; '));
  console.log(' tiny:',(s.tiny||[]).length,(s.tiny||[]).slice(0,8).map(x=>x.t+'='+x.fs).join(' ; '));
  console.log(' horiz:',JSON.stringify(s.horiz));
}}

