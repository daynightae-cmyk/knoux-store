import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile, realpath, readdir, readlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { inspectBuild, startOwnedServer, stopOwnedServer, verifyServedAsset } from './css-integrity.mjs';

const phase = process.argv[2] ?? 'before';
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after');
const root = process.cwd();
const git = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';
const quick = process.argv.includes('--quick');
const directory = join(root, 'references/visual-v4-verified', phase + (quick ? '-quick' : ''));
await mkdir(directory, { recursive: true });
const viewports = [[1904,880],[1600,1000],[1440,900],[1366,768],[1280,800],[1024,1366],[820,1180],[768,1024],[430,932],[390,844],[375,812],[360,800]];
const routes = ['/', '/products', '/products/knoux-one', '/build', '/build/providers', '/build/ai/models', '/build/ai/router', '/build/terminal', '/build/engineering', '/command', '/command/analytics', '/command/google', '/command/social', '/command/campaigns', '/command/reports', '/command/leads', '/command/clients', '/command/connections', '/command/communities', '/command/automations', '/command/intelligence', '/command/creative', '/command/settings', '/growth', '/wordpress', '/creative', '/creative/art-direction', '/creative/brand-identity', '/web', '/engineering', '/solutions', '/login', '/register', '/account'];
const buildDirectory = resolve(root, process.env.NEXT_DIST_DIR ?? '.next');
const nextVersion = JSON.parse(await readFile(join(root,'node_modules/next/package.json'),'utf8')).version;
const disk = await inspectBuild(buildDirectory);
const server = await startOwnedServer(root, Number(process.env.KNOUX_V4_PORT ?? 4470));
const browser = await chromium.launch({channel: 'chrome'});
const report = { phase, head: server.provenance.head, buildId: (await readFile(join(buildDirectory, 'BUILD_ID'), 'utf8')).trim(), measuredAt: new Date().toISOString(), provenance: server.provenance, disk, records: [] };
const checkedAssets = new Map();
// These authenticated read endpoints explicitly refuse the anonymous capture context.
const anonymousEndpoints = new Set(['/api/build/ai/models','/api/build/ai/providers','/api/build/bridge/status',
  '/api/build/context','/api/build/environment','/api/build/git','/api/build/integrations',
  '/api/build/project','/api/build/provider-os','/api/wordpress/operations']);
/**
 * The Windows ownership probe.
 *
 * This used to ask `Get-NetTCPConnection` for the listener on the capture
 * port. That cmdlet enumerates every TCP connection on the machine through
 * CIM, which costs seconds on a quiet host and tens of seconds on a busy one
 * — it blew the 30 second budget on a loaded machine and killed the capture
 * with "Provenance inspector timeout" before a third of the matrix was
 * written, while the machine was also running the browser suite.
 *
 * The same fact is available in tens of milliseconds. `netstat.exe -ano -p
 * TCP` prints the listening socket and the PID that owns it, and
 * `scripts/css-integrity.mjs` already uses exactly that call for the
 * identical ownership assertion. Only the process metadata still needs CIM,
 * and a single-PID `Win32_Process` query is fast.
 *
 * The worker is kept alive for the whole capture because starting Windows
 * PowerShell costs seconds on its own, and the capture observes ownership
 * once per route per viewport.
 *
 * Requests are serialised through a promise chain. Without that, a request
 * that arrived while a slower one was still in flight would overwrite the
 * pending slot, and the worker's next line of output would be handed to the
 * wrong caller.
 */
function ownerInspector() {
  if(process.platform!=='win32')return {observe:async()=>server.provenance,close:async()=>{}};
  const code=`$ErrorActionPreference='Stop'; while($captureCommand=[Console]::ReadLine()){if($captureCommand -eq 'QUIT'){break}; $verifiedProcess=Get-CimInstance Win32_Process -Filter 'ProcessId=${server.child.pid}'; $verifiedOwner=0; foreach($verifiedLine in (& netstat.exe -ano -p TCP)){ if($verifiedLine -match '^\\s*TCP\\s+\\S+:${server.provenance.port}\\s+\\S+\\s+LISTENING\\s+(\\d+)\\s*$'){ $verifiedOwner=[int]$Matches[1]; break } }; [pscustomobject]@{pid=$verifiedProcess.ProcessId; startedAt=$verifiedProcess.CreationDate.ToUniversalTime().ToString('o'); commandLine=$verifiedProcess.CommandLine; owner=$verifiedOwner} | ConvertTo-Json -Compress | ForEach-Object {[Console]::WriteLine($_)}}`;
  const worker=spawn('C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',['-NoProfile','-Command',code],{stdio:['pipe','pipe','pipe'],windowsHide:true});
  const lines=createInterface({input:worker.stdout});
  let pending=null;
  let fatal=null;
  let chain=Promise.resolve();
  lines.on('line',line=>{
    if(!pending)return;
    const request=pending;
    pending=null;
    clearTimeout(request.timer);
    try{request.accept(JSON.parse(line));}catch(error){request.reject(error);}
  });
  const fail=(error)=>{
    fatal=error;
    if(pending){const request=pending;pending=null;clearTimeout(request.timer);request.reject(error);}
  };
  worker.once('exit',()=>fail(new Error('Provenance inspector exited')));
  worker.stderr.on('data',chunk=>fail(new Error(`Provenance inspector failed: ${String(chunk).trim()}`)));
  worker.stdin.on('error',()=>{});
  const request=()=>new Promise((accept,reject)=>{
    const entry={accept,reject,timer:null};
    entry.timer=setTimeout(()=>{
      if(pending===entry)pending=null;
      reject(new Error('Provenance inspector timeout'));
    },30000);
    pending=entry;
    worker.stdin.write('OBSERVE\n');
  });
  return {
    observe:()=>{
      const next=chain.then(()=>{if(fatal)throw fatal;return request();},()=>{if(fatal)throw fatal;return request();});
      chain=next.then(()=>undefined,()=>undefined);
      return next;
    },
    close:async()=>{lines.close();worker.kill();},
  };
}
const inspector=ownerInspector();
let linuxStartTicks;
const observeOwner = async () => {
  if (server.child.exitCode !== null) throw new Error('Intended server exited');
  const head = execFileSync(git, ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
  if (head !== report.head) throw new Error('HEAD changed during capture');
  if((await readFile(join(buildDirectory,'BUILD_ID'),'utf8')).trim()!==report.buildId)throw new Error('Build replaced during capture');
  if(execFileSync(git,['status','--porcelain','--','src'],{encoding:'utf8'}).trim())throw new Error('Uncommitted application source during capture');
  if (process.platform !== 'win32') {
    const processDirectory = `/proc/${server.child.pid}`;
    const [checkout, command, descriptors, sockets, stat, executable] = await Promise.all([
      realpath(`${processDirectory}/cwd`), readFile(`${processDirectory}/cmdline`, 'utf8'),
      readdir(`${processDirectory}/fd`), readFile('/proc/net/tcp', 'utf8'), readFile(`${processDirectory}/stat`, 'utf8'),
      realpath(`${processDirectory}/exe`),
    ]);
    const links = await Promise.all(descriptors.map(async descriptor => {
      try { return await readlink(`${processDirectory}/fd/${descriptor}`); } catch { return ''; }
    }));
    const portHex = server.provenance.port.toString(16).toUpperCase().padStart(4,'0');
    const owner = sockets.split('\n').slice(1).map(line => line.trim().split(/\s+/))
      .some(columns => columns[1]?.endsWith(`:${portHex}`) && columns[3] === '0A' && links.includes(`socket:[${columns[9]}]`));
    // Next sets process.title; Linux exposes that replacement through /proc/cmdline.
    const commandLine = command.replaceAll('\0',' ').trim();
    const commandMatches = command.includes(server.provenance.entry) || commandLine === `next-server (v${nextVersion})`;
    const cwdMatches = checkout === await realpath(root);
    const executableMatches = executable === await realpath(process.execPath);
    const kernelStartTicks = stat.slice(stat.lastIndexOf(')')+2).split(' ')[19];
    if(!linuxStartTicks)linuxStartTicks=kernelStartTicks;
    if (!owner || !cwdMatches || !executableMatches || !commandMatches || linuxStartTicks!==kernelStartTicks) throw new Error(`Linux capture ownership mismatch: socket=${owner}, cwd=${cwdMatches}, executable=${executableMatches}, command=${commandMatches}`);
    return {...server.provenance, checkout, commandLine:command.replaceAll('\0',' '),
      kernelStartTicks, owner:server.child.pid, observedAt:new Date().toISOString()};
  }
  const observed = await inspector.observe();
  if (observed.owner !== server.child.pid || observed.pid !== server.child.pid || !observed.commandLine.includes(server.provenance.entry)) throw new Error('Capture server ownership changed');
  return {...observed, checkout:root, head, port:server.provenance.port, observedAt:new Date().toISOString()};
};
try {
  for (const asset of disk.assets) checkedAssets.set(asset.href, await verifyServedAsset(server.base, buildDirectory, asset.href));
  for (const route of routes.filter(route => !quick || ['/', '/products/knoux-one', '/command', '/command/connections', '/creative', '/growth', '/wordpress', '/build/providers'].includes(route))) {
    const context = await browser.newContext({reducedMotion:'reduce',deviceScaleFactor:1});
    for (const [width,height] of viewports.filter(([width])=>!quick||[1440,390].includes(width))) {
      const owner = await observeOwner();
      const page = await context.newPage();
      await page.setViewportSize({width,height});
      const consoleErrors = [], pageErrors = [], failedResponses = [];
      page.on('console', event => {
        if(event.type()==='error') {
          let pathname = '';
          try { pathname = new URL(event.location().url).pathname; } catch { /* Non-resource console messages have no URL. */ }
          consoleErrors.push({text:event.text(),pathname});
        }
      });
      page.on('pageerror', error => pageErrors.push(error.message));
      page.on('response', response => {if(response.status()>=400)failedResponses.push({url:new URL(response.url()).pathname,status:response.status()});});
      const response = await page.goto(server.base+route,{waitUntil:'load',timeout:30000});
      if(route.startsWith('/products/')) {
        await page.locator('.product-arrival').waitFor({state:'hidden',timeout:10000});
        await page.waitForFunction(()=>[...document.querySelectorAll('.product-hero__identity > *')].every(node=>getComputedStyle(node).opacity==='1'));
      }
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(accept=>requestAnimationFrame(()=>requestAnimationFrame(accept)));});
      const hrefs = await page.locator('link[rel="stylesheet"]').evaluateAll(nodes=>nodes.map(node=>new URL(node.href).pathname));
      if (!hrefs.length || response?.status()!==200) throw new Error(`Unstyled or unavailable route ${route}`);
      const css = [];
      for(const href of hrefs){const proof=await verifyServedAsset(server.base,buildDirectory,href);checkedAssets.set(href,proof);css.push(proof);}
      const metrics = await page.evaluate(()=>{
        const bounds=document.documentElement;
        const elements=[...document.querySelectorAll('main *')].filter(node=>(node instanceof HTMLElement) && (node.getBoundingClientRect().width > 0));
        const boxed=elements.filter(node=>{const style=getComputedStyle(node);return ['Top','Right','Bottom','Left'].every(edge=>parseFloat(style[`border${edge}Width`])>0)&&node.getBoundingClientRect().width>80;}).map(node=>({tag:node.tagName,className:node.className}));
        const tiny=elements.filter(node=>node.children.length===0&&node.textContent.trim().length>2&&parseFloat(getComputedStyle(node).fontSize)<12).map(node=>({className:node.className,fontSize:getComputedStyle(node).fontSize,text:node.textContent.trim().slice(0,70)}));
        return {overflow:Math.max(0,bounds.scrollWidth-bounds.clientWidth),docHeight:bounds.scrollHeight,boxed,tiny,starfieldCount:document.querySelectorAll('canvas[data-store-starfield],canvas.store-starfield,canvas[data-testid="store-starfield"]').length};
      });
      const file=(route==='/'?'home':route.slice(1).replaceAll('/','-'))+`-${width}x${height}.png`;
      await page.screenshot({path:join(directory,file),fullPage:false});
      const authRefusals = failedResponses.filter(response=>response.status===401&&anonymousEndpoints.has(response.url));
      const unexpectedResponses = failedResponses.filter(response=>!authRefusals.includes(response));
      const unexpectedConsoleErrors = consoleErrors.filter(error=>!(error.text==='Failed to load resource: the server responded with a status of 401 (Unauthorized)'&&authRefusals.some(response=>response.url===error.pathname)));
      report.records.push({route,finalRoute:new URL(page.url()).pathname,viewport:{width,height},status:response.status(),file,owner,buildId:report.buildId,cssIntegrity:'PASS',css,...metrics,consoleErrors,pageErrors,failedResponses,authRefusals,unexpectedResponses,unexpectedConsoleErrors});
      await page.close();
      await writeFile(join(directory,'capture-matrix.json'),JSON.stringify(report,null,2)+'\n');
      console.log(`${phase} ${route} ${width}x${height} HTTP200 CSS_PASS overflow=${metrics.overflow} boxes=${metrics.boxed.length} tiny=${metrics.tiny.length}`);
    }
    await context.close();
  }
} finally {await inspector.close();await browser.close();await stopOwnedServer(server.child);}
console.log(`${phase} captured ${report.records.length}; overflow=${report.records.filter(record=>record.overflow>0).length}, pageErrors=${report.records.filter(record=>record.pageErrors.length>0).length}`);
if(report.records.some(record=>record.overflow>1||record.pageErrors.length||record.unexpectedConsoleErrors.length||record.unexpectedResponses.length||record.starfieldCount!==1))throw new Error('Visual matrix contains a geometry, runtime, stylesheet or global sky regression');
