import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

export function useUser() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['/api/users', 1],
    queryFn: async () => {
      try {
        const response = await fetch('/api/users/1');
        if (!response.ok) {
          // If user doesn't exist, create a default user
          if (response.status === 404) {
            const defaultUser = {
              name: "User",
              struggle: "consistency",
              habit: "fitness",
            };
            const response = await fetch('/api/users', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(defaultUser),
            });
            if (!response.ok) {
              throw new Error('Failed to create user');
            }
            return await response.json();
          }
          throw new Error('Failed to fetch user');
        }
        return await response.json();
      } catch (error) {
        console.error('Error fetching user:', error);
        // Return a default user if there's an error
        return {
          id: 1,
          name: "User",
          struggle: "consistency",
          habit: "fitness",
          todos: [],
          journalEntries: [],
          moodEntries: [],
          reflectionEntries: [],
          notifications: [],
          friends: [],
          meetings: [],
          createdAt: new Date().toISOString(),
        };
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const updateUserMutation = useMutation({
    mutationFn: async (updates: Partial<User>) => {
      if (!user) throw new Error('No user to update');
      return apiRequest(`/api/users/${user.id}`, {
        method: 'PATCH',
        body: updates,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', 1] });
    },
    onError: (error) => {
      toast({
        title: "Error updating user",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    user,
    isLoading,
    error,
    updateUser: updateUserMutation.mutate,
    isUpdating: updateUserMutation.isPending,
  };
}