<template>
  <div style="text-align: center;width:200px">
    <h1></h1>
    <a-row style="color: #fff; margin-left: 4%; font-size: 18px">
      <a-col style="color: black;">用户名：</a-col>
      <a-col><a-input type="text" v-model:value="state.username" /></a-col>
    </a-row>
    <a-row style="color: #fff; margin-left: 4%; font-size: 18px">
      <a-col style="color: black;">密&nbsp;&nbsp;&nbsp;&nbsp;码：</a-col>
      <a-col><a-input type="password" v-model:value="state.password" /></a-col>
    </a-row>
    <a-row style="color: #fff; margin-left: 4%; font-size: 18px">
      <a-col>
        <a-button type="primary" @click="login">登陆 </a-button>
        &nbsp;
        <a-button @click="reset">重置</a-button>
      </a-col>
    </a-row>

  </div>
</template>
<script setup>
import { onMounted, reactive } from 'vue'
import { message } from 'ant-design-vue'
import request from '@/utils/request'
import router from '@/router/index.js'
import JSEncrypt from 'jsencrypt'
import storage from '@/router/storage'

let EXPIRESTIME = 1800 * 1000

const state = reactive({
  username: undefined,
  password: undefined
})

var encryptor = new JSEncrypt()  // 创建加密对象实例
var pubKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCRSIlpm5fnsYmub7cgDbj7HJ2CQy38T7uq+XXkGRztSe5d/d9DGGtHfBYuAeOUFTAvWdZ+bl78+94szbdFLHoKUF/LIdIjgr1o8b7Mq1L5AFgKehsCnuDvr6ymLy6HrCF5oDvVFNsFx6Qc44+NHlXVvLKJcVAwYvBfeeYqLRIREQIDAQAB'
encryptor.setPublicKey(pubKey)//设置公钥

const login = () => {
  try {
    request({
      url: '/apis/login/getlogin',
      method: 'POST',
      data: {
        username: state.username,
        password: encryptor.encrypt(state.password)
      }
    }).then(res => {
      message.info(res.msg)
      if (res.code === 0) {
        storage.set('token', res.content)
        storage.set('tokentime', new Date().getTime())
        router.push({ name: 'home' })
      }
    })
  } catch (res_1) {
    message.info("登录出错，请重试")
  }
}
const reset = () => {
  state.username = undefined
  state.password = undefined
}
onMounted(() => {
  let date = new Date().getTime();
  if (storage.get('token') && (date - storage.get('tokentime') <= EXPIRESTIME)) {
    // console.log('time', storage.get('tokentime'))
    router.push({ name: 'home' })
  } else {
    storage.remove('token');
    storage.remove('tokentime');
  }
})
</script>
