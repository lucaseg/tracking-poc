import { Suspense } from 'react'
import { HistoryContent } from '@/components/history/history-content'
import { Skeleton } from '@/components/ui/skeleton'

function HistoryLoading() {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col p-4 lg:p-6">
      <div className="mb-6">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex gap-4 mb-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="flex-1 grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-full" />
        <Skeleton className="h-full" />
      </div>
    </div>
  )
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<HistoryLoading />}>
      <HistoryContent />
    </Suspense>
  )
}
