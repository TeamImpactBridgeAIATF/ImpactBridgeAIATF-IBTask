
import { supabase } from '../lib/supabaseClient.js'

async function getUserId() {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  if (!data.user) throw new Error('Please log in first.')
  return data.user.id
}

export const itemService = {
  async getItems(listId) {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return data
  },

  async createItem(listId, text) {
    const userId = await getUserId()
    const { data, error } = await supabase
      .from('items')
      .insert({
        list_id: listId,
        user_id: userId,
        text: text.trim(),
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async updateItem(id, text) {
    const { data, error } = await supabase
      .from('items')
      .update({ text: text.trim() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async toggleItem(id, isDone) {
    const { data, error } = await supabase
      .from('items')
      .update({ is_done: isDone })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteItem(id) {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

