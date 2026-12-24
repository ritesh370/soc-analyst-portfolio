import {NextResponse} from 'next/server'; import {requireOwner} from '@/lib/auth';
async function audit(sb:any,user:any,action:string,entity:string){await sb.from('audit_log').insert({actor_email:user.email,action,entity})}
export async function POST(req:Request){const auth=await requireOwner();if(!auth)return NextResponse.json({error:'Unauthorized'},{status:401});const b=await req.json();if(!b.title||!b.slug)return NextResponse.json({error:'Title and slug required'},{status:400});
const row={slug:b.slug,type:b.type,title:b.title,excerpt:b.excerpt||'',body:b.body||'',category:b.category,tags:b.tags||[],status:b.status,featured:!!b.featured,severity:b.type==='investigation'?b.severity:null,tools:b.tools||'',github_url:b.github_url||'',meta_title:b.meta_title||'',meta_description:b.meta_description||'',scheduled_for:b.scheduled_for,published_at:b.status==='published'?new Date().toISOString():null,updated_at:new Date().toISOString()};
const q=b.id?auth.sb.from('posts').update(row).eq('id',b.id).select().single():auth.sb.from('posts').insert(row).select().single();const {data,error}=await q;if(error)return NextResponse.json({error:error.message},{status:400});await audit(auth.sb,auth.user,b.id?'update':'create',b.slug);return NextResponse.json({post:data})}
export async function PATCH(req:Request){const auth=await requireOwner();if(!auth)return NextResponse.json({error:'Unauthorized'},{status:401});const {id,action}=await req.json();let error;
if(action==='delete')({error}=await auth.sb.from('posts').delete().eq('id',id));
else if(action==='publish')({error}=await auth.sb.from('posts').update({status:'published',published_at:new Date().toISOString()}).eq('id',id));
else if(action==='unpublish')({error}=await auth.sb.from('posts').update({status:'draft'}).eq('id',id));
else return NextResponse.json({error:'Unknown action'},{status:400});
if(error)return NextResponse.json({error:error.message},{status:400});await audit(auth.sb,auth.user,action,String(id));return NextResponse.json({ok:true})}
