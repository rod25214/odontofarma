"use client"

import * as React from "react"

import { cn } from "cn"
import { Skeleton } from "@/components/ui/skeleton"

export function useElementWidth<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null)
  const [width, setWidth] = React.useState(0)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.contentRect.width)
      }
    })

    observer.observe(el)
    setWidth(el.clientWidth)

    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

export function useInlineThumbnailSidebar(width: number) {
  return width >= 640
}

export function DocumentViewerThumbnailSidebar({
  children,
  className,
  closedInlineClassName,
  inline = false,
  open,
  widthClassName,
}: {
  children?: React.ReactNode
  className?: string
  closedInlineClassName?: string
  inline?: boolean
  open: boolean
  widthClassName?: string
}) {
  if (inline) {
    return (
      <div
        className={cn(
          "h-full shrink-0 overflow-hidden border-r bg-background transition-[margin-left] duration-200",
          widthClassName,
          open ? "ml-0" : closedInlineClassName,
          className
        )}
      >
        <div className={cn("h-full", widthClassName)}>{children}</div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "absolute inset-y-0 left-0 z-10 h-full shrink-0 overflow-hidden border-r bg-background shadow-lg transition-transform duration-200",
        widthClassName,
        open ? "translate-x-0" : "-translate-x-full",
        className
      )}
    >
      <div className={cn("h-full", widthClassName)}>{children}</div>
    </div>
  )
}

export function DocumentViewerSidebarSkeleton({
  className,
}: {
  className?: string
}) {
  return (
    <div
      className={cn("flex h-full shrink-0 flex-col gap-3 border-r bg-background p-3", className)}
      aria-hidden="true"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="aspect-[3/4] w-full rounded-md" />
      ))}
    </div>
  )
}
