# 顶层设计

> 本文件记录初版点子与高层设计，聚焦"要达成的效果"和"设计思路"，不写具体实现。

## 一、产品目标
做一个极简的genui的typescript模块。内部使用eval函数来在页面运行时添加组件。使用container.outerHTML()来获取当前最新的容器状态。

要包含的api：

const genui=new GENUI(llm配置，例如apikey、端点url、模型名、思考强度）：实例化genui，配置llm 

genui.mount(组件ID或者组件对象本身) ：把genui容器绑定到某个组件下，这个组件会成为genui动态生成组件的容器

genui.unmount() : 取消绑定

genui.query(用户的原始字符串）：通过用户的原始自然语言，生成动态改变页面组件的代码，渲染到绑定的组件容器中。

内部方法：
genui.exportHTML()：导出当前容器的html，作用是告诉LLM，现在这容器的状态是什么样的，防止llm获取过时的容器组件定义。



