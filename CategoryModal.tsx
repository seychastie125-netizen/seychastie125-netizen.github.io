'use client'

import { useState } from 'react'
import { supabase, type Category } from '@/lib/supabase'

type Props = {
  categories: Category[]
  onSave: (cats: Category[]) => void
  onClose: () => void
  showToast: (msg: string, type?: string) => void
}

type EditCat = { id?: number; name: string; icon: string; sort_order: number }

export default function CategoryModal({ categories, onSave, onClose, showToast }: Props) {
  const [cats, setCats] = useState<EditCat[]>(categories.map(c => ({ id: c.id, name: c.name, icon: c.icon, sort_order: c.sort_order })))
  const [saving, setSaving] = useState(false)

  function addCat() {
    setCats(c => [...c, { name: '', icon: '📋', sort_order: c.length + 1 }])
  }

  function update(i: number, key: string, val: string) {
    setCats(c => c.map((cat, j) => j === i ? { ...cat, [key]: val } : cat))
  }

  function remove(i: number) {
    setCats(c => c.filter((_, j) => j !== i))
  }

  async function handleSave() {
    if (!cats.some(c => c.name.trim())) { showToast('⚠️ Добавьте хотя бы одну категорию', 'error'); return }
    const valid = cats.filter(c => c.name.trim()).map((c, i) => ({ ...c, name: c.name.trim(), sort_order: i + 1 }))
    setSaving(true)

    const remainingIds = new Set(valid.map(c => c.id).filter((id): id is number => typeof id === 'number'))
    const deletedIds = categories.map(c => c.id).filter(id => !remainingIds.has(id))

    if (deletedIds.length > 0) {
      const { error: delError } = await supabase.from('categories').delete().in('id', deletedIds)
      if (delError) {
        setSaving(false)
        showToast('Ошибка удаления категории: ' + delError.message, 'error')
        return
      }
    }

    const results = await Promise.all(
      valid.map(cat =>
        cat.id
          ? supabase.from('categories').update({ name: cat.name, icon: cat.icon, sort_order: cat.sort_order }).eq('id', cat.id)
          : supabase.from('categories').insert({ name: cat.name, icon: cat.icon, sort_order: cat.sort_order })
      )
    )

    const err = results.find(r => r.error)
    if (err?.error) {
      setSaving(false)
      showToast('Ошибка сохранения: ' + err.error.message, 'error')
      return
    }

    const { data: saved, error: fetchErr } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })

    setSaving(false)
    if (!fetchErr && saved) {
      onSave(saved as Category[])
    } else {
      showToast('Ошибка загрузки категорий', 'error')
    }
  }

  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">⚙ Категории</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div id="cat-list">
            {cats.map((cat, i) => (
              <div key={i} className="cat-item">
                <input
                  style={{ width: 40, textAlign: 'center', padding: 0, background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', borderRadius: 0, fontSize: 18, color: 'var(--text)' }}
                  value={cat.icon}
                  onChange={e => update(i, 'icon', e.target.value)}
                  placeholder="📋"
                />
                <input
                  className="cat-name-input"
                  value={cat.name}
                  onChange={e => update(i, 'name', e.target.value)}
                  placeholder="Название категории"
                />
                <button className="cat-del" onClick={() => remove(i)}>✕</button>
              </div>
            ))}
          </div>
          <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={addCat}>+ Добавить категорию</button>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : '✅ Сохранить'}
          </button>
        </div>
      </div>
    </div>
  )
}
