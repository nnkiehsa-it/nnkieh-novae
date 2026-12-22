import { create } from "zustand";
import { getCategoryCatalog } from "@/services/categories";
import { fetchSessionBootstrap } from "@/services/session";
import type {
  FacilityCategoryConfig,
  IssueCategoryConfig,
  PlatformFeatures,
  ImageUploadSettings,
} from "@/types/categories";
import { IMAGE_COMPRESSION, IMAGE_UPLOAD_LIMITS } from "@shared/rate-limits.ts";

interface Catalog {
  facilityCategories: FacilityCategoryConfig[];
  features: PlatformFeatures;
  imageUploads: ImageUploadSettings;
  issueCategories: IssueCategoryConfig[];
}

interface CategoryState extends Catalog {
  error: string;
  loaded: boolean;
  loading: boolean;
}

const defaultFeatures: PlatformFeatures = {
  announcementMaxImages: IMAGE_UPLOAD_LIMITS.announcementMaxImages,
  announcementCommentMaxImages: IMAGE_UPLOAD_LIMITS.commentMaxImages,
  announcementCommentsEnabled: true,
  facilitiesEnabled: true,
  issuesEnabled: true,
};

const defaultImageUploads: ImageUploadSettings = {
  maxDimension: IMAGE_COMPRESSION.maxDimension,
  maxUploadKilobytes: IMAGE_COMPRESSION.maxUploadKilobytes,
  webpQuality: IMAGE_COMPRESSION.webpQuality,
};

const initialCategoryState: CategoryState = {
  error: "",
  facilityCategories: [],
  features: defaultFeatures,
  issueCategories: [],
  imageUploads: defaultImageUploads,
  loaded: false,
  loading: false,
};
const useCategoryStore = create<CategoryState>(() => initialCategoryState);
let loadPromise: Promise<void> | null = null;
let catalogVersion = 0;
let imageSettingsVersion = 0;

const sorted = <T extends { sortOrder: number }>(categories: readonly T[]) =>
  [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

/** Stores the parts of a catalog that were read; a part left out keeps its value. */
function storeCatalog(next: Partial<Catalog>, status: Partial<CategoryState> = {}) {
  useCategoryStore.setState((state) => ({
    ...status,
    facilityCategories: next.facilityCategories ? sorted(next.facilityCategories) : state.facilityCategories,
    features: next.features ?? state.features,
    imageUploads: next.imageUploads ?? state.imageUploads,
    issueCategories: next.issueCategories ? sorted(next.issueCategories) : state.issueCategories,
  }));
}

const LOADED = { error: "", loaded: true, loading: false };

export function seedCategoryCatalog(next: Catalog) {
  catalogVersion += 1;
  imageSettingsVersion += 1;
  storeCatalog(next, LOADED);
}

export function seedImageUploadSettings(imageUploads: ImageUploadSettings) {
  imageSettingsVersion += 1;
  storeCatalog({ imageUploads });
}

export async function ensureCategoryCatalog(force = false) {
  if (!force && useCategoryStore.getState().loaded) return;
  if (!force && loadPromise) return await loadPromise;
  useCategoryStore.setState({ error: "", loading: true });
  const version = ++catalogVersion;
  const imageVersion = imageSettingsVersion;
  const current = () => version === catalogVersion;
  // Image settings saved while this read was under way are newer than its answer.
  const withoutOverriddenImages = (catalog: Partial<Catalog>) =>
    imageVersion === imageSettingsVersion ? catalog : { ...catalog, imageUploads: undefined };
  let request!: Promise<void>;
  request = (async () => {
    try {
      if (!force) {
        const bootstrap = await fetchSessionBootstrap();
        if (current()) storeCatalog(withoutOverriddenImages(bootstrap.catalog), LOADED);
        return;
      }
      await getCategoryCatalog({ onCatalog: (panel) => {
        if (current()) storeCatalog(withoutOverriddenImages(panel));
      } });
      if (current()) useCategoryStore.setState({ loaded: true });
    } catch (error) {
      if (!current()) return;
      useCategoryStore.setState({ error: error instanceof Error ? error.message : "common.loadFailed" });
      throw error;
    } finally {
      if (current()) useCategoryStore.setState({ loading: false });
      if (loadPromise === request) loadPromise = null;
    }
  })();
  loadPromise = request;
  return await request;
}

export function clearCategoryCatalog() {
  catalogVersion += 1;
  imageSettingsVersion += 1;
  useCategoryStore.setState(initialCategoryState, true);
  loadPromise = null;
}

export function findIssueCategory(categoryId: string | null | undefined) {
  return (
    useCategoryStore.getState().issueCategories.find((category) => category.id === categoryId) ?? null
  );
}

export function findFacilityCategory(categoryId: string | null | undefined) {
  return (
    useCategoryStore.getState().facilityCategories.find((category) => category.id === categoryId) ??
    null
  );
}

export function getDefaultIssueCategoryId() {
  return (
    useCategoryStore.getState().issueCategories.find((category) => category.isDefault)?.id ??
    useCategoryStore.getState().issueCategories[0]?.id ??
    ""
  );
}

export function getDefaultFacilityCategoryId() {
  return (
    useCategoryStore.getState().facilityCategories.find((category) => category.isDefault)?.id ??
    useCategoryStore.getState().facilityCategories[0]?.id ??
    ""
  );
}

export function getIssueCategorySnapshot() {
  return [...useCategoryStore.getState().issueCategories];
}

export function getPlatformFeaturesSnapshot() {
  return { ...useCategoryStore.getState().features };
}

export function getImageUploadSettingsSnapshot() {
  return { ...useCategoryStore.getState().imageUploads };
}

export function useCategories() {
  const snapshot = useCategoryStore();
  return {
    ...snapshot,
    activeFacilityCategories: snapshot.facilityCategories,
    activeIssueCategories: snapshot.issueCategories,
    announcementCommentsEnabled: snapshot.features.announcementCommentsEnabled,
    facilitiesEnabled: snapshot.features.facilitiesEnabled,
    issuesEnabled: snapshot.features.issuesEnabled,
    refresh: () => ensureCategoryCatalog(true),
  };
}
