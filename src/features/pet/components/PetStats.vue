<script setup lang="ts">

</script>

<template>
  <div class="container">
    <h1 id="petStatsTitle">PetStats</h1>

    <select id="moodSelect">
      <option selected>neutral</option>
      <option>blink</option>
      <option>down</option>
      <option>sad</option>
      <option>shocked</option>
      <option>sleep</option>
    </select>

    <button id="applyMoodBtn">Apply</button>

    <button id="shedLessBtn">Shed Less</button>
    <button id="shedMoreBtn">Shed More</button>
  </div>
</template>

<style scoped>
.container {
  display: grid;
  gap: 10px 10px;
  grid-template-columns: repeat(3, 100px);
  grid-template-rows: repeat(3, 50px);
  grid-template-areas:
    "title title title"
    "mood mood applyMood"
    "shedLess shedMore .";
  align-items: center;
  border: 1px solid black;
}

#petStatsTitle {
  grid-area: title;
}

#moodSelect {
  grid-area: mood;
}

#applyMoodBtn {
  grid-area: applyMood;
}

#shedLessBtn {
  grid-area: shedLess;
}

#shedMoreBtn {
  grid-area: shedMore;
}
</style>
