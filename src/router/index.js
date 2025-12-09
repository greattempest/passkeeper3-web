import { createMemoryHistory, createRouter } from 'vue-router'

import login from '@/components/LoginPage.vue'
import home from '@/components/HomePage.vue'
import storage from '@/router/storage'

const routes = [
  { path: '/', component: login },
  { path: '/login', name: 'login', component: login },
  { path: '/home', name: 'home', component: home },
]

const router = createRouter({
  history: createMemoryHistory(),
  routes,
})

// 设置登录过期时间（一天）
let EXPIRESTIME = 6000//86400000


// 校验登录
router.beforeEach(function (to, from, next) {
  if (to.meta.needLogin) {
    //页面是否登录，本地存储中是否有token(uid)数据，否：跳转登录页面
    let item = storage.get("token");
    console.log("item:", item);
    try {
      item = JSON.parse(item);
    } catch (error) {
      // eslint-disable-next-line no-self-assign
      item = item;
    }
    if (item) {
      let date = new Date().getTime();
      // 如果大于就是过期了，如果小于或等于就还没过期
      if (date - item.startTime > EXPIRESTIME) {
        storage.remove('token');
        next({
          name: "login"
        });
      } else {
        next();
      }
    } else {
      next({
        name: "login"
      });
    }
  } else {
    next();
  }
});

export default router