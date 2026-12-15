<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';
import { AlertTriangle } from 'lucide-vue-next';
import { useMailStore } from '../../stores/mailStore';

const store = useMailStore();
const dialog = ref<HTMLDialogElement | null>(null);
const cancelButton = ref<HTMLButtonElement | null>(null);
watch(() => store.deleteConfirmation, async (confirmation) => {
  await nextTick();
  if (confirmation !== store.deleteConfirmation) return;
  if (confirmation && !dialog.value?.open) {
    dialog.value?.showModal();
    cancelButton.value?.focus();
  } else if (!confirmation && dialog.value?.open) dialog.value.close();
});
onUnmounted(() => store.finishDeleteConfirmation(false));
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/85 backdrop:backdrop-blur-sm"
      aria-labelledby="delete-mail-title" aria-describedby="delete-mail-description"
      @cancel.prevent="store.finishDeleteConfirmation(false)" @keydown.esc.stop>
      <div v-if="store.deleteConfirmation" class="p-5">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-400"><AlertTriangle class="h-5 w-5" /></div>
          <h2 id="delete-mail-title" class="text-base font-bold">{{ store.deleteConfirmation.permanent ? 'Slet e-mail permanent' : 'Flyt til papirkurven' }}</h2>
        </div>
        <div id="delete-mail-description" class="mt-4 break-words text-sm text-slate-200">
          <p>{{ store.deleteConfirmation.question }}</p>
          <p v-if="store.deleteConfirmation.warning" class="mt-3 whitespace-pre-line text-amber-300">{{ store.deleteConfirmation.warning }}</p>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button ref="cancelButton" type="button" class="rounded-lg border border-slate-600 px-4 py-2 text-sm hover:bg-slate-800" @click="store.finishDeleteConfirmation(false)">Annuller</button>
          <button type="button" class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500" @click="store.finishDeleteConfirmation(true)">{{ store.deleteConfirmation.permanent ? 'Slet permanent' : 'Flyt til papirkurven' }}</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
