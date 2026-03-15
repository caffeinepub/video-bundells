import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Public, Public__1 } from "../backend";
import type { ExternalBlob } from "../backend";
import { useActor } from "./useActor";

export type { Public, Public__1 };

// ── Queries ─────────────────────────────────────────────────────────────────

export function useListPublicBundles() {
  const { actor, isFetching } = useActor();
  return useQuery<Public[]>({
    queryKey: ["public-bundles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPublicBundles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchBundles(term: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Public[]>({
    queryKey: ["search-bundles", term],
    queryFn: async () => {
      if (!actor || !term.trim()) return [];
      return actor.searchBundlesByTerm(term.trim());
    },
    enabled: !!actor && !isFetching && term.trim().length > 0,
  });
}

export function useGetBundle(id: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Public>({
    queryKey: ["bundle", id],
    queryFn: async () => {
      if (!actor || !id) throw new Error("No bundle id");
      return actor.getBundle(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useListMyBundles(principal: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Public[]>({
    queryKey: ["my-bundles", principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.listBundlesByOwner(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["is-admin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Bundle Mutations ────────────────────────────────────────────────────────

export function useCreateBundle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      title: string;
      description: string;
      isPublic: boolean;
      tags: string[];
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createBundle(
        vars.id,
        vars.title,
        vars.description,
        vars.isPublic,
        vars.tags,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["public-bundles"] });
      qc.invalidateQueries({ queryKey: ["my-bundles"] });
    },
  });
}

export function useUpdateBundle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      title: string;
      description: string;
      isPublic: boolean;
      tags: string[];
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateBundleDetails(
        vars.id,
        vars.title,
        vars.description,
        vars.isPublic,
        vars.tags,
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["public-bundles"] });
      qc.invalidateQueries({ queryKey: ["my-bundles"] });
      qc.invalidateQueries({ queryKey: ["bundle", vars.id] });
    },
  });
}

export function useDeleteBundle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteBundle(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["public-bundles"] });
      qc.invalidateQueries({ queryKey: ["my-bundles"] });
    },
  });
}

// ── Video Mutations ─────────────────────────────────────────────────────────

export function useAddVideo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      bundleId: string;
      videoId: string;
      title: string;
      description: string;
      url: string | null;
      blob: ExternalBlob | null;
      thumbnail: ExternalBlob | null;
      orderIndex: bigint;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addVideo(
        vars.bundleId,
        vars.videoId,
        vars.title,
        vars.description,
        vars.url,
        vars.blob,
        vars.thumbnail,
        vars.orderIndex,
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["bundle", vars.bundleId] });
      qc.invalidateQueries({ queryKey: ["public-bundles"] });
      qc.invalidateQueries({ queryKey: ["my-bundles"] });
    },
  });
}

export function useRemoveVideo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { bundleId: string; videoId: string }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.removeVideo(vars.bundleId, vars.videoId);
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["bundle", vars.bundleId] });
      qc.invalidateQueries({ queryKey: ["public-bundles"] });
    },
  });
}

// ── Helpers ──────────────────────────────────────────────────────────────────

export function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function getVideoThumbnail(video: Public__1): string | null {
  if (video.thumbnail) {
    return video.thumbnail.getDirectURL();
  }
  if (video.url) {
    const ytId = getYouTubeVideoId(video.url);
    if (ytId) return `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`;
  }
  return null;
}

export function getBundleThumbnail(bundle: Public): string | null {
  const sorted = [...bundle.videos].sort(
    (a, b) => Number(a.orderIndex) - Number(b.orderIndex),
  );
  for (const v of sorted) {
    const t = getVideoThumbnail(v);
    if (t) return t;
  }
  return null;
}
