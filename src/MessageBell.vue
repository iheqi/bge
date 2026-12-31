<script setup>
import { useClickDropdown } from './useClickDropdown'
import { computed, ref } from 'vue'
import { Bell } from '@element-plus/icons-vue'
import { tr, i18n } from './i18n'
import { messages, unreadCount, markRead } from './messages'
const { root, open } = useClickDropdown()
const category = ref('all')
// OTC and 现货交易 get their own quick filters: the message centre keeps them as separate
// categories, and the bell has to be able to preview either one.
const categories = [
  { id: 'all', label: '全部', value: null },
  { id: 'system', label: '系统', value: '系统消息' },
  { id: 'wallet', label: '充提', value: '充值提现' },
  { id: 'security', label: '安全', value: '安全消息' },
  { id: 'spot', label: '现货', value: '现货交易消息' },
  { id: 'otc', label: 'OTC', value: 'OTC消息' },
]
const visibleMessages = computed(() => {
  const value = categories.find((item) => item.id === category.value).value
  return messages.value.filter((message) => !value || message.category === value)
})
const icons = {
  系统消息: '📣',
  充值提现: '💰',
  安全消息: '🔒',
  认证消息: '🪪',
  OTC消息: '🤝',
  现货交易消息: '📈',
  活动消息: '🎁',
}
function readAll() {
  messages.value.forEach((message) => markRead(message.id))
}
function relativeTime(value) {
  const minutes = Math.floor((Date.now() - new Date(value.replace(' ', 'T')).getTime()) / 60000)
  if (!Number.isFinite(minutes)) return value
  if (minutes < 1) return tr('刚刚')
  const suffix =
    minutes < 60
      ? '{count}分钟前'
      : minutes < 1440
        ? '{count}小时前'
        : minutes < 10080
          ? '{count}天前'
          : null
  if (minutes >= 1440 && minutes < 2880) return tr('昨天')
  if (!suffix) return value.slice(0, 10)
  const count =
    minutes < 60 ? minutes : minutes < 1440 ? Math.floor(minutes / 60) : Math.floor(minutes / 1440)
  const keys = { '{count}分钟前': 'text361', '{count}小时前': 'text362', '{count}天前': 'text363' }
  return i18n.global.t(keys[suffix], { count })
}
function leave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) open.value = false
}
</script>
<template>
  <div
    class="message-bell"
    ref="root"
    @focusout="leave"
  >
    <button
      class="message-trigger"
      :aria-label="tr('消息中心')"
      :aria-expanded="open"
      aria-controls="message-preview"
      :title="tr('消息中心')"
      @click="open = !open"
    >
      <span class="message-icon"
        ><el-icon :size="20"><Bell /></el-icon
        ><span
          v-if="unreadCount"
          class="message-dot"
      /></span>
      <!-- The bell is the entry point to the new message centre, so it carries the 新增 badge.
           It sits in the trigger's own flow on the right, the way the nav items carry theirs. -->
      <em class="nav-tag nav-tag-new message-tag">{{ $t('demoTagNew') }}</em>
    </button>
    <div
      v-show="open"
      id="message-preview"
      class="message-preview"
    >
      <div class="preview-toolbar">
        <button
          type="button"
          :disabled="!unreadCount"
          @click="readAll"
        >
          {{ tr('全部已读') }}
        </button>
      </div>
      <div
        class="preview-tabs"
        :aria-label="tr('消息分类')"
      >
        <button
          v-for="item in categories"
          :key="item.id"
          type="button"
          :class="{ selected: category === item.id }"
          :aria-pressed="category === item.id"
          @click="category = item.id"
        >
          {{ tr(item.label) }}
        </button>
      </div>
      <div class="preview-body">
        <a
          v-for="message in visibleMessages"
          :key="message.id"
          class="preview-message"
          :class="{ unread: !message.read }"
          href="/bge/hk/zh-CN/user/messages"
          @click="markRead(message.id)"
          ><span
            class="preview-icon"
            :class="{ 'security-icon': message.category === '安全消息' }"
            aria-hidden="true"
            >{{ icons[message.category] || '🔔' }}</span
          >
          <div class="preview-copy">
            <strong>{{ tr(message.title || message.category) }}</strong>
            <p :title="tr(message.text)">{{ tr(message.text) }}</p>
            <time :datetime="message.date.replace(' ', 'T')">{{ relativeTime(message.date) }}</time>
          </div></a
        >
        <p
          v-if="!visibleMessages.length"
          class="preview-empty"
        >
          {{ tr('暂无消息') }}
        </p>
      </div>
      <a
        class="preview-more"
        href="/bge/hk/zh-CN/user/messages"
        >{{ tr('查看全部消息 →') }}</a
      >
    </div>
  </div>
</template>
<style scoped>
.message-bell {
  position: relative;
  align-self: stretch;
  display: flex;
  align-items: center;
  z-index: 30;
}
.message-trigger {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  border: 0;
  background: transparent;
  color: #ffff38;
  cursor: pointer;
  padding: 0;
}
.message-trigger:hover {
  color: #dfb200;
}
/* The unread dot hangs off the icon, so it stays on the bell once the badge widens the trigger. */
.message-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 32px;
}
.message-tag {
  margin: 0;
  white-space: nowrap;
  pointer-events: none;
}
.message-dot {
  position: absolute;
  top: 4px;
  right: 1px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d34e47;
}
.message-preview {
  position: absolute;
  top: 100%;
  right: -30px;
  width: 350px;
  max-width: calc(100vw - 24px);
  background: #fff;
  color: #10151f;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-shadow: 0 8px 16px rgba(28, 35, 48, 0.12);
  text-align: left;
  overflow: hidden;
}
.preview-toolbar {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 12px;
  border-bottom: 1px solid #ebeef5;
}
.message-preview .preview-toolbar button {
  border: 0;
  background: transparent;
  color: #6d7585;
  padding: 0;
  font-size: 12px;
  height: auto;
  cursor: pointer;
}
.message-preview .preview-toolbar button:hover {
  color: #10151f;
}
.preview-toolbar button:disabled {
  cursor: default;
  opacity: 0.5;
}
.preview-tabs {
  display: flex;
  border-bottom: 1px solid #ebeef5;
}
.message-preview .preview-tabs button {
  flex: 1;
  height: 42px;
  padding: 0 5px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  background: #fff;
  color: #6d7585;
  font-size: 13px;
  cursor: pointer;
}
.message-preview .preview-tabs button:hover {
  color: #10151f;
}
.message-preview .preview-tabs button.selected {
  border-bottom-color: #ffd633;
  color: #10151f;
}
.preview-body {
  max-height: 360px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #c0c4cc #f6f6f6;
}
.message-preview .preview-message {
  display: flex;
  gap: 10px;
  min-height: 83px;
  padding: 12px 10px;
  border-bottom: 1px solid #f0f2f5;
  color: #10151f;
  text-decoration: none;
  white-space: normal;
}
.preview-message.unread {
  background: #fffbe9;
}
.preview-message:hover {
  background: #f5f7fa;
}
.preview-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #e5f5f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
}
.preview-icon.security-icon {
  background: #fbe5ee;
}
.preview-copy {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 1.5;
}
.preview-copy strong {
  font-weight: 500;
  color: #10151f;
}
.preview-copy p {
  margin: 2px 0;
  color: #6d7585;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.preview-copy time {
  font-size: 12px;
  color: #9fa9bd;
}
.message-preview .preview-more {
  display: block;
  padding: 15px 0;
  text-align: center;
  border-top: 1px solid #ebeef5;
  color: #dfb200;
  font-size: 13px;
  text-decoration: none;
}
.message-preview .preview-more:hover {
  color: #b98c00;
}
.preview-empty {
  padding: 35px 0;
  text-align: center;
  color: #9fa9bd;
  font-size: 13px;
}
.message-trigger:focus-visible,
.message-preview a:focus-visible,
.message-preview button:focus-visible {
  outline: 2px solid #ffd633;
  outline-offset: -2px;
}
</style>
