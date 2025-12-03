import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueJsx from '@vitejs/plugin-vue-jsx'

// https://vitejs.dev/config/
export default ({ mode }) => {
  //参数mode为开放模式或生产模式
  //console.log(mode);  // development or product
  const env = loadEnv(mode, process.cwd());   // 获取.env文件里定义的环境变量
  //console.log(env);   //变量在命令行里打印出来

  return defineConfig({
    plugins: [
      vue(),
      VueJsx(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      host: '0.0.0.0', // 这个用于启动
      port: '8091', // 指定启动端口
      open: true, //启动后是否自动打开浏览器
      proxy: {
        // 代理配置
        '/apis': {
          target: "http://127.0.0.1:8081",
          // target: env.VITE_BASE_API,
          changeOrigin: true,
          secure: false,
          ws: true,
          /*pathRewrite: {  // 重写域名
            '^/apis': '/'
          }*/
          rewrite: path => path.replace('/apis', '')
        },
      },
    }
  })
}