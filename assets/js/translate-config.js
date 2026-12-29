translate.language.setUrlParamControl('lang'); //根据URL传参控制以何种语种显示
translate.selectLanguageTag.show = false //设置不显示语言选择的select下拉框
translate.service.use('client.edge'); //设置使用的翻译服务
translate.listener.start(); //监控页面动态渲染的文本进行自动翻译
translate.language.setLocal('chinese_simplified'); //设置本地语种为简体中文
translate.language.translateLanguagesRange = ['chinese_simplified']; //只翻译简体中文
translate.nomenclature.append('chinese_simplified', 'english', `
	小趴菜=Little Pacai
	小戴米铺=JimDay's Domains
	阿戴先生=Mr.Dai
	精选好域名，价格透明；=Premium domains, transparent pricing. 
	支持担保交易与快速过户=Support escrow transactions and fast transfers.
	请联系我：=Contact me: 
	全部=All
	高级搜索=Advanced 
	杂米=Mixed Domains
	含义:=Meaning: 
	注册商=Registrar
	到期时间=Expiry date
	状态=Current status
	价格:=Price: 
	阿里云=Aliyun
	腾讯云=Tencent Cloud
	我的其他米铺=Third-party Marketplaces
	爱名网=22.cn
	易名=ename
	精选=Featured
	特惠/折扣=Promotion / Discounts
	友情链接=Links
	排序方式=Sort by
	默认排序=Default
	价格 低→高=Price Low→High
	价格 高→低=Price High→Low
	域名长度 短→长=Length Short→Long
	域名长度 长→短=Length Long→Short
	到期时间 近→远=Expiry Near→Far
	到期时间 远→近=Expiry Far→Near
	可议价=Negotiable
	价格合适可售=Reasonable price, can be sold
	¥=CNY
	已售出=Sold
	切换语言=Language
	常见问题 (FAQ)=FAQ
	如何购买？=How to purchase?
	过户需要多久？=How long does transfer take?
	交易是否安全？=Is the transaction safe?
	看中哪个域名，直接发邮件到 iJimday@gmail.com，写明想买的域名，附上预算或出价即可。价格确认后，可选择站内 Push、转移码（Auth Code）或第三方平台担保交易。=Found a domain you like? Email iJimday@gmail.com with the domain name, plus your budget or offer. Once the price is confirmed, you can choose in-registrar push, a transfer code (Auth Code), or third-party escrow.
	过户快慢取决于方式：同一注册商的站内 Push 通常几分钟完成；用转移码转到其他注册商，一般需要 5-7 天，具体看对方注册商的处理速度。=Speed depends on the method: in-registrar push usually takes just a few minutes, while an Auth Code transfer to another registrar generally takes 5-7 days, depending on the receiving registrar.
	交易是安全的。建议优先使用第三方平台担保交易（如阿里云），资金先托管、过户完成后再放款，对买卖双方都有保障。支付支持支付宝、微信或平台指定的方式。=Yes. We recommend third-party escrow (e.g. Aliyun): funds are held until the transfer is complete, protecting both sides. We accept Alipay, WeChat Pay, or the platform's own payment method.
	阿戴主页=JimDay.cn
	趴菜米市=Pacai Domains Shop
	小趴菜米市=Little Pacai Domains Shop
	阿戴米市=JimDay's Domains Shop
	米铺=Domains
`); //自定义翻译术语
translate.ignore.text.push('中文'); //翻译时忽略指定的文字不翻译
translate.ignore.text.push('English'); //翻译时忽略指定的文字不翻译
