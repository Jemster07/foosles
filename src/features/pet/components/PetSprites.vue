<script setup lang="ts">
import { usePetStore } from '@/features/pet/store/usePetStore';
import { useClockStore } from '@/features/clock/store/useClockStore';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';

const petStore = usePetStore();
const clockStore = useClockStore();

const filePath = '/spriteSheet.json'; // Will be moved to the SettingsStore object
const gridMin = -3; // Will be moved to the SettingsStore object
const gridMax = 3; // Will be moved to the SettingsStore object

const loadKey = 'neutral'; // Will be determined by the PetStats component
const shedLevel = 3; // Will be determined by the PetStats component

const { currentSprite, currentPosition, shedPositions, assetsLoaded, cnt } = storeToRefs(petStore);
const { parseSprites, getShedSprites, updateSpritePosition, updateShedPositions } = petStore;

const shedSprites = computed(() => getShedSprites(shedLevel));

const shedItems = computed(() => {
  return shedSprites.value.map((sprite, index) => ({
    sprite,
    position: shedPositions.value[index] ?? 0
  }));
});

const gridRange = computed(() => {
  const range: number[] = [];
  for (let i = gridMin; i <= gridMax; i++) {
    range.push(i);
  }
  return range;
});

const initSprites = async () => {
  await parseSprites(filePath, loadKey);

  assetsLoaded.value = true;
  updateSpritePosition(loadKey, gridMin, gridMax);
  updateShedPositions(shedLevel, gridMin, gridMax);
}
initSprites();

watch(
  () => clockStore.currentTime,
  () => {
    if (!assetsLoaded.value) return;
    updateSpritePosition(loadKey, gridMin, gridMax);
    updateShedPositions(shedLevel, gridMin, gridMax);
  }
);
</script>

<template>
  <div class="sprite-container">
    <h1 style="margin: 0;">PetSprites</h1>

    <!-- The gridRange value will be moved to the SettingsStore object -->
    <div class="sprite-area" :style="{ 'gridTemplateColumns': `repeat(${gridRange.length}, 70px)` }">
      <div v-for="pos in gridRange" :key="pos" class="grid">
        <pre v-show="currentPosition === pos" class="sprite-display">{{ currentSprite }}</pre>

        <template v-for="(shed, index) in shedItems" :key="index">
          <pre v-show="shed.position === pos" class="sprite-display">{{ shed.sprite }}</pre>
        </template>
      </div>
    </div>

    <div>
      <p>Assets Loaded: {{ assetsLoaded }}</p>
      <p>Frame Count: {{ cnt }}</p>
    </div>
  </div>
</template>

<style scoped>
.sprite-container {
  display: block;
  border: 1px solid red;
  width: 490px;
  /* The width will be determined in the SettingsStore object and imported here */
}

.sprite-area {
  display: grid;
  gap: 0px;
  border: 1px solid black;
  width: max-content;
}

.grid {
  padding: 5px 0px;
  text-align: center;
  /* border: 1px solid green; */
}

.sprite-display {
  font-family: monospace;
  margin: 0;
}
</style>
