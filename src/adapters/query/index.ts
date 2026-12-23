// The owning surface for query caching. A client is created per SSR request by the router.
// This library adapter deliberately preserves Query's API; it is not a service contract.
export {
  QueryClient,
  QueryClientProvider,
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
