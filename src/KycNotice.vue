<script setup>
defineProps({ modelValue: Boolean })
defineEmits(['update:modelValue'])
</script>
<template>
  <div
    v-if="modelValue"
    class="kyc-notice-mask"
    @click.self="$emit('update:modelValue', false)"
  >
    <section
      class="kyc-notice"
      role="dialog"
      aria-modal="true"
      :aria-label="$t('walletNoticeTitle')"
    >
      <header>
        <h2>{{ $t('walletNoticeTitle') }}</h2>
        <button
          type="button"
          :aria-label="$t('kycClose')"
          @click="$emit('update:modelValue', false)"
        >
          ✕
        </button>
      </header>
      <p>{{ $t('kycRequiredNotice') }}</p>
      <div class="kyc-notice-actions">
        <button
          class="kyc-notice-cancel"
          type="button"
          @click="$emit('update:modelValue', false)"
        >
          {{ $t('text183') }}
        </button>
        <a
          class="kyc-notice-confirm"
          href="/bge/hk/zh-CN/user/kyc"
          >{{ $t('withdrawGoVerify') }}</a
        >
      </div>
    </section>
  </div>
</template>
<style scoped>
/* Aligned to customer-web components/common/Confirm.vue + KycErrorDialog.vue dialogs. */
.kyc-notice-mask {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgb(0 0 0 / 50%);
}
.kyc-notice {
  width: 400px;
  max-width: 100%;
  padding: 32px;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
}
.kyc-notice header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.kyc-notice h2 {
  flex: 1;
  margin: 0;
  color: #10151f;
  text-align: center;
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
}
.kyc-notice header button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
  color: #909399;
  font-size: 24px;
  line-height: 24px;
  cursor: pointer;
}
.kyc-notice p {
  margin: 24px 0 0;
  color: #6d7585;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}
.kyc-notice-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 40px;
}
.kyc-notice-cancel,
.kyc-notice-confirm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(50% - 8px);
  min-width: 118px;
  height: 46px;
  border: 0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}
.kyc-notice-cancel {
  background: #edeff5;
  color: #10151f;
}
.kyc-notice-cancel:hover {
  background: #f1f3f8;
}
.kyc-notice-confirm {
  border: 1px solid #ffff38;
  background: #ffff38;
  color: #10151f;
}
.kyc-notice-confirm:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
</style>
