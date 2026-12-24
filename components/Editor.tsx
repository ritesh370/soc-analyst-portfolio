'use client'; import {useEffect,useRef,useState} from 'react'; import {useRouter} from 'next/navigation'; import Markdown from './Markdown'; import {BLOG_CATEGORIES,INVESTIGATION_CATEGORIES,SOC_TEMPLATE,type Post} from '@/lib/types';
const slugify=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export default function Editor({initial}:{initial?:Post|null}){const router=useRouter();const ta=useRef<HTMLTextAreaElement>(null);
const [f,setF]=useState({title:initial?.title||'',slug:initial?.slug||'',type:initial?.type||'investigation',category:initial?.category||'Phishing Investigation',excerpt:initial?.excerpt||'',body:initial?.body||'',tags:(initial?.tags||[]).join(', '),severity:initial?.severity||'Medium',tools:initial?.tools||'',github_url:initial?.github_url||'',featured:initial?.featured||false,meta_title:initial?.meta_title||'',meta_description:initial?.meta_description||'',scheduled_for:initial?.scheduled_for?.slice(0,16)||''});
const [preview,setPreview]=useState(false);const [msg,setMsg]=useState('');const key=`draft-${initial?.id||'new'}`;
useEffect(()=>{const saved=localStorage.getItem(key);if(saved&&!initial)try{setF(JSON.parse(saved))}catch{}},[]);
useEffect(()=>{const t=setTimeout(()=>localStorage.setItem(key,JSON.stringify(f)),800);return()=>clearTimeout(t)},[f]);
const set=(k:string,v:any)=>setF(s=>({...s,[k]:v}));
function wrap(before:string,after=''){const el=ta.current;if(!el)return;const s=el.selectionStart,e=el.selectionEnd;const sel=f.body.slice(s,e)||'text';set('body',f.body.slice(0,s)+before+sel+after+f.body.slice(e))}
function insert(text:string){const el=ta.current;const s=el?el.selectionStart:f.body.length;set('body',f.body.slice(0,s)+text+f.body.slice(s))}
async function upload(file:File){const fd=new FormData();fd.append('file',file);const r=await fetch('/api/admin/upload',{method:'POST',body:fd});const j=await r.json();if(r.ok)insert(`\n![${file.name}](${j.url})\n`);else setMsg(j.error||'Upload failed')}
async function save(status:string){setMsg('Saving…');const payload={...f,id:initial?.id||null,slug:f.slug||slugify(f.title),tags:f.tags.split(',').map(t=>t.trim()).filter(Boolean),status,scheduled_for:status==='scheduled'&&f.scheduled_for?new Date(f.scheduled_for).toISOString():null};const r=await fetch('/api/admin/posts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const j=await r.json();if(r.ok){localStorage.removeItem(key);setMsg(`Saved as ${status}.`);router.push('/admin');router.refresh()}else setMsg(j.error||'Save failed')}
const words=f.body.trim()?f.body.trim().split(/\s+/).length:0;const cats=f.type==='investigation'?INVESTIGATION_CATEGORIES:BLOG_CATEGORIES;
const btn='border border-line rounded-lg px-2 py-1 text-sm hover:border-mint';
return <section className="max-w-6xl mx-auto px-4 pt-10"><h1 className="text-3xl font-bold">{initial?'Edit post':'New post'}</h1><p className="text-slate-400 text-sm mt-1">Autosaves to this browser. {words} words • {Math.max(1,Math.ceil(words/200))} min read.</p>
<div className="grid md:grid-cols-2 gap-4 mt-6">
<input placeholder="Title" value={f.title} onChange={e=>{set('title',e.target.value);if(!initial)set('slug',slugify(e.target.value))}} className="bg-panel border border-line rounded-xl px-4 py-3 md:col-span-2"/>
<input placeholder="Slug (SEO URL)" value={f.slug} onChange={e=>set('slug',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<select value={f.type} onChange={e=>set('type',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"><option value="investigation">Investigation</option><option value="article">Blog article</option><option value="project">Project</option></select>
<select value={f.category} onChange={e=>set('category',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3">{cats.map(c=><option key={c}>{c}</option>)}</select>
<select value={f.severity} onChange={e=>set('severity',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
<textarea placeholder="Excerpt" value={f.excerpt} onChange={e=>set('excerpt',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3 md:col-span-2"/>
<input placeholder="Tags, comma separated" value={f.tags} onChange={e=>set('tags',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<input placeholder="Tools used" value={f.tools} onChange={e=>set('tools',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<input placeholder="GitHub URL (projects)" value={f.github_url} onChange={e=>set('github_url',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<label className="flex items-center gap-2"><input type="checkbox" checked={f.featured} onChange={e=>set('featured',e.target.checked)}/> Featured</label>
<input placeholder="SEO meta title" value={f.meta_title} onChange={e=>set('meta_title',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<input placeholder="SEO meta description" value={f.meta_description} onChange={e=>set('meta_description',e.target.value)} className="bg-panel border border-line rounded-xl px-4 py-3"/>
<label className="text-sm text-slate-400">Schedule for <input type="datetime-local" value={f.scheduled_for} onChange={e=>set('scheduled_for',e.target.value)} className="bg-panel border border-line rounded-xl px-3 py-2 ml-2"/></label>
</div>
<div className="flex flex-wrap gap-2 mt-6">
<button className={btn} onClick={()=>wrap('**','**')}>Bold</button><button className={btn} onClick={()=>wrap('*','*')}>Italic</button><button className={btn} onClick={()=>insert('\n## Heading\n')}>H2</button><button className={btn} onClick={()=>insert('\n### Heading\n')}>H3</button><button className={btn} onClick={()=>insert('\n- item\n')}>Bullet</button><button className={btn} onClick={()=>insert('\n1. step\n')}>Numbered</button><button className={btn} onClick={()=>wrap('`','`')}>Inline code</button><button className={btn} onClick={()=>insert('\n```bash\ncommand\n```\n')}>Code block</button><button className={btn} onClick={()=>insert('\n| A | B |\n| --- | --- |\n| 1 | 2 |\n')}>Table</button><button className={btn} onClick={()=>insert('\n> **Note:** important point\n')}>Callout</button><button className={btn} onClick={()=>insert('\n---\n')}>Divider</button>
<button className={btn} onClick={()=>set('body',f.body+(f.body?'\n':'')+SOC_TEMPLATE)}>Insert SOC 23-section template</button>
<label className={btn+' cursor-pointer'}>Upload screenshot<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={e=>e.target.files?.[0]&&upload(e.target.files[0])}/></label>
<button className={btn} onClick={()=>setPreview(!preview)}>{preview?'Write':'Preview'}</button>
</div>
{preview?<div className="bg-panel border border-line rounded-2xl p-6 mt-4"><Markdown body={f.body}/></div>:
<textarea ref={ta} value={f.body} onChange={e=>set('body',e.target.value)} onPaste={e=>{const file=[...e.clipboardData.files][0];if(file)upload(file)}} onDrop={e=>{e.preventDefault();const file=e.dataTransfer.files[0];if(file)upload(file)}} rows={24} placeholder="Write in Markdown. Paste or drag-drop screenshots here." className="w-full bg-panel border border-line rounded-2xl p-5 mt-4 font-mono text-sm leading-6"/>}
<div className="flex flex-wrap gap-3 mt-6"><button onClick={()=>save('draft')} className="border border-line rounded-xl px-5 py-3">Save draft</button><button onClick={()=>save('published')} className="bg-mint text-ink font-semibold rounded-xl px-5 py-3">Publish now</button><button onClick={()=>save('scheduled')} className="border border-mint text-mint rounded-xl px-5 py-3">Schedule</button>{msg&&<span role="status" className="text-amber-300 self-center">{msg}</span>}</div>
</section>}
