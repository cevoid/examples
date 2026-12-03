import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useCevoidClient } from './CevoidProvider'
import type { ReviewSort } from './types'

export interface ReviewFilters {
  sort: ReviewSort
  rating: number | null
  withMedia: boolean
}

export const reviewKeys = {
  all: (productRef: string) => ['cevoid', 'reviews', productRef] as const,
  summary: (productRef: string) => [...reviewKeys.all(productRef), 'summary'] as const,
  list: (productRef: string, filters: ReviewFilters, pageSize: number) =>
    [...reviewKeys.all(productRef), 'list', filters, pageSize] as const,
  photos: (productRef: string, limit: number) => [...reviewKeys.all(productRef), 'photos', limit] as const
}

/** The product's average rating, review count and star distribution. */
export function useReviewSummary(productRef: string) {
  const client = useCevoidClient()
  return useQuery({
    queryKey: reviewKeys.summary(productRef),
    queryFn: ({ signal }) => client.getReviewSummary(productRef, signal)
  })
}

/** The latest reviews with photos, for the photo grid, and how many reviews have photos in all. */
export function useReviewPhotos(productRef: string, limit = 6) {
  const client = useCevoidClient()
  return useQuery({
    queryKey: reviewKeys.photos(productRef, limit),
    queryFn: ({ signal }) => client.listReviews(productRef, { withMedia: true, limit }, signal)
  })
}

/**
 * The product's reviews, a page at a time. Each set of filters is its own query, so a cursor is only ever
 * used with the filters it came from. While a new sort or filter loads, the previous reviews stay on screen.
 */
export function useProductReviews(productRef: string, filters: ReviewFilters, pageSize = 10) {
  const client = useCevoidClient()
  const query = useInfiniteQuery({
    queryKey: reviewKeys.list(productRef, filters, pageSize),
    queryFn: ({ pageParam, signal }) =>
      client.listReviews(productRef, { ...filters, limit: pageSize, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    placeholderData: keepPreviousData
  })

  return {
    reviews: query.data?.pages.flatMap((page) => page.reviews) ?? [],
    matchedCount: query.data?.pages[0]?.matchedCount ?? 0,
    isPending: query.isPending,
    error: query.isError && !query.isFetchNextPageError ? query.error : null,
    isRefreshing: query.isPlaceholderData,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreFailed: query.isFetchNextPageError,
    loadMore: () => query.fetchNextPage()
  }
}
