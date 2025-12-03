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
import { reactive } from 'vue'
import { message } from 'ant-design-vue'
import request from '@/utils/request'
import router from '@/router/index.js'
import JSEncrypt from 'jsencrypt'


const state = reactive({
  username: undefined,
  password: undefined
})

var encryptor = new JSEncrypt()  // 创建加密对象实例
//之前生成的公钥，复制的时候要小心不要有空格(此处把密钥省略了，自己写的时候可把自己生成的公钥粘到对应位置)
var pubKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCRSIlpm5fnsYmub7cgDbj7HJ2CQy38T7uq+XXkGRztSe5d/d9DGGtHfBYuAeOUFTAvWdZ+bl78+94szbdFLHoKUF/LIdIjgr1o8b7Mq1L5AFgKehsCnuDvr6ymLy6HrCF5oDvVFNsFx6Qc44+NHlXVvLKJcVAwYvBfeeYqLRIREQIDAQAB'
encryptor.setPublicKey(pubKey)//设置公钥
//var rsaPassWord = encryptor.encrypt('要加密的内容')  // 对内容进行加密

const login = () => {
  // message.info(state.username);
  return request({
    url: '/apis/login/getlogin',
    method: 'POST',
    data: {
      username: state.username,
      password: encryptor.encrypt(state.password)
    }
  }).then(function (response) {
    message.info(response.msg)
    router.push({ name: 'home' })
  }).catch(function (response) {
    //message.info("哈")
  })
}
const reset = () => {
  state.username = undefined
  state.password = undefined
}
</script>
