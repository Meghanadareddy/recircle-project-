import { cn } from "@/lib/utils"
import { Loading03Icon } from "hugeicons-react"

function Spinner({ className, size = 16 }: { className?: string; size?: number }) {
  return (
    <Loading03Icon size={size} className={cn("animate-spin", className)} />
  )
}

export { Spinner }
