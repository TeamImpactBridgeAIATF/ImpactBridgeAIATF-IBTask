
import { supabase } from '../lib/supabaseClient.js'

async function getUserId() {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  if (!data.user) throw new Error('Please log in first.')
  return data.user.id
}

export const listService = {
  async getLists() {
    const { data, error } = await supabase
      .from('lists')
      .select('*, items(count)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async createList(name) {
    const userId = await getUserId()
    const { data, error } = await supabase
      .from('lists')
      .insert({ name: name.trim(), user_id: userId })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async renameList(id, name) {
    const { data, error } = await supabase
      .from('lists')
      .update({ name: name.trim() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteList(id) {
    const { error } = await supabase
      .from('lists')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
