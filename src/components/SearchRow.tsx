export default function SearchRow({ onAdd }: { onAdd?: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <input placeholder="Search" className="w-full h-12 px-5 rounded-full border focus:outline-none" />
      </div>
      <button onClick={onAdd} className="h-12 px-5 rounded-full border bg-white hover:bg-gray-50">+ ADD</button>
    </div>
  )
}
