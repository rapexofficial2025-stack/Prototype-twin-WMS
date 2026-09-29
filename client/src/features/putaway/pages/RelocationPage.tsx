import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, GripVertical, MapPin, MoveRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { relocateTag, useTags, type TagSnapshot } from '@/features/inventory/services/ledgerStore'

const roomOf = (location: string) => Number(location.split('-')[1]) || 1
const roomNumbers = Array.from({ length: 10 }, (_, index) => index + 1)

export function RelocationPage() {
  const tags = useTags()
  const [fromRoom, setFromRoom] = useState(1)
  const [toRoom, setToRoom] = useState(1)
  const [wing, setWing] = useState<'left' | 'right'>('left')
  const [selectedTag, setSelectedTag] = useState<TagSnapshot | null>(null)
  const [notice, setNotice] = useState('')

  const sourceTags = useMemo(() => tags.filter((tag) => tag.quantity > 0 && roomOf(tag.location) === fromRoom), [tags, fromRoom])
  const columns = wing === 'left' ? Array.from({ length: 15 }, (_, index) => index + 1) : Array.from({ length: 15 }, (_, index) => index + 16)

  const moveToColumn = (column: number) => {
    if (!selectedTag) { setNotice('Drag or select a pallet first.'); return }
    const targetLocation = `RM${toRoom}-CO${column}-LA-D1`
    const palletAtTarget = tags.find((tag) => tag.location === targetLocation && tag.tagNo !== selectedTag.tagNo)
    if (palletAtTarget) relocateTag(palletAtTarget, selectedTag.location)
    relocateTag(selectedTag, targetLocation)
    setNotice(palletAtTarget ? `${selectedTag.tagNo} and ${palletAtTarget.tagNo} were swapped.` : `${selectedTag.tagNo} moved to ${targetLocation}.`)
    setSelectedTag(null)
  }

  return <section>
    <div className="flex flex-wrap items-end justify-between gap-4"><div className="flex items-center gap-3"><Link to="/putaway" className="icon-button"><ArrowLeft className="size-4" /></Link><div><p className="eyebrow">Storage / Stock Transfer</p><h1 className="page-title">Pallet Relocation Board</h1><p className="mt-2 text-sm text-slate-400">Move a pallet by dragging it to the destination column. The stock ledger keeps the transfer history.</p></div></div></div>

    <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.6fr)]"><Card className="p-5"><h2 className="font-semibold text-slate-50">From</h2><label className="mt-4 block text-xs font-medium text-slate-400">Room<select value={fromRoom} onChange={(event) => setFromRoom(Number(event.target.value))} className="input mt-1">{roomNumbers.map((room) => <option key={room} value={room}>Room {room}</option>)}</select></label><div className="mt-4 space-y-2">{sourceTags.length === 0 ? <p className="rounded-lg border border-dashed border-slate-700 p-4 text-sm text-slate-500">No demo pallets currently assigned to this room.</p> : sourceTags.map((tag) => <button key={tag.tagNo} draggable onDragStart={() => setSelectedTag(tag)} onClick={() => setSelectedTag(tag)} className={`flex w-full items-center gap-2 rounded-lg border p-3 text-left transition ${selectedTag?.tagNo === tag.tagNo ? 'border-sky-400 bg-sky-500/15' : 'border-slate-700 bg-slate-900 hover:border-slate-500'}`}><GripVertical className="size-4 shrink-0 text-slate-500" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-100">{tag.itemName}</span><span className="mt-0.5 block truncate text-xs text-sky-300">{tag.tagNo} · {tag.quantity} boxes</span><span className="block text-xs text-slate-500">{tag.location}</span></span></button>)}</div></Card>
      <Card className="p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-semibold text-slate-50">To</h2><p className="mt-1 text-sm text-slate-400">Choose the room, then a left or right rack column.</p></div><label className="text-xs font-medium text-slate-400">Destination room<select value={toRoom} onChange={(event) => setToRoom(Number(event.target.value))} className="input mt-1 w-36">{roomNumbers.map((room) => <option key={room} value={room}>Room {room}</option>)}</select></label></div><div className="mt-5 flex overflow-hidden rounded-lg border border-slate-600"><button onClick={() => setWing('left')} className={`flex-1 px-3 py-2 text-sm font-medium ${wing === 'left' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Left wing · Columns 1–15</button><button onClick={() => setWing('right')} className={`flex-1 px-3 py-2 text-sm font-medium ${wing === 'right' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Right wing · Columns 16–30</button></div><div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">{columns.map((column) => { const location = `RM${toRoom}-CO${column}-LA-D1`; const occupied = tags.find((tag) => tag.location === location); return <button key={column} onDragOver={(event) => event.preventDefault()} onDrop={() => moveToColumn(column)} onClick={() => moveToColumn(column)} className={`min-h-28 rounded-xl border p-3 text-left transition ${occupied ? 'border-amber-500/50 bg-amber-500/10' : 'border-dashed border-slate-600 bg-slate-900 hover:border-sky-400 hover:bg-sky-500/10'}`}><span className="flex items-center justify-between text-xs font-semibold text-slate-400">COLUMN {column}<MapPin className="size-3.5" /></span>{occupied ? <span className="mt-5 block truncate text-sm font-medium text-amber-200">{occupied.tagNo}</span> : <span className="mt-5 block text-sm text-slate-500">Drop pallet here</span>}<span className="mt-1 block text-[11px] text-slate-500">{location}</span></button> })}</div>{notice && <p className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300"><MoveRight className="size-4" />{notice}</p>}</Card></div>
  </section>
}
