import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Task } from "@/src/api";

export function useToggle(kind: Task["kind"]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (t: Task) => api(`/tasks/${t.id}`, { method: "PATCH", body: { done: !t.done } }),
    onMutate: (t) => {
      qc.setQueryData<Task[]>(["tasks", kind], (old) => old?.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks", kind] }),
  });
}
