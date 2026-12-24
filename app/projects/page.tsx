import {getPublished} from '@/lib/data'; import {BLOG_CATEGORIES} from '@/lib/types'; import Explorer from '@/components/Explorer';
export const metadata={title:'Projects',description:'Projects by Ritesh Sharma, aspiring SOC analyst.'};
export default async function Page(){const posts=await getPublished('project');return <section className="max-w-6xl mx-auto px-4 pt-12"><h1 className="text-4xl font-bold mb-3">Projects</h1><p className="text-slate-400 mb-8">Search and filter published write-ups.</p><Explorer posts={posts} categories={BLOG_CATEGORIES}/></section>}
