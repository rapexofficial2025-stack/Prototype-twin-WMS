import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckSquare, PackageMinus, Search, X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { reverseWithdrawal, useTags, withdrawTag, type TagSnapshot } from '@/features/inventory/services/ledgerStore'

interface WithdrawnLine { id: string; tag: TagSnapshot; quantity: number }

const roomOf = (location: string) => Number(location.split('-')[1]) || null

export function WithdrawStockPage() {
  const tags = useTags()
  const [search, setSearch] = useState('')
  const [room, setRoom] = useState<'all' | number>('all')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [customQuantity, setCustomQuantity] = useState('')
  const [withdrawn, setWithdrawn] = useState<WithdrawnLine[]>([])
  const [message, setMessage] = useState('')

  const results = useMemo(() => tags
    .filter((tag) => tag.quantity > 0)
    .filter((tag) => room === 'all' || roomOf(tag.location) === room)
    .filter((tag) => !search.trim() || [tag.itemName, tag.tagNo, tag.batch].some((value) => value.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate)),
  [tags, room, search])

  const rooms = useMemo(() => Array.from(new Set(tags.map((tag) => roomOf(tag.location)).filter((value): value is number => value !== null))).sort((a, b) => a - b), [tags])
  const selected = results.filter((tag) => selectedTags.includes(tag.tagNo))
  const selectedTotal = selected.reduce((total, tag) => total + tag.quantity, 0)

  const toggleTag = (tagNo: string) => setSelectedTags((current) => current.includes(tagNo) ? current.filter((value) => value !== tagNo) : [...current, tagNo])
  const toggleAll = () => setSelectedTags((current) => current.length === results.length ? [] : results.map((tag) => tag.tagNo))

  const applyWithdrawal = (requested?: number) => {
    if (!selected.length) { setMessage('Select one or more pallet tags first.'); return }
    let remaining = requested ?? selectedTotal
    if (!Number.isFinite(remaining) || remaining <= 0) { setMessage('Enter a quantity greater than zero.'); return }
    const lines: WithdrawnLine[] = []
    for (const tag of selected) {
      if (remaining <= 0) break
      const quantity = Math.min(tag.quantity, remaining)
      withdrawTag(tag, quantity)
      lines.push({ id: crypto.randomUUID(), tag, quantity })
      remaining -= quantity
    }
    setWithdrawn((current) => [...lines, ...current])
    setSelectedTags([])
    setCustomQuantity('')
    setMessage(remaining > 0 ? `Only ${selectedTotal} boxes were available; all selected pallets were withdrawn.` : `Withdrawal created from ${lines.length} pallet${lines.length === 1 ? '' : 's'}.`)
  }

  const undoWithdrawal = (line: WithdrawnLine) => {
    reverseWithdrawal(line.tag, line.quantity)
    setWithdrawn((current) => current.filter((value) => value.id !== line.id))
  }

  return <section>
    <div className="flex flex-wrap items-end justify-between gap-4"><div className="flex items-center gap-3"><Link to="/outbound" className="icon-button"><ArrowLeft className="size-4" /></Link><div><p className="eyebrow">Storage / Withdrawal</p><h1 className="page-title">Withdraw Stock</h1><p className="mt-2 text-sm text-slate-400">Select pallet tags, then withdraw all or enter the total box quantity to split automatically across pallets.</p></div></div></div>

    <Card className="mt-6 p-5">
      <div className="flex flex-wrap gap-3"><div className="relative min-w-64 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, batch, or tag no…" className="input pl-9" /></div><select value={room} onChange={(event) => setRoom(event.target.value === 'all' ? 'all' : Number(event.target.value))} className="input w-auto"><option value="all">All rooms</option>{rooms.map((number) => <option key={number} value={number}>Room {number}</option>)}</select></div>

      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="column-header"><tr><th className="w-12 px-3 py-3"><input type="checkbox" aria-label="Select all filtered pallets" checked={results.length > 0 && selectedTags.length === results.length} onChange={toggleAll} className="size-4 accent-sky-500" /></th>{['Item', 'Batch', 'Tag No.', 'Location', 'Expiration', 'Available'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead><tbody>{results.length === 0 ? <tr><td colSpan={7} className="px-3 py-8 text-center text-slate-500">No matching pallets.</td></tr> : results.map((tag) => <tr key={tag.tagNo} className={`border-b border-slate-700 ${selectedTags.includes(tag.tagNo) ? 'bg-sky-500/10' : 'hover:bg-slate-800/70'}`}><td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${tag.tagNo}`} checked={selectedTags.includes(tag.tagNo)} onChange={() => toggleTag(tag.tagNo)} className="size-4 accent-sky-500" /></td><td className="px-3 py-3 text-slate-100">{tag.itemName}</td><td className="px-3 py-3">{tag.batch}</td><td className="px-3 py-3 font-medium text-sky-300">{tag.tagNo}</td><td className="px-3 py-3">{tag.location}</td><td className="px-3 py-3">{tag.expirationDate}</td><td className="px-3 py-3 text-right font-semibold text-slate-100">{tag.quantity}</td></tr>)}</tbody></table></div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-700 bg-slate-950/60 p-4"><div><p className="flex items-center gap-2 text-sm font-medium text-slate-100"><CheckSquare className="size-4 text-sky-400" />{selected.length} pallet{selected.length === 1 ? '' : 's'} selected</p><p className="mt-1 text-sm text-slate-400">Selected balance: <strong className="text-slate-100">{selectedTotal} boxes</strong>. FEFO order is used for the custom split.</p></div><div className="flex flex-wrap items-end gap-2"><button onClick={() => applyWithdrawal()} disabled={!selected.length} className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-2 text-sm font-semibold text-sky-200 disabled:cursor-not-allowed disabled:opacity-40">Withdraw all selected</button><label className="text-xs font-medium text-slate-400">Custom total boxes<input type="number" min="1" value={customQuantity} onChange={(event) => setCustomQuantity(event.target.value)} placeholder="e.g. 180" className="input mt-1 w-32" /></label><button onClick={() => applyWithdrawal(Number(customQuantity))} disabled={!selected.length || !customQuantity} className="flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-40"><PackageMinus className="size-4" />Custom withdraw</button></div></div>
      {message && <p className="mt-3 text-sm text-emerald-400">{message}</p>}
    </Card>

    {withdrawn.length > 0 && <Card className="mt-5 overflow-hidden"><div className="border-b border-slate-700 px-5 py-4"><h2 className="font-semibold text-slate-50">Current withdrawal lines</h2><p className="mt-1 text-sm text-slate-400">The last pallet shows only the remaining balance requested.</p></div><table className="w-full text-left text-sm"><thead className="column-header"><tr>{['Item', 'Tag No.', 'Location', 'Available before', 'Pulled out', 'Remaining', ''].map((heading) => <th key={heading} className="px-4 py-3">{heading}</th>)}</tr></thead><tbody>{withdrawn.map((line) => <tr key={line.id} className="border-b border-slate-700"><td className="px-4 py-3">{line.tag.itemName}</td><td className="px-4 py-3 text-sky-300">{line.tag.tagNo}</td><td className="px-4 py-3">{line.tag.location}</td><td className="px-4 py-3">{line.tag.quantity}</td><td className="px-4 py-3 font-semibold text-amber-300">{line.quantity}</td><td className="px-4 py-3">{line.tag.quantity - line.quantity}</td><td className="px-4 py-3 text-right"><button onClick={() => undoWithdrawal(line)} title="Undo this withdrawal" className="rounded-md p-1.5 text-red-400 hover:bg-red-500/15"><X className="size-4" /></button></td></tr>)}</tbody></table></Card>}
  </section>
}
