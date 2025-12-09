import './assets/main.css'
import router from './router'

import { createApp } from 'vue'
import App from './App.vue'
import Antd from 'ant-design-vue'
import axios from 'axios'
import VueAxios from 'vue-axios'
import storage from './router/storage.js';

//引入
import moment from 'moment';
//汉化，否则显示日期格式是国外的日期格式
moment.locale("zh-CN");

createApp(App)
  .use(router)
  .use(Antd)
  .use(VueAxios, axios)
  .use(storage)
  .mount('#app')
