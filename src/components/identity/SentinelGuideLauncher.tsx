'use client';
import Panel from './SentinelGuidePanel';
import { usePathname } from 'next/navigation';
import { useCallback,useEffect,useRef,useState,useSyncExternalStore } from 'react';
import { KnouxSentinel } from './KnouxSentinel';
import type { RegistryRead } from './sentinel-registry';
import { KnouxThoughtBubble } from './KnouxThoughtBubble';
import { SentinelSpotlight } from './SentinelSpotlight';
import { useCompanionContext } from './useCompanionContext';
import { useCompanionReply } from './useCompanionReply';
import { subscribeSentinelQuiet,sentinelPreferenceSnapshot,sentinelServerSnapshot,SENTINEL_GUIDE_EVENT } from './sentinel-preferences';
import { entryForPage,type GuideEntry,type GuideLanguage } from '@/lib/sentinel/guide';
import type { CompanionContext } from '@/lib/sentinel/companion-contract';
import { HintPolicy } from '@/lib/sentinel/context';
import { guideDirection, guideLanguageTag, type GuideLanguage as LanguageId } from '@/lib/sentinel/languages';
import styles from './SentinelGuide.module.css';
/**
 * Accessible label shown when the mascot itself is hidden. Urdu is a separate
 * language, so it carries its own label rather than inheriting Arabic.
 */
const launcherLabel: Record<LanguageId, string> = {
  en: 'Open Sentinel guide',
  ar: 'افتح دليل Sentinel',
  ur: 'Sentinel رہنما کھولیں',
};
/**
 * The published catalog is identical for every page of a deployment, so a tab
 * fetches it once and reuses it across full navigations. Before this the guide
 * refetched per page view, which both wasted a request per navigation and
 * exhausted the public endpoint's per-address ceiling during browsing bursts.
 */
const catalogCacheKey='knoux-sentinel-catalog-v1';
function loadCatalog():Promise<GuideEntry[]> {
  try {
    const cached=sessionStorage.getItem(catalogCacheKey);
    if(cached){const parsed=JSON.parse(cached) as {expires:number;entries:GuideEntry[]};if(parsed.expires>Date.now())return Promise.resolve(parsed.entries);}
  } catch {}
  return fetch('/api/sentinel/catalog',{credentials:'omit'}).then(async result=>{
    if(!result.ok)throw new Error(`catalog ${result.status}`);
    const entries=(await result.json()).entries as GuideEntry[];
    try { sessionStorage.setItem(catalogCacheKey,JSON.stringify({expires:Date.now()+300000,entries})); } catch {}
    return entries;
  });
}
export function SentinelGuideLauncher({ registry }: { registry: RegistryRead }) {
  const pathname=usePathname();
  const buildWorkspace=pathname==='/build'||pathname.startsWith('/build/');
  const preferences=JSON.parse(useSyncExternalStore(subscribeSentinelQuiet,sentinelPreferenceSnapshot,sentinelServerSnapshot));
  const language:GuideLanguage=preferences.language,key=`${pathname}:${language}`;
  const [open,setOpen]=useState(false),[closing,setClosing]=useState(false),[composerKey,setComposerKey]=useState('');
  const [catalog,setCatalog]=useState<GuideEntry[]>([]),[questionValue,setQuestionValue]=useState({key:'',text:''});
  const [speechActive,setSpeechActive]=useState(false),[dismissed,setDismissed]=useState('');
  const [menuOpen,setMenuOpen]=useState(false);
  const [attention,setAttention]=useState<{key:string;target:HTMLElement|null}>({key,target:null});
  const onAttention=useCallback((target:HTMLElement|null)=>setAttention({key,target}),[key]);
  const closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),policy=useRef(new HintPolicy(12000)),priorOpen=useRef(false);
  const {reply,send,stop,unavailable}=useCompanionReply(pathname,language,preferences.quiet);
  const composing=composerKey===key,question=questionValue.key===key?questionValue.text:'';
  const onIntent=useCallback((context:CompanionContext)=>{
    // Keep editing and same-origin preview hit targets clear while the guide is idle.
    if(buildWorkspace || window.frameElement?.closest('.bo-preview') || menuOpen || preferences.quiet || !preferences.tips || document.activeElement?.closest('form,input,textarea,select,[contenteditable]') || !policy.current.allow(pathname,`${context.target}:${context.section??''}:${context.topic??''}`,Date.now()))return;
    setDismissed('');send(context,'',false);
  },[pathname,preferences.quiet,preferences.tips,send,menuOpen,buildWorkspace]);
  const context=useCompanionContext(pathname,catalog,onIntent,!menuOpen && !open && !composing && preferences.tips && !preferences.quiet && preferences.visible,open||composing||menuOpen,onAttention);
  useEffect(()=>{
    const toggle=document.querySelector('.mobile-toggle');if(!toggle)return;
    const observer=new MutationObserver(()=>{const active=toggle.getAttribute('aria-expanded')==='true';setMenuOpen(active);if(active){stop();setComposerKey('');}});
    observer.observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});return ()=>observer.disconnect();
  },[stop]);
  // VISUAL_R3: the Sentinel's floating mark no longer sits over the Build
  // workspace. Its launch control is docked in the sidebar's lower corner.
  useEffect(()=>{
    const onOpen=(e:Event)=>{const detail=(e as CustomEvent<{open?:boolean}>).detail;if(detail?.open!==false)setOpen(true);};
    window.addEventListener('knoux:sentinel-guide',onOpen);
    return ()=>window.removeEventListener('knoux:sentinel-guide',onOpen);
  },[]);
  useEffect(()=>{
    let alive=true;
    loadCatalog().then(entries=>{if(alive)setCatalog(entries);}).catch(()=>{});
    return ()=>{alive=false;};
  },[]);
  useEffect(()=>{
    if(priorOpen.current && !open)document.querySelector<HTMLButtonElement>('.ks-trigger,[data-sentinel-fallback]')?.focus();
    priorOpen.current=open;document.documentElement.dataset.sentinelGuideOpen=String(open);
    window.dispatchEvent(new CustomEvent(SENTINEL_GUIDE_EVENT,{detail:{open}}));
    return ()=>{if(closeTimer.current)clearTimeout(closeTimer.current);};
  },[open]);
  // The panel is modal, so the only navigation a visitor can trigger while it
  // is open starts inside it (its own published-source links). Those must keep
  // the guide open and re-render it for the new route, which is why `open` is
  // plain state rather than a comparison against the current pathname.
  const close=()=>{if(closing)return;window.speechSynthesis?.cancel();stop();setComposerKey('');setSpeechActive(false);setClosing(true);closeTimer.current=setTimeout(()=>{setOpen(false);setClosing(false);},preferences.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches?0:180);};
  const dismiss=()=>{stop();policy.current.dismiss();setDismissed(key);setComposerKey('');document.querySelector<HTMLButtonElement>('.ks-trigger')?.focus();};
  const activate=()=>{if(open){close();return;}setDismissed('');setComposerKey(key);};
  const ask=()=>{const page=entryForPage(catalog,pathname);if(!page){unavailable();return;}setDismissed('');send(context??{route:pathname,target:page.id},question);};
  const visible=!menuOpen && !open && dismissed!==key && (composing || (!buildWorkspace && reply.state!=='idle'));
  const phase=preferences.quiet?'quiet':open?(speechActive?'speaking':'expanded'):reply.state==='thinking'?'thinking':reply.state==='streaming'?'speaking':visible?'guiding':'idle';
  // The Store's arrival ↔ studio shell is deliberately immersive: the floating
  // institutional companion would cover the gateway, the entry control and the
  // Studio toolbar. Other WordPress routes keep the guide.
  if (pathname === '/wordpress') return null;
  const character=<KnouxSentinel expanded={open} docked={composing||visible||menuOpen} menuPaused={menuOpen} phase={phase} language={language} registry={registry} onActivate={activate}>
    {visible && <KnouxThoughtBubble language={language} reply={reply} question={question} setQuestion={text=>setQuestionValue({key,text})} onAsk={ask} onStop={stop} onDismiss={dismiss} onSources={()=>{stop();setOpen(true);}} onClear={()=>{stop();setQuestionValue({key,text:''});}} catalog={catalog} composing={composing} />}
  </KnouxSentinel>;
  return <>
    <SentinelSpotlight target={!open&&!composing&&!menuOpen&&!preferences.quiet&&preferences.visible&&attention.key===key?attention.target:null}/>
    {!open && (preferences.visible?character:<button data-sentinel-fallback aria-haspopup="dialog" className={styles.fallback} type="button" onClick={activate} lang={guideLanguageTag(language)} dir={guideDirection(language)}>{launcherLabel[language]}</button>)}
    {!preferences.visible && visible && <div className={styles.hiddenCompanion}>{character}</div>}
    {open && <Panel onClose={close} closing={closing} character={character} contextEntry={catalog.find(entry=>entry.id===context?.target)} onSpeaking={setSpeechActive} />}
  </>;
}
