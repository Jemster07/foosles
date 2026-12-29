<script setup lang="ts">
import { usePetStore } from '@/features/pet/store/usePetStore';
import { useClockStore } from '@/features/clock/store/useClockStore';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';

const petStore = usePetStore();
const clockStore = useClockStore();

const { currentSprite, currentPosition, shedPositions, assetsLoaded, cnt, loadKey, pendingLoadKey } = storeToRefs(petStore);
const { parseSprites, getShedSprites, updateSpritePosition, updateShedPositions, syncShedPositions } = petStore;

const filePath = '/spriteSheet.json'; // Will be moved to the SettingsStore object
const gridMin = -3; // Will be moved to the SettingsStore object
const gridMax = 3; // Will be moved to the SettingsStore object

const shedSprites = computed(() => getShedSprites());

const shedItems = computed(() => {
  return shedSprites.value.map((sprite, index) => ({
    id: `shed-${index}`,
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
  await parseSprites(filePath);

  assetsLoaded.value = true;
  syncShedPositions(gridMin, gridMax);
  updateSpritePosition(gridMin, gridMax);
  updateShedPositions(gridMin, gridMax);
}
initSprites();

watch(
  () => clockStore.currentTime,
  () => {
    if (!assetsLoaded.value) return;

    if (pendingLoadKey.value !== null) {
      loadKey.value = pendingLoadKey.value;
      pendingLoadKey.value = null;
    }

    updateSpritePosition(gridMin, gridMax);
    updateShedPositions(gridMin, gridMax);
  }
);
</script>

<template>
  <div class="sprite-container">
    <h1>PetSprites</h1>

    <!-- The gridRange value will be moved to the SettingsStore object -->
    <div class="sprite-area" :style="{ 'gridTemplateColumns': `repeat(${gridRange.length}, 70px)` }">
      <div v-for="pos in gridRange" :key="pos" class="grid">
        <pre v-show="currentPosition === pos" class="sprite-display">{{ currentSprite }}</pre>

        <template v-for="shed in shedItems" :key="shed.id">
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
  border: 1px solid green;
}

.sprite-display {
  font-family: monospace;
  margin: 0;
}
</style>
