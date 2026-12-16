
import { supabase } from '../../lib/supabaseClient.js'

function checkError(error) {
  if (error) throw new Error(error.message)
}

function formatList(row, items = [], userId = null) {
  const isOwner = row.user_id === userId
  const share = (row.list_shares ?? []).find((entry) => entry.recipient_id === userId)
  return {
    id: row.id,
    userId: row.user_id,
    canEdit: isOwner || Boolean(share?.can_edit),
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
    position: Number(row.position ?? 0),
    dueDate: row.due_date ?? null,
    createdAt: row.created_at,
  }
}

export const todoService = {
  async listLists() {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    checkError(userError)
    const { data, error } = await supabase
      .from('lists')
      .select('*, items(*), list_shares(recipient_id, can_edit)')
      .order('created_at', { ascending: false })

    checkError(error)
    return (data ?? []).map((row) => formatList(row, row.items ?? [], user?.id))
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
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    checkError(userError)
    const { data, error } = await supabase
      .from('lists')
      .select('*, list_shares(recipient_id, can_edit)')
      .eq('id', listId)
      .maybeSingle()

    checkError(error)
    return data ? formatList(data, [], user?.id) : null
  },

  async listItems(_userKey, listId) {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('list_id', listId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true })

    checkError(error)
    return (data || []).map(formatItem)
  },

  async createItem(_userKey, listId, text, dueDate = null) {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    checkError(userError)
    if (!user) throw new Error('Please sign in first.')

    const { data: lastItem, error: positionError } = await supabase
      .from('items')
      .select('position')
      .eq('list_id', listId)
      .order('position', { ascending: false })
      .limit(1)
      .maybeSingle()
    checkError(positionError)

    const { data, error } = await supabase
      .from('items')
      .insert({
        list_id: listId,
        user_id: user.id,
        text: text.trim(),
        due_date: dueDate || null,
        position: (lastItem?.position ?? -1) + 1,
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
    if (changes.dueDate !== undefined) updates.due_date = changes.dueDate || null
    if (changes.position !== undefined) updates.position = changes.position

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

  async clearCompleted(_userKey, listId) {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('list_id', listId)
      .eq('is_done', true)
    checkError(error)
  },

  async reorderItems(_userKey, listId, itemIds) {
    const { error } = await supabase.rpc('reorder_items', {
      target_list_id: listId,
      item_ids: itemIds,
    })
    checkError(error)
  },

  async getTimer(_userKey, listId) {
    const { data, error } = await supabase
      .from('list_timers')
      .select('*')
      .eq('list_id', listId)
      .maybeSingle()
    checkError(error)
    return data
      ? {
          durationSeconds: data.duration_seconds,
          remainingSeconds: data.remaining_seconds,
          status: data.status,
          endsAt: data.ends_at,
        }
      : null
  },

  async saveTimer(_userKey, listId, timer) {
    const { data, error } = await supabase
      .from('list_timers')
      .upsert(
        {
          list_id: listId,
          duration_seconds: timer.durationSeconds,
          remaining_seconds: timer.remainingSeconds,
          status: timer.status,
          ends_at: timer.endsAt,
        },
        { onConflict: 'list_id' }
      )
      .select()
      .single()
    checkError(error)
    return {
      durationSeconds: data.duration_seconds,
      remainingSeconds: data.remaining_seconds,
      status: data.status,
      endsAt: data.ends_at,
    }
  },

  async listShares(_userKey, listId) {
    const { data, error } = await supabase
      .from('list_shares')
      .select('recipient_id, recipient_email, can_edit, created_at')
      .eq('list_id', listId)
    checkError(error)
    return (data ?? []).map((row) => ({
      recipientId: row.recipient_id,
      email: row.recipient_email,
      canEdit: row.can_edit,
      createdAt: row.created_at,
    }))
  },

  async shareList(_userKey, listId, email, canEdit) {
    const { error } = await supabase.rpc('share_list', {
      target_list_id: listId,
      invitee_email: email,
      invitee_can_edit: canEdit,
    })
    checkError(error)
  },

  async removeShare(_userKey, listId, recipientId) {
    const { error } = await supabase
      .from('list_shares')
      .delete()
      .eq('list_id', listId)
      .eq('recipient_id', recipientId)
    checkError(error)
  },
}
