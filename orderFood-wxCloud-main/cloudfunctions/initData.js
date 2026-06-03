const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    // 初始化分类
    const catRes = await db.collection('dishCategory').get()
    if (!catRes.data || catRes.data.length === 0) {
      const categories = [
        { name: '热菜', sort: 0 },
        { name: '凉菜', sort: 1 },
        { name: '饮料', sort: 2 }
      ]
      for (const c of categories) {
        await db.collection('dishCategory').add({ data: { ...c, createTime: new Date() } })
      }
    }

    // 初始化菜品
    const dishRes = await db.collection('dish').limit(1).get()
    if (!dishRes.data || dishRes.data.length === 0) {
      const cats = await db.collection('dishCategory').get()
      const list = cats.data || []
      const samples = [
        { name: '宫保鸡丁', price: 28, originalPrice: 30, description: '微辣', categoryName: '热菜' },
        { name: '鱼香肉丝', price: 26, originalPrice: 28, description: '微辣', categoryName: '热菜' },
        { name: '拍黄瓜', price: 12, originalPrice: 15, description: '清爽', categoryName: '凉菜' },
        { name: '冰红茶', price: 6, originalPrice: 8, description: '冰爽', categoryName: '饮料' }
      ]

      for (const d of samples) {
        const cat = list.find(x => x.name === d.categoryName)
        await db.collection('dish').add({
          data: {
            name: d.name,
            price: d.price,
            originalPrice: d.originalPrice,
            description: d.description,
            categoryId: cat ? cat._id : (list[0] && list[0]._id) || '',
            categoryName: d.categoryName,
            image: '',
            status: 1,
            sort: 0,
            createTime: new Date()
          }
        })
      }
    }

    return { success: true }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
