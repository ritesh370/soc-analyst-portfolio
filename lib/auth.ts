import {createClient,supabaseConfigured} from './supabase/server';
export async function requireOwner(){if(!supabaseConfigured())return null;const sb=await createClient();const {data:{user}}=await sb.auth.getUser();if(!user||!process.env.OWNER_EMAIL||user.email?.toLowerCase()!==process.env.OWNER_EMAIL.toLowerCase())return null;return {sb,user}}
