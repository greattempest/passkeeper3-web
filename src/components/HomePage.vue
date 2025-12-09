<template>
  <div class="container" style="width:90vw;">
    <div style="text-align:left">
      <a-button style="height:50px;width:150px;text-align: left;" class="button" @click="logOut()">
        登出
      </a-button>
    </div>
    <div style="margin-bottom: 16px;text-align:right">
      <a-button type="primary" :loading="loading" @click="addItem()">
        新增
      </a-button>
    </div>
    <div style="margin-bottom: 16px;text-align:right">
      <div>
        <a-input-search v-model:value="searchText" placeholder="请输入商户名称或卡号/帐号" style="width: 300px" enter-button
          @search="refresh()" />
      </div>
      <a-table ref="table" :data-source="dataSource" :key="tableKey" :loading="loading" :columns="columns"
        style="width: 100% " :pagination="pagination" :row-key="record => record.id" :rowClassName="rowClassName">
        <template v-slot:action>
        </template>
      </a-table>
    </div>
  </div>
  <a-modal v-model:open="detailModel" width="70%" :title="modalTitle" :confirm-loading="confirmLoading" @ok="handleOk">
    <template #footer>

    </template>
    <div>
      <a-row>
        <a-col :span="8">
          类型
        </a-col>
        <a-col :span="16">
          <a-select name="status" id="status" v-model:value="item.objecttype" style="width:200px">
            <a-select-option value="web">网站</a-select-option>
            <a-select-option value="mail">邮箱</a-select-option>
            <a-select-option value="card">银行卡/会员卡</a-select-option>
            <a-select-option value="file">文档</a-select-option>
          </a-select>
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          <span style="color: red;">*</span>商户名称：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.businame" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          <span style="color: red;">*</span>用户名/卡号：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.objid" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          <span style="color: red;">*</span>密码：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="decodedpass" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          查询密码：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="decodedqpass" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          手机：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.phone" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          邮箱：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.email" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          提示问题：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.tipquestion" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          提示问题答案：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.tipanswer" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          手机：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.phone" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          网站地址：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.weburl" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          额度：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.limit" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          备注：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="item.remark" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="8">
          <span style="color: red;">*</span>密钥：
        </a-col>
        <a-col :span="16">
          <a-input v-model:value="userKey" />
          <a-button v-if="!isEdit" @click="decode(item.id)">解密</a-button>
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="24" style="text-align: right;">
          <a-button v-if="isEdit" @click="save()" :loading="confirmLoading">保存</a-button>
          &nbsp;
          <a-button key="submit" type="primary" :loading="loading" @click="handleOk">关闭</a-button>
        </a-col>
      </a-row>
    </div>
  </a-modal>
</template>

<script lang="jsx">
import { message } from 'ant-design-vue'
import request from '@/utils/request'
import { h, ref } from "vue";
import moment from "moment";
import storage from '@/router/storage'

const loading = false;
const tableKey = '';
const isEdit = ref(false);
const isNew = ref(false);
const detailModel = ref(false);
const confirmLoading = ref(false);
const modalTitle = ref('详情')
const item = ref();
const decodedpass = ref();
const decodedqpass = ref();
const userKey = ref();

const dataSource = ref([]);
const searchText = ref('');

const pagination = ref({
  pageSizeOptions: ['10', '20', '50', '100'],
  showSizeChanger: true, // 显示选择框 总条数大于50默认为true
  // 当前页
  current: 1,
  // 每页数
  pageSize: 10,
  // 总条数
  total: 10,
  showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 条`,
  onShowSizeChange: (current, size) => { pagination.value.pageSize = size; current = 1; },
  onChange: (page) => { pagination.value.current = page; }
});

const columns = [
  {
    title: '类型',
    dataIndex: 'objecttype',
    key: 'objecttype',
    width: 100,
  },
  {
    title: '商家名称',
    dataIndex: 'businame',
    key: 'businame',
    width: 300,
  },
  {
    title: '卡号/帐号',
    dataIndex: 'objid',
    key: 'objid',
    width: 300,
  },
  {
    title: '新增时间',
    dataIndex: 'addtime',
    customRender: ({ text, record, index }) => {
      return text ? moment(text).format('YYYY-MM-DD') : ''
    }
  },
  {
    title: '操作',
    key: 'action',
    width: 250,
    // slots: { customRender: 'action' },
    customRender: ({ text, record, index }) => {
      // console.log(text, record, index)
      // return record.tgender === 0 ? '男' : '女'
      // return <span><a @click=detail( 'record.id' )>详情</a></span >;
      return h('div', [h('button', { onClick: () => detail(record, false), class: 'button-52' }, "详情")
        , ' ', h("button", { onClick: () => detail(record, true), class: "button-53" }, "修改")
        , ' ', h("button", { onClick: () => del(record.id), class: "button-54" }, "删除")]);
    },
  }
];

const detail = (record, edit) => {
  isNew.value = false;

  if (edit === true) {
    isEdit.value = true;
    modalTitle.value = '修改';
  } else {
    isEdit.value = false;
    modalTitle.value = '详情';
  }
  item.value = record;
  decodedpass.value = undefined;
  decodedqpass.value = undefined;
  userKey.value = undefined;
  detailModel.value = true;
}
const addItem = () => {
  isEdit.value = true;
  isNew.value = true;
  modalTitle.value = '新增';

  item.value = {};
  decodedpass.value = undefined;
  decodedqpass.value = undefined;
  userKey.value = undefined;
  detailModel.value = true;
}
const del = (id) => {
  if (confirm('确定删除吗')) {
    try {
      request({
        url: '/apis/subject/del',
        method: 'POST',
        data: { "id": id }
      }).then(res => {
        console.log("res", res)
        if (res.code === 0) {
          refresh();
          message.info('删除成功')
        }
      });
    } catch (res_1) { message.info(res_1) }
  }
}

const save = () => {
  if (item.value.businame === undefined || item.value.businame === '') {
    message.warning('商户名称不能为空');
    return null;
  }
  if (item.value.objid === undefined || item.value.objid === '') {
    message.warning('用户名不能为空');
    return null;
  }
  if (isNew.value === true && (decodedpass.value === undefined || decodedpass.value === '')) {
    message.warning('密码不能为空');
    return null;
  }
  if (isNew.value === true && (userKey.value === undefined || userKey.value === '')) {
    message.warning('密钥不能为空');
    return null;
  } else if ((decodedpass.value !== undefined && decodedpass.value !== '') && (userKey.value === undefined || userKey.value === '')) {
    message.warning('密钥不能为空2');
    return null;
  }
  if (confirm('确定保存吗？')) {
    let data = {
      "item": JSON.stringify(item.value),
      "decodedpass": decodedpass.value,
      "decodedqpass": decodedqpass.value,
      "userkey": userKey.value
    }
    try {
      request({
        url: '/apis/subject/save',
        method: 'POST',
        data
      }).then(res => {
        console.log("saveres", res)
        if (res.code === 0) {
          //this.dataSource = res.content.list;
          message.info('保存成功')
          refresh();
          setTimeout(() => {
            detailModel.value = false;
            confirmLoading.value = false;
          }, 1000);
        }
      });
    } catch (res_1) { message.info(res_1) }
  }
}

const decode = (id) => {
  try {
    request({
      url: '/apis/subject/decode',
      method: 'POST',
      data: {
        "id": id,
        "userkey": userKey.value
      }
    }).then(res => {
      console.log(res)
      if (res.code === 0) {
        decodedpass.value = res.content.pass;
        decodedqpass.value = res.content.qpass;
      }
    });
  } catch (res_1) { message.info(res_1) }

}

const handleOk = () => {
  confirmLoading.value = true;
  if (isEdit.value === false) {
    detailModel.value = false;
    confirmLoading.value = false;
  }
  else {

    detailModel.value = false;
    confirmLoading.value = false;

  }
}
const refresh = () => {
  // message.info(state.username);
  try {
    request({
      url: '/apis/subject/home',
      method: 'POST',
      data: {
        "user": 0,
        "name": searchText.value
      }
    }).then(res => {
      console.log("refreshres", res)
      if (res.code === 0) {
        dataSource.value = res.content.list;
        pagination.value.total = res.content.param.count;
      }
    });
  } catch (res_1) { message.info(res_1) }
}

const logOut = () => {
  if (confirm('确定退出登录吗？')) {
    try {
      request({
        url: '/apis/login/logout',
        method: 'POST',
        data: {}
      }).then(res => {
        console.log("logoutres", res)
        if (res.code === 0) {
          storage.remove('token');
          message.info('退出成功')
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      });
    } catch (res_1) { message.info(res_1) }
  }
};
//query()

const rowClassName = (record, index) => {
  if (index % 2 === 1) {
    return "default-row double-row";
  }
  return "default-row";
}


export default {
  data() {
    return {
      dataSource,
      columns,
      pagination,
      tableKey,
      loading,
      isEdit,
      isNew,
      detailModel,
      confirmLoading,
      modalTitle,
      item,
      decodedpass,
      decodedqpass,
      userKey,
      handleOk,
      del,
      decode,
      save,
      addItem,
      refresh,
      logOut,
      rowClassName,
      searchText,
    };
  },
  mounted() {
    this.refresh();
  },
  methods: {
    async query() {
      // message.info(state.username);
      try {
        const res = await request({
          url: '/apis/subject/home',
          method: 'POST',
          data: {
            "user": 0
          }
        });
        console.log("homeres", res)
        if (res.code === 0) {
          this.dataSource = res.content.list;
        }
      } catch (res_1) { message.info(res_1) }
    },


  }
};
</script>
<style>
.ant-table-body {
  overflow: auto !important;

  th,
  tr,
  td {
    white-space: nowrap;
    text-overflow: ellipsis;
    word-break: break-word;
    overflow: hidden;
  }


}


HTML CSS Result Skip Results Iframe EDIT ON #circle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
}

.btn-container {
  position: relative;
}

.button {
  border: 0;
  border-radius: 50px;
  color: white;
  background: #5f55af;
  padding: 15px 20px 16px 60px;
  text-transform: uppercase;
  background: linear-gradient(to right, #f72585 50%, #5f55af 50%);
  background-size: 200% 100%;
  background-position: right bottom;
  transition: all 300ms ease;
}



button:hover {
  background-position: left bottom;
}

.button-52 {
  font-family: "Open Sans", sans-serif;
  font-size: 16px;
  letter-spacing: 2px;
  text-decoration: none;
  text-transform: uppercase;
  color: #000;
  cursor: pointer;
  border: 3px solid;
  padding: 0.25em 0.5em;
  box-shadow: 1px 1px 0px 0px, 2px 2px 0px 0px, 3px 3px 0px 0px, 4px 4px 0px 0px, 5px 5px 0px 0px;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.button-52:active {
  box-shadow: 0px 0px 0px 0px;
  top: 5px;
  left: 5px;
}

.button-53 {
  font-family: "Open Sans", sans-serif;
  font-size: 16px;
  letter-spacing: 2px;
  text-decoration: none;
  text-transform: uppercase;
  color: #2d34ff;
  cursor: pointer;
  border: 3px solid;
  padding: 0.25em 0.5em;
  box-shadow: 1px 1px 0px 0px, 2px 2px 0px 0px, 3px 3px 0px 0px, 4px 4px 0px 0px, 5px 5px 0px 0px;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.button-53:active {
  box-shadow: 0px 0px 0px 0px;
  top: 5px;
  left: 5px;
}

.button-54 {
  font-family: "Open Sans", sans-serif;
  font-size: 16px;
  letter-spacing: 2px;
  text-decoration: none;
  text-transform: uppercase;
  color: #ffabab;
  cursor: pointer;
  border: 3px solid;
  padding: 0.25em 0.5em;
  box-shadow: 1px 1px 0px 0px, 2px 2px 0px 0px, 3px 3px 0px 0px, 4px 4px 0px 0px, 5px 5px 0px 0px;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.button-54:active {
  box-shadow: 0px 0px 0px 0px;
  top: 5px;
  left: 5px;
}


.container {
  .double-row>td {
    background-color: rgb(0, 0, 0, 0.25);

  }

  .default-row>td.ant-table-cell-row-hover {
    background-color: rgb(32, 33, 35);

  }

  .ant-table-thead>tr>th {
    color: rgb(0, 0, 0);
    background-color: #4dd594;
    text-align: center;
  }


}

content {
  flex: 1;
  /* 自动填充剩余空间 */
  min-width: 300px;
  /* 最小宽度限制 */
  max-width: 1200px;
  /* 最大宽度限制 */
}
</style>