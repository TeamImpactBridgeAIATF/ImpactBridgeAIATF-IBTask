import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const allowedOrigin = Deno.env.get('APP_ORIGIN')
const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('Origin')
  const headers = origin === allowedOrigin
    ? { ...corsHeaders, 'Access-Control-Allow-Origin': origin }
    : corsHeaders

  if (request.method === 'OPTIONS') {
    if (origin && origin !== allowedOrigin) return new Response('Forbidden', { status: 403 })
    return new Response('ok', { headers })
  }

  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers })
  }
  if (!allowedOrigin || origin !== allowedOrigin) {
    return Response.json({ error: 'Origin not allowed' }, { status: 403, headers })
  }

  const authorization = request.headers.get('Authorization')
  if (!authorization?.startsWith('Bearer ')) {
    return Response.json({ error: 'Authentication required' }, { status: 401, headers })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('Account deletion function is missing required Supabase secrets')
    return Response.json({ error: 'Account deletion is not configured' }, { status: 500, headers })
  }

  const token = authorization.slice('Bearer '.length)
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: { user }, error: authError } = await authClient.auth.getUser(token)
  if (authError || !user) {
    return Response.json({ error: 'Invalid session' }, { status: 401, headers })
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { error: itemError } = await admin.from('items').delete().eq('user_id', user.id)
  if (itemError) {
    console.error('Could not delete user-authored items', itemError)
    return Response.json({ error: 'Could not remove associated task data' }, { status: 500, headers })
  }

  const { error: listError } = await admin.from('lists').delete().eq('user_id', user.id)
  if (listError) {
    console.error('Could not delete user-owned lists', listError)
    return Response.json({ error: 'Could not remove associated list data' }, { status: 500, headers })
  }

  const { error: shareError } = await admin
    .from('list_shares')
    .delete()
    .or(`owner_id.eq.${user.id},recipient_id.eq.${user.id}`)
  if (shareError) {
    console.error('Could not delete list share records', shareError)
    return Response.json({ error: 'Could not remove associated sharing data' }, { status: 500, headers })
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteError) {
    console.error('Could not delete auth user', deleteError)
    return Response.json({ error: 'Could not delete account' }, { status: 500, headers })
  }

  return Response.json({ status: 'deleted' }, { headers })
})
