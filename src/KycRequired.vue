<script setup>
// Stands in for the order, asset, payment and API pages when the signed-in demo account has not
// passed verification. Those pages hold no business data for such an account, so the entry sends
// the visitor to 身份认证 instead of showing empty tables.
</script>
<template>
  <section class="kyc-required">
    <h3>{{ $t('text009') }}</h3>
    <p>{{ $t('kycRequiredNotice') }}</p>
    <a href="/bge/hk/zh-CN/user/kyc">{{ $t('withdrawGoVerify') }}</a>
  </section>
</template>
<style scoped>
/* Aligned to the repo's warning box (xc-kyc-warning) and primary button. */
.kyc-required {
  padding: 56px 32px;
  border: 1px solid #ffe58f;
  border-radius: 2px;
  background: #fffbe6;
  text-align: center;
}
.kyc-required h3 {
  margin: 0 0 12px;
  color: #606266;
  font-size: 18px;
  font-weight: 500;
}
.kyc-required p {
  margin: 0 0 24px;
  color: #606266;
  font-size: 14px;
  line-height: 20px;
}
.kyc-required a {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 20px;
  border: 1px solid #ffff38;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}
.kyc-required a:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
</style>
