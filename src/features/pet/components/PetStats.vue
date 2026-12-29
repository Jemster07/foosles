<script setup lang="ts">

</script>

<template>
  <div class="stat-container">
    <div class="flex-container">
      <div class="flex-item">
        <h1 style="margin: 0;">PetStats</h1>
      </div>
    </div>

    <div class="flex-container">
      <div class="flex-item">
        <select>
          <option selected>neutral</option>
          <option>blink</option>
          <option>down</option>
          <option>sad</option>
          <option>shocked</option>
          <option>sleep</option>
        </select>
      </div>
      <div class="flex-item">
        <button>Apply</button>
      </div>
    </div>

    <div class="flex-container">
      <div class="flex-item">
        <button>Shed Less</button>
      </div>
      <div class="flex-item">
        <button>Shed More</button>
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
