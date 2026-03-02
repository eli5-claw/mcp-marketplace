import { getServer } from '@/lib/api'
import { ServerDetail } from '@/components/server/server-detail'
import { notFound } from 'next/navigation'

interface PageProps {
  params: { slug: string }
}

export default async function ServerPage({ params }: PageProps) {
  try {
    const server = await getServer(params.slug)
    return <ServerDetail server={server} />
  } catch {
    notFound()
  }
}
