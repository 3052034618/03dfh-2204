export default defineAppConfig({
  pages: [
    'pages/layout/index',
    'pages/probe/index',
    'pages/handover/index',
    'pages/mine/index',
    'pages/layout-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E88E5',
    navigationBarTitleText: '冷链布控',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#1E88E5',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/layout/index',
        text: '布点'
      },
      {
        pagePath: 'pages/probe/index',
        text: '探头'
      },
      {
        pagePath: 'pages/handover/index',
        text: '交接'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
