/**
 * Shared materials for the arena.
 * Created once at module load - reused by every component.
 */
import * as THREE from "three";
import { SCENE_CONFIG } from "@/config/sceneConfig";

export const woodMaterial = new THREE.MeshStandardMaterial({
  color: SCENE_CONFIG.colors.wood,
  roughness: 0.85,
  metalness: 0.0,
});

export const woodDarkMaterial = new THREE.MeshStandardMaterial({
  color: SCENE_CONFIG.colors.woodDark,
  roughness: 0.9,
  metalness: 0.0,
});

export const groundMaterial = new THREE.MeshStandardMaterial({
  color: SCENE_CONFIG.colors.ground,
  roughness: 1.0,
  metalness: 0.0,
});

export const stoneMaterial = new THREE.MeshStandardMaterial({
  color: SCENE_CONFIG.colors.stone,
  roughness: 0.95,
  metalness: 0.0,
});

export const strawMaterial = new THREE.MeshStandardMaterial({
  color: SCENE_CONFIG.colors.straw,
  roughness: 1.0,
  metalness: 0.0,
});

export const metalMaterial = new THREE.MeshStandardMaterial({
  color: "#2a2a2a",
  roughness: 0.4,
  metalness: 0.8,
});
