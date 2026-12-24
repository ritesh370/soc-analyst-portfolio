import {redirect} from 'next/navigation'; import {requireOwner} from '@/lib/auth'; import Editor from '@/components/Editor';
export const dynamic='force-dynamic'; export default async function New(){if(!await requireOwner())redirect('/admin/login');return <Editor/>}
