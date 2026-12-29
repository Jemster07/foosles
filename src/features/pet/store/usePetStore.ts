import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useLocalJSONParser, type AnimationFrames, type NestedSpriteDict } from '@/composables/useLocalJSONParser';
import { shuffleArray } from '@/utils/arrayUtils';

export const usePetStore = defineStore('pet', () => {
  const { loadJSON } = useLocalJSONParser();

  const assetsLoaded = ref<boolean>(false);
  const cnt = ref<number>(0);
  const currentPosition = ref<number>(0);
  const shedPositions = ref<number[]>([]);
  const loadKey = ref<string>('neutral');
  const pendingLoadKey = ref<string | null>(null);
  const shedLevel = ref<number>(0);

  const currentSprite = ref<string>('');
  const spriteDict = ref<NestedSpriteDict>({});
  const spriteDictKeys = ref<string[]>([]);
  const spriteKeys = ref<string[]>([]);

  const shedGroup = ref<AnimationFrames>();
  const shedKeys = ref<string[]>();

  const excludeDictKeys= new Set(['shed']);

  const queueLoadKey = (nextKey: string) => {
    pendingLoadKey.value = nextKey;
  };

  const parseSprites = async (filePath: string) => {
    if (!filePath) return;

    try {
      const parsedData = (await loadJSON(filePath)) as NestedSpriteDict;

      if (parsedData) {
        spriteDict.value = parsedData;
        spriteDictKeys.value = Object.keys(parsedData).filter((item) => !excludeDictKeys.has(item));

        const spriteGroup = parsedData[loadKey.value];

        if (spriteGroup) {
          spriteKeys.value = Object.keys(spriteGroup);

          const firstFrameKey = spriteKeys.value[0];
          if (firstFrameKey) {
            currentSprite.value = spriteGroup[firstFrameKey] || '';
          }
        }

        if (shedGroup.value === undefined) {
          shedGroup.value = parsedData['shed'];

          if (shedGroup.value) {
            shedKeys.value = Object.keys(shedGroup.value);
          }
        }
      }
    } catch (err) {
      console.error("Failed to parse sprites:", err);
    }
  };

  const renderNextFrame = (directionKey: number) => {
    if (spriteKeys.value.length === 0) return;

    const activeAnimation = spriteDict.value[loadKey.value];
    if (!activeAnimation) return;

    const nextFrameKey = spriteKeys.value[directionKey];

    if (nextFrameKey) {
      currentSprite.value = activeAnimation[nextFrameKey] || '';
      cnt.value++;
    }
  };

  const getShedSprites = (): string[] => {
    if (!shedGroup.value || !shedKeys.value || shedKeys.value.length === 0) return [];

    const shedSpriteArray: string[] = [];

    for (let i = 0; i < shedLevel.value; i++) {
      const frameIndex = (cnt.value + i) % shedKeys.value.length;
      const targetKey = shedKeys.value[frameIndex] || '';

      shedSpriteArray.push(shedGroup.value[targetKey] || '');
    }

    return shedSpriteArray;
  };

  const updateSpritePosition = (gridMin: number, gridMax: number) => {
    if (assetsLoaded.value === false) return;

    const randomNum = Math.floor(Math.random() * 10);
    const isOdd = randomNum % 2 !== 0;

    if (isOdd && currentPosition.value > gridMin) {
      currentPosition.value--;
      renderNextFrame(2);
    } else if (!isOdd && currentPosition.value < gridMax) {
      currentPosition.value++;
      renderNextFrame(1);
    } else {
      renderNextFrame(0);
    }
  }

  const updateShedPositions = (gridMin: number, gridMax: number) => {
    if (assetsLoaded.value === false) return;

    syncShedPositions(gridMin, gridMax);

    const newPositions: number[] = [];

    for (let i = 0; i < shedPositions.value.length; i++) {
      const currentPos = shedPositions.value[i] ?? gridMin;

      const randomNum = Math.floor(Math.random() * 10);
      const isOdd = randomNum % 2 !== 0;

      let targetPos = currentPos;

      if (isOdd && currentPos > gridMin) {
        targetPos = currentPos - 1;
      } else if (!isOdd && currentPos < gridMax) {
        targetPos = currentPos + 1;
      }

      if (targetPos === currentPosition.value || newPositions.includes(targetPos)) {
        const allOpenSlots: number[] = [];

        for (let s = gridMin; s <= gridMax; s++) {
          if (s !== currentPosition.value && !newPositions.includes(s)) {
            allOpenSlots.push(s);
          }
        }

        if (allOpenSlots.length > 0) {
          const shuffledOpen = shuffleArray(allOpenSlots);
          targetPos = shuffledOpen[0] ?? gridMin;
        }
      }

      newPositions.push(targetPos);
    }

    shedPositions.value = newPositions;
  };

  const syncShedPositions = (gridMin: number, gridMax: number) => {
    const targetLevel = Math.max(0, Math.min(shedLevel.value, gridMax - gridMin));

    const seen = new Set<number>([currentPosition.value]);
    const cleaned: number[] = [];

    for (const pos of shedPositions.value) {
      if (pos >= gridMin && pos <= gridMax && !seen.has(pos) && cleaned.length < targetLevel) {
        seen.add(pos);
        cleaned.push(pos);
      }
    }

    while (cleaned.length > targetLevel) {
      cleaned.pop();
    }

    if (cleaned.length < targetLevel) {
      const openSlots: number[] = [];
      for (let pos = gridMin; pos <= gridMax; pos++) {
        if (!seen.has(pos)) {
          openSlots.push(pos);
        }
      }

      const shuffledOpen = shuffleArray(openSlots);
      while (cleaned.length < targetLevel && shuffledOpen.length > 0) {
        const nextPos = shuffledOpen.pop();
        if (nextPos !== undefined) {
          cleaned.push(nextPos);
        }
      }
    }

    shedPositions.value = cleaned;
  };

  const adjustShedLevel = (adjustAmount: number, gridMin: number, gridMax: number) => {
    const totalGridSlots = gridMax - gridMin + 1;
    const maxShedLevel = Math.max(0, totalGridSlots - 1);
    const nextLevel = Math.min(maxShedLevel, Math.max(0, shedLevel.value + adjustAmount));

    if (nextLevel === shedLevel.value && shedPositions.value.length === nextLevel) {
      return;
    }

    shedLevel.value = nextLevel;

    if (assetsLoaded.value) {
      syncShedPositions(gridMin, gridMax);
    }
  };

  return {
    assetsLoaded,
    cnt,
    currentSprite,
    spriteDictKeys,
    currentPosition,
    shedPositions,
    shedLevel,
    loadKey,
    pendingLoadKey,
    parseSprites,
    getShedSprites,
    updateSpritePosition,
    updateShedPositions,
    syncShedPositions,
    adjustShedLevel,
    queueLoadKey
  };
});
