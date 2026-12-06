import hero from "@/assets/hero.jpg.asset.json";
import power from "@/assets/power.jpg.asset.json";
import hand from "@/assets/hand.jpg.asset.json";
import building from "@/assets/building.jpg.asset.json";
import plumbing from "@/assets/plumbing.jpg.asset.json";
import electrical from "@/assets/electrical.jpg.asset.json";
import paint from "@/assets/paint.jpg.asset.json";
import roofing from "@/assets/roofing.jpg.asset.json";
import fasteners from "@/assets/fasteners.jpg.asset.json";
import type { ImageKey } from "@/types";

export const heroImage = hero.url;
export const productImages: Record<ImageKey, string> = {
  power: power.url,
  hand: hand.url,
  building: building.url,
  plumbing: plumbing.url,
  electrical: electrical.url,
  paint: paint.url,
  roofing: roofing.url,
  fasteners: fasteners.url,
};
