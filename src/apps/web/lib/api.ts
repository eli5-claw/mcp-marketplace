const API_URL = process.env.API_URL || 'http://localhost:3001'

async function fetchAPI(path: string, options?: RequestInit) {
  const url = `${API_URL}/api/v1${path}`
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  return response.json()
}

export async function getServers(params?: { 
  page?: number
  perPage?: number
  category?: string
  search?: string
  sort?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.perPage) searchParams.set('perPage', String(params.perPage))
  if (params?.category) searchParams.set('category', params.category)
  if (params?.search) searchParams.set('search', params.search)
  if (params?.sort) searchParams.set('sort', params.sort)

  return fetchAPI(`/servers?${searchParams.toString()}`)
}

export async function getServer(slug: string) {
  return fetchAPI(`/servers/${slug}`)
}

export async function getCategories() {
  return fetchAPI('/servers/categories')
}

export async function getTrending(limit?: number) {
  const searchParams = new URLSearchParams()
  if (limit) searchParams.set('limit', String(limit))
  return fetchAPI(`/servers/trending?${searchParams.toString()}`)
}

export async function getServerReviews(slug: string, params?: {
  page?: number
  perPage?: number
}) {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.perPage) searchParams.set('perPage', String(params.perPage))
  
  return fetchAPI(`/servers/${slug}/reviews?${searchParams.toString()}`)
}

export async function searchServers(query: string, options?: {
  filters?: any
  limit?: number
}) {
  return fetchAPI('/search', {
    method: 'POST',
    body: JSON.stringify({
      query,
      filters: options?.filters,
      limit: options?.limit || 5,
    }),
  })
}
