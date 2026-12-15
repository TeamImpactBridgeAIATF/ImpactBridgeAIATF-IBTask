
import { supabase } from '../../lib/supabaseClient.js'

function checkError(error) {
  if (error) throw new Error(error.message)
}

function formatList(row, items = []) {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    counts: {
      open: items.filter((item) => !item.is_done).length,
      done: items.filter((item) => item.is_done).length,
    },
  }
}

function formatItem(row) {
  return {
    id: row.id,
    listId: row.list_id,
    text: row.text,
    isDone: row.is_done,
    createdAt: row.created_at,
  }
}

export const todoService = {
  async listLists() {
    const { data, error } = await supabase
      .from('lists')
      .select('*, items(*)')
      .order('created_at', { ascending: false })

    checkError(error)
    return (data || []).map((row) =>
      formatList(row, row.items || [])
    )
  },

  async createList(_userKey, name) {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    checkError(userError)
    if (!user) throw new Error('Please sign in first.')

    const { data, error } = await supabase
      .from('lists')
      .insert({ name: name.trim(), user_id: user.id })
      .select()
      .single()

    checkError(error)
    return formatList(data)
  },

  async renameList(_userKey, listId, name) {
    const { error } = await supabase
      .from('lists')
      .update({ name: name.trim() })
      .eq('id', listId)

    checkError(error)
  },

  async deleteList(_userKey, listId) {
    const { error } = await supabase
      .from('lists')
      .delete()
      .eq('id', listId)

    checkError(error)
  },

  async getList(_userKey, listId) {
    const { data, error } = await supabase
      .from('lists')
      .select('*')
      .eq('id', listId)
      .maybeSingle()

    checkError(error)
    return data ? formatList(data) : null
  },

  async listItems(_userKey, listId) {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: true })

    checkError(error)
    return (data || []).map(formatItem)
  },

  async createItem(_userKey, listId, text) {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    checkError(userError)
    if (!user) throw new Error('Please sign in first.')

    const { data, error } = await supabase
      .from('items')
      .insert({
        list_id: listId,
        user_id: user.id,
        text: text.trim(),
      })
      .select()
      .single()

    checkError(error)
    return formatItem(data)
  },

  async updateItem(_userKey, listId, itemId, changes) {
    const updates = {}

    if (changes.text !== undefined) updates.text = changes.text.trim()
    if (changes.isDone !== undefined) updates.is_done = changes.isDone

    const { error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', itemId)
      .eq('list_id', listId)

    checkError(error)
  },

  async deleteItem(_userKey, listId, itemId) {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', itemId)
      .eq('list_id', listId)

    checkError(error)
  },
}
