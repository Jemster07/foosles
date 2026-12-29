<script setup lang="ts">
import { usePetStore } from '@/features/pet/store/usePetStore';
import { storeToRefs } from 'pinia';
import { ref, watch } from 'vue';

const petStore = usePetStore();

const { cnt, shedLevel } = storeToRefs(petStore);
const { adjustShedLevel } = petStore;

const gridMin = -3; // Will be moved to the SettingsStore object
const gridMax = 3; // Will be moved to the SettingsStore object

const selectedState = ref<string>('neutral');
const isApplying = ref(false);

const waitForNextTick = (timeoutMs = 2000) =>
  new Promise<void>((resolve, reject) => {
    const startCnt = cnt.value;
    let settled = false;
    const watcher: { stop?: () => void } = {};

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      watcher.stop?.();
      reject(new Error('Timed out waiting for count to increment'));
    }, timeoutMs);

    watcher.stop = watch(
      cnt,
      (current) => {
        if (current !== startCnt && !settled) {
          settled = true;
          clearTimeout(timer);
          resolve();
        }
      },
      { once: true }
    );
  });

const changeState = async () => {
  if (isApplying.value) return;

  isApplying.value = true;
  try {
    petStore.pendingLoadKey = selectedState.value;
    await waitForNextTick();
  } finally {
    isApplying.value = false;
  }
};
</script>

<template>
  <div class="stat-container">
    <div class="flex-container">
      <div class="flex-item">
        <h1>PetStats</h1>
      </div>
    </div>

    <form class="flex-container" @submit.prevent="changeState">
      <div class="flex-item">
        <select id="stateSelect" v-model="selectedState">
          <option value="neutral">neutral</option>
          <option value="blink">blink</option>
          <option value="down">down</option>
          <option value="sad">sad</option>
          <option value="shocked">shocked</option>
          <option value="sleep">sleep</option>
        </select>
      </div>
      <div class="flex-item">
        <button type="submit" :disabled="isApplying">
          {{ isApplying ? 'Applying...' : 'Apply' }}
        </button>
      </div>
    </form>

    <div class="flex-container">
      <div class="flex-item">
        <button type="button" :disabled="shedLevel <= 0" @click="adjustShedLevel(-1, gridMin, gridMax)">
          Shed Less
        </button>
      </div>
      <div class="flex-item">
        <button type="button" :disabled="shedLevel >= gridMax - gridMin" @click="adjustShedLevel(1, gridMin, gridMax)">
          Shed More
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stat-container {
  display: block;
  border: 1px solid red;
  width: 490px;
  /* The width will be determined in the SettingsStore object and imported here */
}

.flex-container {
  display: flex;
  flex-flow: row wrap;
  border: 1px solid blue;
  width: max-content;
}

.flex-item {
  flex: 0 1 auto;
}
</style>
