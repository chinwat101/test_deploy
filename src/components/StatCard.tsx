type Props = {
  title: string
  value: string | number
  delta?: string
}

export default function StatCard({ title, value, delta }: Props) {
  return (
    <div className="card p-4">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="mt-1 text-3xl font-semibold">{value}</div>
      {delta && <div className="text-xs text-gray-400 mt-1">{delta}</div>}
    </div>
  )
}
