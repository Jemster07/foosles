<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useClockStore } from '@/features/clock/store/useClockStore';

const clockStore = useClockStore();

const clockScale = '200px'; // Will be moved to the SettingsStore object

const prevSeconds = ref<number | null>(null);
const prevMinutes = ref<number | null>(null);
const prevHours = ref<number | null>(null);

const angles = computed(() => {
  const date = clockStore.currentTime;
  const hours = date.getHours() % 12;
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  return {
    hourDeg: hours * 30 + minutes * 0.5,
    minuteDeg: minutes * 6 + seconds * 0.1,
    secondDeg: seconds * 6,
    hours,
    minutes,
    seconds,
  };
});

const wrapFlags = ref({
  hour: false,
  minute: false,
  second: false,
});

watch(
  () => angles.value,
  ({ hours, minutes, seconds }) => {
    wrapFlags.value = {
      hour: prevHours.value !== null && hours < prevHours.value,
      minute: prevMinutes.value !== null && minutes < prevMinutes.value,
      second: prevSeconds.value !== null && seconds < prevSeconds.value,
    };
    prevHours.value = hours;
    prevMinutes.value = minutes;
    prevSeconds.value = seconds;
  },
  { immediate: true }
);

const springTransition = 'transform 0.15s cubic-bezier(0.4, 2.08, 0.55, 0.44)';

const handStyles = computed(() => {
  const { hourDeg, minuteDeg, secondDeg } = angles.value;

  return {
    hour: {
      transform: `translateX(-50%) rotate(${hourDeg}deg)`,
      transition: wrapFlags.value.hour ? 'none' : springTransition,
    },
    minute: {
      transform: `translateX(-50%) rotate(${minuteDeg}deg)`,
      transition: wrapFlags.value.minute ? 'none' : springTransition,
    },
    second: {
      transform: `translateX(-50%) rotate(${secondDeg}deg)`,
      transition: wrapFlags.value.second ? 'none' : springTransition,
    },
  };
});

const getSpokeStyle = (n: number) => ({
  transform: `translateX(-50%) rotate(${n * 30}deg)`,
});

const getTextStyle = (n: number) => ({
  transform: `rotate(${-n * 30}deg)`,
});

const getTickStyle = (t: number) => ({
  transform: `translateX(-50%) rotate(${t * 6}deg)`,
});
</script>

<template>
  <div class="clock-container">
    <h1 style="margin: 0;">AnalogueClock</h1>

    <div class="bounding-box" :style="{ '--clock-max-size': clockScale }">
      <div class="clock-widget">
        <div class="clock-stage">
          <div class="clock-face">
            <div v-for="t in 60" :key="`tick-${t}`" class="tick-spoke" :style="getTickStyle(t)">
              <div class="tick-mark" :class="{ 'major-tick': t % 5 === 0 }" />
            </div>

            <div v-for="n in 12" :key="`num-${n}`" class="number-spoke" :style="getSpokeStyle(n)">
              <div class="number-text" :style="getTextStyle(n)">{{ n }}</div>
            </div>

            <div :style="handStyles.hour" class="hand hour-hand" />
            <div :style="handStyles.minute" class="hand minute-hand" />
            <div :style="handStyles.second" class="hand second-hand" />
            <div class="center-cap" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.clock-container {
  display: block;
  border: 1px solid red;
  width: 490px;
  /* The width will be determined in the SettingsStore object and imported here */
}

.bounding-box {
  display: block;
  border: 1px solid black;
  width: var(--clock-max-size);
}

.clock-widget {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  container-type: inline-size;
}

.clock-stage {
  display: grid;
  place-items: center;
  width: min(100cqi, var(--clock-max-size));
  aspect-ratio: 1 / 1;
  container-type: inline-size;
}

.clock-face {
  position: relative;
  width: 100%;
  height: 100%;
  border: clamp(2px, 2cqi, 8px) solid #333;
  border-radius: 50%;
  background: #fff;
  box-sizing: border-box;
}

.tick-spoke {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1cqi;
  height: 50%;
  transform-origin: 50% 100%;
}

.tick-mark {
  width: 100%;
  height: 2cqi;
  background: #bbb;
}

.tick-mark.major-tick {
  height: 4cqi;
  width: 1.3cqi;
  background: #666;
}

.number-spoke {
  position: absolute;
  top: 0;
  left: 50%;
  width: 10cqi;
  height: 50%;
  transform-origin: 50% 100%;
  display: flex;
  justify-content: center;
}

.number-text {
  margin-top: 4cqi;
  width: 10cqi;
  height: 10cqi;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Arial', sans-serif;
  font-weight: bold;
  font-size: 7cqi;
  line-height: 1;
  color: #333;
  transform-origin: center center;
}

.hand {
  position: absolute;
  bottom: 50%;
  left: 50%;
  transform-origin: 50% 100%;
  background: #111;
  border-top-left-radius: 2cqi;
  border-top-right-radius: 2cqi;
  z-index: 2;
}

.hour-hand {
  width: 3cqi;
  height: 25%;
}

.minute-hand {
  width: 2cqi;
  height: 37.5%;
}

.second-hand {
  width: 1cqi;
  height: 42.5%;
  background: #ff0000;
}

.center-cap {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6cqi;
  height: 6cqi;
  background: #333;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  z-index: 3;
}
</style>
