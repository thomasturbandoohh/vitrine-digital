import { useCallback, useEffect, useState } from "react";
import { demoStore, type StoreSnapshot } from "@/lib/demo-store";

export function useMyStore() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await demoStore.getMyStore();
      setSnapshot(result);
      return result;
    } catch (reason) {
      const message =
        reason instanceof Error ? reason.message : "Não foi possível carregar a vitrine.";
      setError(message);
      throw reason;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    demoStore
      .getMyStore()
      .then((result) => {
        if (active) setSnapshot(result);
      })
      .catch((reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error ? reason.message : "Não foi possível carregar a vitrine.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveDraft = useCallback(async (draft: StoreSnapshot["draft"]) => {
    const result = await demoStore.saveDraft(draft);
    setSnapshot(result);
    return result;
  }, []);

  const publish = useCallback(async () => {
    const result = await demoStore.publishStore();
    setSnapshot(result);
    return result;
  }, []);

  const unpublish = useCallback(async () => {
    const result = await demoStore.unpublishStore();
    setSnapshot(result);
    return result;
  }, []);

  const discard = useCallback(async () => {
    const result = await demoStore.discardDraft();
    setSnapshot(result);
    return result;
  }, []);

  return {
    snapshot,
    draft: snapshot?.draft ?? null,
    published: snapshot?.published ?? null,
    loading,
    error,
    reload,
    saveDraft,
    publish,
    unpublish,
    discard,
  };
}
