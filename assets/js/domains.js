// 在售域名数据
const domainData = [
	{id:1,domain:'pacai.cn',link:'https://am.22.cn/Domain/buy_pacai.cn.html',tags:[{text:'5字母',class:'tag-cn'},{text:'农业类',class:'tag-wang'},{text:'游戏类',class:'tag-wang'}],price:'10499',priceValue:10499,note:'霸彩、小拔菜。适合农业、游戏领域。简洁有力，易于记忆传播。',registrar:'爱名网',length:5,suffix:'cn',expiry:'2026-10-30',badge:{text:'可议价',class:'badge badge-featured'}},
	{id:2,domain:'cxay.com',link:'https://auction.ename.com/domain/buynow/cxay.com',tags:[{text:'4字母',class:'tag-com'},{text:'奥运相关',class:'tag-wang'}],price:'199999',priceValue:199999,note:'唱响奥运,畅想奥运,诚信奥运,长信安逸,茶香暗夜,诚信安阳,北京诚信安逸,北京诚信奥友,上海慈翔安也,北京诚讯奥英,磁县安业,朝鲜爱乐,茶香暗涌',registrar:'易名',length:4,suffix:'com',expiry:'2027-09-19',badge:{text:'精选',class:'badge badge-featured'}},
	{id:3,domain:'912210.com',link:'https://am.22.cn/ykj/chujia_31510805.html',tags:[{text:'6数字',class:'tag-com'},{text:'ABCCB',class:'tag-wang'}],price:'3149',priceValue:3149,note:'纯数字、经典数字、ABCCB',registrar:'爱名网',length:6,suffix:'com',expiry:'2026-11-21',badge:{text:'特惠',class:'badge badge-discount'}},
	{id:4,domain:'iLuo.cc',link:'https://auction.ename.com/domain/buynow/iLuo.cc',tags:[{text:'4字母',class:'tag-cc'},{text:'品牌域名',class:'tag-wang'}],price:'8889',priceValue:8889,note:'"进化派爱罗"，退化派爱罗。siu~~',registrar:'易名',length:4,suffix:'cc',expiry:'2026-08-19',badge:{text:'特惠',class:'badge badge-discount'}},
	{id:5,domain:'bmap.cc',link:'https://auction.ename.com/domain/buynow/bmap.cc',tags:[{text:'4字母',class:'tag-cc'},{text:'地图类',class:'tag-wang'}],price:'2222',priceValue:2222,note:'B地图，BM地图',registrar:'易名',length:4,suffix:'cc',expiry:'2027-02-05',badge:null},
	{id:6,domain:'akvis.cn',link:'https://auction.ename.com/domain/buynow/akvis.cn',tags:[{text:'5字母',class:'tag-cn'},{text:'终端域名',class:'tag-wang'}],price:'9999',priceValue:9999,note:'【终端：akvis 滤镜/图像处理】【官网：akvis.com】【有意者请带价咨询】',registrar:'易名',length:5,suffix:'cn',expiry:'2026-11-04',badge:{text:'精选',class:'badge badge-featured'}},
	{id:7,domain:'vsii.cn',link:'https://am.22.cn/ykj/chujia_31461445.html',tags:[{text:'4字母',class:'tag-cn'},{text:'创意域名',class:'tag-wang'}],price:'5133',priceValue:5133,note:'"自己会意"',registrar:'爱名网',length:4,suffix:'cn',expiry:'2026-09-09',badge:null},
	{id:8,domain:'weyou.xin',link:'https://mi.aliyun.com/domain-detail?domain=weyou.xin',tags:[{text:'5字母',class:'tag-xin'},{text:'通信类',class:'tag-wang'}],price:'114999',priceValue:114999,note:'【微有信】我们你们通信，唯有心',registrar:'阿里云',length:5,suffix:'xin',expiry:'2026-11-11',badge:{text:'精选',class:'badge badge-featured'}},
	{id:9,domain:'C0M.xin',link:'https://mi.aliyun.com/domain-detail?domain=c0m.xin',tags:[{text:'3字符',class:'tag-xin'},{text:'企业域名',class:'tag-wang'}],price:'7666',priceValue:7666,note:'【com】 【企业】',registrar:'阿里云',length:3,suffix:'xin',expiry:'2027-05-12',badge:{text:'精选',class:'badge badge-featured'}},
	{id:10,domain:'wabuff.com',link:'https://mi.aliyun.com/domain-detail?domain=wabuff.com',tags:[{text:'6字母',class:'tag-com'},{text:'游戏类',class:'tag-wang'}],price:'2683',priceValue:2683,note:'【瓦不服】【哇buff】【挖BUFF】【挖八福】【我BUFF】',registrar:'阿里云',length:6,suffix:'com',expiry:'2027-01-07',badge:null},
	{id:11,domain:'nianfei.vip',link:'https://mi.aliyun.com/domain-detail?domain=nianfei.vip',tags:[{text:'6字母',class:'tag-vip'},{text:'会员类',class:'tag-wang'}],price:'766',priceValue:766,note:'【超级会员的价钱】【开通年费会员】【年费会员】',registrar:'阿里云',length:6,suffix:'vip',expiry:'2027-05-18',badge:null},
	{id:12,domain:'weitong.xin',link:'https://mi.aliyun.com/domain-detail?domain=weitong.xin',tags:[{text:'7字母',class:'tag-xin'},{text:'通信类',class:'tag-wang'}],price:'1022',priceValue:1022,note:'【微通信】',registrar:'阿里云',length:7,suffix:'xin',expiry:'2026-11-11',badge:{text:'折扣',class:'badge badge-discount'}},
	{id:13,domain:'90807.net',link:'https://mi.aliyun.com/domain-detail?domain=90807.net',tags:[{text:'5数字',class:'tag-net'},{text:'ABCBD',class:'tag-wang'}],price:'1725',priceValue:1725,note:'【经典ABCBD】',registrar:'阿里云',length:5,suffix:'net',expiry:'2026-10-19',badge:{text:'特惠',class:'badge badge-discount'}},
	{id:14,domain:'iLeng.cn',link:'https://auction.ename.com/domain/buynow/iLeng.cn',tags:[{text:'5字母',class:'tag-cn'},{text:'创意域名',class:'tag-wang'}],price:'666',priceValue:666,note:'冷，cool',registrar:'易名',length:5,suffix:'cn',expiry:'2027-01-27',badge:null}
];

// 已售出域名数据
const soldDomains = [
	{id: 101, domain: '7-zip.cn', suffix: 'cn'},
	{id: 102, domain: 'wacn.net', suffix: 'net'},
	{id: 103, domain: 'oo55.cn', suffix: 'cn', showOnPC: true},
	{id: 104, domain: 'hao090.com', suffix: 'com', showOnPC: true},
	{id: 105, domain: 'shturl.c', suffix: 'net', showOnPC: true},
	{id: 106, domain: 'gurls.cn', suffix: 'cn', showOnPC: true},
	{id: 107, domain: '2kepu.cn', suffix: 'cn', showOnPC: true},
	{id: 108, domain: '99up.net', suffix: 'net', showOnPC: true},
	{id: 109, domain: '52wa.cn', suffix: 'cn', showOnPC: true},
	{id: 110, domain: '08go.cn', suffix: 'cn', showOnPC: true}
];

