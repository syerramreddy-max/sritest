import type { BodyRegion, CareCategory, RegionId } from "./types";

/**
 * The ortho/spine body regions FastTrackOrtho supports. Each region maps to a
 * care category that drives specialist routing during triage.
 */
export const BODY_REGIONS: Record<RegionId, BodyRegion> = {
  neck: { id: "neck", label: "Neck (cervical spine)", category: "spine", views: ["front", "back"] },
  shoulder: { id: "shoulder", label: "Shoulder", category: "upper-extremity", views: ["front", "back"] },
  "upper-arm": { id: "upper-arm", label: "Upper arm", category: "upper-extremity", views: ["front", "back"] },
  elbow: { id: "elbow", label: "Elbow", category: "upper-extremity", views: ["front", "back"] },
  forearm: { id: "forearm", label: "Forearm", category: "upper-extremity", views: ["front", "back"] },
  "wrist-hand": { id: "wrist-hand", label: "Wrist / hand", category: "upper-extremity", views: ["front", "back"] },
  "upper-back": { id: "upper-back", label: "Upper back (thoracic spine)", category: "spine", views: ["back"] },
  "lower-back": { id: "lower-back", label: "Lower back (lumbar spine)", category: "spine", views: ["back"] },
  hip: { id: "hip", label: "Hip", category: "lower-extremity", views: ["front", "back"] },
  thigh: { id: "thigh", label: "Thigh", category: "lower-extremity", views: ["front", "back"] },
  knee: { id: "knee", label: "Knee", category: "lower-extremity", views: ["front", "back"] },
  "lower-leg": { id: "lower-leg", label: "Lower leg / shin", category: "lower-extremity", views: ["front", "back"] },
  "ankle-foot": { id: "ankle-foot", label: "Ankle / foot", category: "foot-ankle", views: ["front", "back"] },
};

export const CARE_CATEGORY_LABEL: Record<CareCategory, string> = {
  spine: "Spine",
  "upper-extremity": "Upper Extremity (Shoulder/Elbow/Hand)",
  "lower-extremity": "Lower Extremity (Hip/Knee)",
  "foot-ankle": "Foot & Ankle",
};

export function regionLabel(id: RegionId): string {
  return BODY_REGIONS[id]?.label ?? id;
}
