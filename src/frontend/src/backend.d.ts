import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface Public__1 {
    id: Id;
    url?: string;
    title: string;
    thumbnail?: ExternalBlob;
    blob?: ExternalBlob;
    description: string;
    addedAt: Time;
    bundleId: string;
    orderIndex: bigint;
}
export type Id = string;
export interface Public {
    id: Id;
    title: string;
    owner: Principal;
    createdAt: Time;
    tags: Array<string>;
    description: string;
    isPublic: boolean;
    videoIds: Array<Id>;
    videos: Array<Public__1>;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addVideo(bundleId: Id, videoId: Id, title: string, description: string, url: string | null, blob: ExternalBlob | null, thumbnail: ExternalBlob | null, orderIndex: bigint): Promise<Public__1>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBundle(id: Id, title: string, description: string, isPublic: boolean, tags: Array<string>): Promise<Public>;
    deleteBundle(id: Id): Promise<void>;
    getBundle(id: Id): Promise<Public>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVideo(id: Id): Promise<Public__1>;
    isCallerAdmin(): Promise<boolean>;
    listBundlesByOwner(ownerId: Principal): Promise<Array<Public>>;
    listPublicBundles(): Promise<Array<Public>>;
    removeVideo(bundleId: Id, videoId: Id): Promise<void>;
    reorderVideos(bundleId: Id, videoIds: Array<Id>): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchBundlesByTerm(searchTerm: string): Promise<Array<Public>>;
    searchVideosByTitle(searchTerm: string): Promise<Array<Public__1>>;
    updateBundleDetails(id: Id, title: string, description: string, isPublic: boolean, tags: Array<string>): Promise<Public>;
}
