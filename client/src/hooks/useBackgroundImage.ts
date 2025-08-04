import { useQuery } from "@tanstack/react-query";

export function useBackgroundImage(sectionId: string) {
  return useQuery({
    queryKey: [`/api/background-images/${sectionId}`],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}