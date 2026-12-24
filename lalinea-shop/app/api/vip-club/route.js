import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { handleClub } from './service.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function POST(request){
  return handleClub(request,{database:getSupabaseAdmin,compare:(pin,hash)=>bcrypt.compare(pin,hash),env:process.env});
}
