<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import { tr } from './i18n'
import { computed, ref, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import { messages, messageCategories, markRead, removeMessages } from './messages'

const category = ref('全部消息')
const currentPage = ref(1)
const filtered = computed(() =>
  messages.value.filter((m) => category.value === '全部消息' || m.category === category.value),
)
const visible = computed(() =>
  filtered.value.slice((currentPage.value - 1) * 10, currentPage.value * 10),
)
watch(category, () => {
  currentPage.value = 1
})
watch(
  () => filtered.value.length,
  (length) => {
    currentPage.value = Math.min(currentPage.value, Math.max(1, Math.ceil(length / 10)))
  },
)
function readAll() {
  filtered.value.forEach((m) => markRead(m.id))
}
async function deleteAll() {
  const ids = filtered.value.map((m) => m.id)
  try {
    await ElMessageBox.confirm(tr('确定删除当前分类中的全部消息？'), tr('删除消息'), {
      confirmButtonText: tr('删除'),
      cancelButtonText: tr('取消'),
      type: 'warning',
    })
  } catch {
    return
  }
  removeMessages(ids)
}
</script>

<template>
  <div class="message-page">
    <SiteHeader active="messages" />
    <main class="message-layout">
      <aside class="message-sidebar">
        <h1>{{ $t('text174') }}</h1>
        <button
          v-for="item in messageCategories"
          :key="item"
          :class="{ selected: category === item }"
          :aria-pressed="category === item"
          @click="category = item"
        >
          {{ tr(item) }}
        </button>
      </aside>
      <div class="message-content">
        <section
          class="message-list"
          :aria-label="tr(category)"
        >
          <h2>{{ tr(category) }}</h2>
          <div class="message-actions">
            <button
              :disabled="!filtered.some((m) => !m.read)"
              @click="readAll"
            >
              {{ $t('text175') }}</button
            ><button
              :disabled="!filtered.length"
              @click="deleteAll"
            >
              {{ $t('text185') }}
            </button>
          </div>
          <div class="message-rows">
            <article
              v-for="message in visible"
              :key="message.id"
              class="message-row"
              :class="{ read: message.read }"
            >
              <button
                class="message-text"
                :aria-label="`${tr(message.read ? '已读' : '标记已读')}: ${tr(message.text)}`"
                @click="markRead(message.id)"
              >
                <span>{{ tr(message.text) }}</span
                ><time>{{ tr(message.date) }}</time>
              </button>
              <button
                class="message-delete"
                @click="removeMessages([message.id])"
              >
                {{ $t('text182') }}
              </button>
            </article>
            <el-empty
              v-if="!visible.length"
              :description="$t('text177')"
              :image-size="80"
            />
          </div>
        </section>
        <el-pagination
          class="message-pagination"
          v-model:current-page="currentPage"
          :page-size="10"
          :total="filtered.length"
          layout="prev, pager, next"
          :hide-on-single-page="false"
        />
      </div>
    </main>
  </div>
</template>

<style scoped>
.message-page {
  min-width: 1280px;
  min-height: 100vh;
  background: #f6f6f6;
  color: #10151f;
}
.message-page .user-right {
  align-self: stretch;
}
.message-layout {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 20px;
  padding: 40px 0 20px;
}
.message-sidebar {
  min-height: calc(100vh - 124px);
  padding: 24px 0;
  background: #fff;
  border-right: 1px solid #ebeef5;
  border-radius: 4px;
}
.message-sidebar h1 {
  font-size: 16px;
  font-weight: 500;
  margin: 0 20px 24px;
  color: #10151f;
}
.message-sidebar button {
  display: block;
  width: 100%;
  height: 56px;
  padding: 0 20px;
  border: 0;
  border-right: 2px solid transparent;
  background: transparent;
  color: #6d7585;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
}
.message-sidebar button:hover {
  color: #10151f;
}
.message-sidebar button.selected {
  background: #f5f7fa;
  border-right: 2px solid #ffd633;
  color: #10151f;
}
.message-list {
  background: #fff;
  border-radius: 4px;
}
.message-list h2 {
  font-size: 16px;
  font-weight: 500;
  padding: 20px;
  margin: 0;
  color: #10151f;
  border-bottom: 1px solid #ebeef5;
}
.message-actions {
  margin: 0 20px;
  min-height: 56px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 6px;
}
.message-actions button {
  height: 40px;
  min-width: 88px;
  padding: 0 20px;
  border: 0;
  border-radius: 4px;
  background: #edeff5;
  color: #10151f;
  font-size: 14px;
  cursor: pointer;
}
.message-actions button:hover:not(:disabled) {
  background: #f2f4f8;
}
.message-actions button:disabled {
  background: #f5f7fa;
  color: #c0c4cc;
  cursor: not-allowed;
}
.message-rows {
  padding: 0 20px;
}
.message-row {
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 67px;
  border-bottom: 1px solid #ebeef5;
  padding-left: 20px;
}
.message-text {
  min-width: 0;
  flex: 1;
  text-align: left;
  border: 0;
  background: none;
  cursor: pointer;
  padding: 12px 0;
  color: #10151f;
  font-size: 14px;
  line-height: 20px;
}
.message-text span {
  overflow-wrap: anywhere;
}
.message-text time {
  display: block;
  font-size: 12px;
  color: #6d7585;
  margin-top: 3px;
  line-height: 16px;
}
.message-row.read .message-text {
  color: #6d7585;
}
.message-delete {
  flex-shrink: 0;
  padding: 4px 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 14px;
  cursor: pointer;
}
.message-delete:hover {
  color: #b98c00;
}
.message-pagination {
  justify-content: flex-end;
  margin-top: 20px;
  --el-pagination-bg-color: transparent;
  --el-pagination-button-disabled-bg-color: transparent;
}
.message-pagination :deep(.el-pager li) {
  color: #6d7585;
}
.message-pagination :deep(.el-pager li.is-active) {
  background: transparent;
  color: #dfb200;
  font-weight: 500;
}
.message-pagination :deep(.el-pager li:hover),
.message-pagination :deep(.btn-prev:hover),
.message-pagination :deep(.btn-next:hover) {
  color: #dfb200;
}
@media (max-width: 1240px) {
  .message-layout {
    margin: 0 24px;
  }
}
@media (max-width: 700px) {
  .message-page .user-nav {
    padding: 0 16px;
    gap: 16px;
  }
  .message-page .user-nav nav,
  .message-page .user-right > a:not(.avatar) {
    display: none;
  }
  .message-layout {
    display: block;
    margin: 0 16px;
    padding-top: 24px;
  }
  .message-sidebar {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }
  .message-sidebar h1 {
    width: 100%;
    margin: 0 0 12px;
  }
  .message-sidebar button {
    width: auto;
    padding: 0 12px;
    height: 40px;
  }
  .message-row {
    padding-left: 0;
    gap: 12px;
  }
  .message-page .user-right {
    gap: 20px;
  }
}
</style>
