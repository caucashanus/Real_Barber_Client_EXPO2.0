/** Parita web `story-like-heart-pop` / `story-like-heart-burst` — docs §8. */

export const STORY_LIKE_HEART_SIZE_PT = 32;
export const STORY_LIKE_COUNT_FONT_PT = 18;
export const STORY_LIKE_ICON_COUNT_GAP_PT = 8;

export const STORY_LIKE_POP_DURATION_MS = 380;
export const STORY_LIKE_POP_PEAK_SCALE = 1.26;
export const STORY_LIKE_POP_PEAK_AT = 0.4;

export const STORY_LIKE_BURST_PARTICLE_COUNT = 7;
export const STORY_LIKE_BURST_PARTICLE_SIZE_PT = 20;
export const STORY_LIKE_BURST_DURATION_MS = 720;
export const STORY_LIKE_BURST_MAX_DELAY_MS = 70;

export type StoryLikeBurstParticle = {
  key: string;
  delayMs: number;
  endX: number;
  endY: number;
  endScale: number;
  endRotationDeg: number;
};

function burstAngleRad(index: number): number {
  return -Math.PI / 2 + ((index / 6) - 0.5) * 1.5;
}

export function createStoryLikeBurstParticles(burstId: number): StoryLikeBurstParticle[] {
  const particles: StoryLikeBurstParticle[] = [];
  for (let i = 0; i < STORY_LIKE_BURST_PARTICLE_COUNT; i += 1) {
    const angle = burstAngleRad(i);
    const distance = 38 + Math.random() * 46;
    particles.push({
      key: `${burstId}-${i}`,
      delayMs: Math.random() * STORY_LIKE_BURST_MAX_DELAY_MS,
      endX: Math.cos(angle) * distance,
      endY: Math.sin(angle) * distance,
      endScale: 0.58 + Math.random() * 0.55,
      endRotationDeg: Math.random() * 50 - 25,
    });
  }
  return particles;
}

export function storyLikeBurstClearAfterMs(): number {
  return STORY_LIKE_BURST_DURATION_MS + STORY_LIKE_BURST_MAX_DELAY_MS + 40;
}