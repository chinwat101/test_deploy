import { useEffect, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useTelemetryStore } from '../store/telemetry'

type Point = {
  x: Date
  y: number
}

export default function LineChart() {
  const { series } = useTelemetryStore()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [width, setWidth] = useState(0)
  const [hover, setHover] = useState<{ point: Point; left: number; top: number } | null>(null)
  const data = useMemo(
    () =>
      series
        .slice(-300)
        .map((t) => ({ x: new Date(t.ts), y: t.metrics['salinity'] }))
        .filter((d) => typeof d.y === 'number'),
    [series]
  )

  const latest = data[data.length - 1]
  const height = 256
  const margin = { top: 16, right: 18, bottom: 28, left: 44 }

  const scales = useMemo(() => {
    if (width === 0 || data.length === 0) return null
    const innerWidth = Math.max(0, width - margin.left - margin.right)
    const innerHeight = Math.max(0, height - margin.top - margin.bottom)
    const domainX = d3.extent(data, (d) => d.x) as [Date, Date]
    const [minY, maxY] = d3.extent(data, (d) => d.y) as [number, number]
    const pad = Math.max(1, (maxY - minY) * 0.1)
    const x = d3.scaleTime().domain(domainX).range([margin.left, margin.left + innerWidth])
    const y = d3
      .scaleLinear()
      .domain([minY - pad, maxY + pad])
      .nice()
      .range([margin.top + innerHeight, margin.top])
    return { x, y, innerWidth, innerHeight }
  }, [data, height, margin.left, margin.right, margin.bottom, margin.top, width])

  useEffect(() => {
    if (!containerRef.current) return
    const el = containerRef.current
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth)
    })
    ro.observe(el)
    setWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!svgRef.current || width === 0) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('width', width).attr('height', height)
    if (!scales) return

    const defs = svg.append('defs')
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'salinity-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%')
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#60a5fa').attr('stop-opacity', 0.45)
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#60a5fa').attr('stop-opacity', 0.05)

    const g = svg.append('g')
    const grid = d3
      .axisLeft(scales.y)
      .ticks(5)
      .tickSize(-(scales.innerWidth))
      .tickFormat(() => '')

    g.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(grid)
      .call((s) => s.selectAll('line').attr('stroke', '#e5e7eb'))
      .call((s) => s.selectAll('path').attr('stroke', 'none'))

    const area = d3
      .area<Point>()
      .x((d) => scales.x(d.x))
      .y0(margin.top + scales.innerHeight)
      .y1((d) => scales.y(d.y))
      .curve(d3.curveMonotoneX)

    const line = d3
      .line<Point>()
      .x((d) => scales.x(d.x))
      .y((d) => scales.y(d.y))
      .curve(d3.curveMonotoneX)

    g.append('path').datum(data).attr('fill', 'url(#salinity-gradient)').attr('d', area)
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#2563eb')
      .attr('stroke-width', 2.5)
      .attr('d', line)

    if (latest) {
      g.append('circle').attr('cx', scales.x(latest.x)).attr('cy', scales.y(latest.y)).attr('r', 4).attr('fill', '#2563eb')
    }

    const axisBottom = d3.axisBottom(scales.x).ticks(5).tickSizeOuter(0)
    const axisLeft = d3.axisLeft(scales.y).ticks(5).tickSizeOuter(0)

    g.append('g')
      .attr('transform', `translate(0,${margin.top + scales.innerHeight})`)
      .call(axisBottom)
      .call((s) => s.selectAll('text').attr('fill', '#6b7280').attr('font-size', 10))
      .call((s) => s.selectAll('path,line').attr('stroke', '#d1d5db'))

    g.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(axisLeft)
      .call((s) => s.selectAll('text').attr('fill', '#6b7280').attr('font-size', 10))
      .call((s) => s.selectAll('path,line').attr('stroke', '#d1d5db'))
  }, [data, height, latest, margin.left, margin.top, scales, width])

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-gray-600">Total Salinity</div>
        <div className="text-sm font-semibold text-blue-600">{latest ? `${latest.y.toFixed(1)} PSU` : '—'}</div>
      </div>
      <div
        ref={containerRef}
        className="relative h-64 rounded-xl border bg-gradient-to-br from-blue-50/60 to-white p-2"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(event) => {
          if (!scales || !svgRef.current || !containerRef.current) return
          const svgRect = svgRef.current.getBoundingClientRect()
          const containerRect = containerRef.current.getBoundingClientRect()
          const mx = event.clientX - svgRect.left
          const my = event.clientY - svgRect.top
          if (mx < margin.left || mx > width - margin.right || my < margin.top || my > height - margin.bottom) {
            setHover(null)
            return
          }
          const time = scales.x.invert(mx)
          const bisect = d3.bisector((d: Point) => d.x).left
          const index = bisect(data, time)
          const prev = data[index - 1]
          const next = data[index]
          let point = prev || next
          if (prev && next) {
            point = time.getTime() - prev.x.getTime() > next.x.getTime() - time.getTime() ? next : prev
          }
          if (!point) {
            setHover(null)
            return
          }
          const left = scales.x(point.x) + (svgRect.left - containerRect.left)
          const top = scales.y(point.y) + (svgRect.top - containerRect.top)
          setHover({ point, left, top })
        }}
      >
        {data.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center text-xs text-gray-400">No data</div>
        ) : (
          <svg ref={svgRef} className="h-full w-full" />
        )}
        {hover && (
          <>
            <div className="absolute top-2 bottom-6 w-px bg-blue-200" style={{ left: hover.left }} />
            <div className="absolute h-2.5 w-2.5 rounded-full bg-blue-600 shadow" style={{ left: hover.left - 5, top: hover.top - 5 }} />
            <div
              className="absolute rounded-lg bg-white px-2.5 py-1.5 text-xs shadow-card border"
              style={{ left: Math.min(hover.left + 12, width - 140), top: Math.max(hover.top - 30, 8) }}
            >
              <div className="text-gray-500">{hover.point.x.toLocaleTimeString()}</div>
              <div className="font-semibold text-blue-600">{hover.point.y.toFixed(2)} PSU</div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
