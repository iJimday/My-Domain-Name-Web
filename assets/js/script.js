// 分页相关变量
const pageSize = 12;
let currentPage = 1;
let currentFilter = 'all';
let currentSort = 'default';
let currentSearch = '';
let currentMinPrice = '';
let currentMaxPrice = '';
let currentMinLength = '';
let currentMaxLength = '';
let currentRegistrar = '';
let currentDomainType = '';
let currentDomainStatus = '';
let currentExpiryRange = '';
let allCards = [];
let originalOrder = [];
let sortedOrder = []; // 当前排序后的全部卡片顺序（供分页使用）
let domainIndex = {}; // 域名搜索索引

// 本地缓存相关
const CACHE_KEY = 'domainDataCache';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24小时

// 获取URL参数函数
function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

// 初始化域名数据缓存和索引
function initDomainCacheAndIndex() {
	// 检查本地缓存
	const cachedData = localStorage.getItem(CACHE_KEY);
	if (cachedData) {
		try {
			const parsed = JSON.parse(cachedData);
			if (parsed.timestamp && (Date.now() - parsed.timestamp) < CACHE_EXPIRY) {
				// 使用缓存数据
				domainIndex = parsed.index;
				return;
			}
		} catch (e) {
			console.error('解析缓存数据失败:', e);
		}
	}
	
	// 构建搜索索引
	buildDomainIndex();
	
	// 保存到本地缓存
	localStorage.setItem(CACHE_KEY, JSON.stringify({
		timestamp: Date.now(),
		index: domainIndex
	}));
}

// 构建域名搜索索引
function buildDomainIndex() {
	domainIndex = {
		domains: {},
		tags: {},
		registrars: {},
		prices: {},
		lengths: {},
		types: {},
		statuses: {}
	};
	
	domainData.forEach(domain => {
		// 域名索引
		const domainKey = domain.domain.toLowerCase();
		domainIndex.domains[domainKey] = domain.id;
		
		// 标签索引
		domain.tags.forEach(tag => {
			const tagKey = tag.text.toLowerCase();
			if (!domainIndex.tags[tagKey]) {
				domainIndex.tags[tagKey] = [];
			}
			domainIndex.tags[tagKey].push(domain.id);
		});
		
		// 注册商索引
		const registrarKey = domain.registrar.toLowerCase();
		if (!domainIndex.registrars[registrarKey]) {
			domainIndex.registrars[registrarKey] = [];
		}
		domainIndex.registrars[registrarKey].push(domain.id);
		
		// 价格索引
		if (!domainIndex.prices[domain.priceValue]) {
			domainIndex.prices[domain.priceValue] = [];
		}
		domainIndex.prices[domain.priceValue].push(domain.id);
		
		// 长度索引
		if (!domainIndex.lengths[domain.length]) {
			domainIndex.lengths[domain.length] = [];
		}
		domainIndex.lengths[domain.length].push(domain.id);
		
		// 域名类型索引
		if (domain.type) {
			if (!domainIndex.types[domain.type]) {
				domainIndex.types[domain.type] = [];
			}
			domainIndex.types[domain.type].push(domain.id);
		}
		
		// 域名状态索引
		if (domain.status) {
			if (!domainIndex.statuses[domain.status]) {
				domainIndex.statuses[domain.status] = [];
			}
			domainIndex.statuses[domain.status].push(domain.id);
		}
	});
}

// 域名复制功能 - 现在只处理复制，不处理跳转
function copyDomain(domain, iconElement) {
	// 优先使用Clipboard API，降级处理
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(domain).then(() => {
			// 显示Toast提示
			const toast = document.getElementById('toast');
			toast.textContent = '域名已复制到剪贴板';
			toast.classList.add('show');
			setTimeout(() => toast.classList.remove('show'), 2000);
			
			// 添加复制动画
			iconElement.classList.add('copied');
			setTimeout(() => {
				iconElement.classList.remove('copied');
			}, 600);
		}).catch(() => {
			copyViaExecCommand(domain, iconElement);
		});
	} else {
		copyViaExecCommand(domain, iconElement);
	}
}

function copyViaExecCommand(text, iconElement) {
	const textarea = document.createElement('textarea');
	textarea.value = text;
	textarea.style.position = 'fixed';
	textarea.style.top = '-9999px';
	textarea.style.opacity = '0';
	document.body.appendChild(textarea);

	try {
		textarea.focus();
		textarea.select();
		const success = document.execCommand('copy');
		if (success) {
			const toast = document.getElementById('toast');
			toast.textContent = '域名已复制到剪贴板';
			toast.classList.add('show');
			setTimeout(() => toast.classList.remove('show'), 2000);
			
			// 添加复制动画
			if (iconElement) {
				iconElement.classList.add('copied');
				setTimeout(() => {
					iconElement.classList.remove('copied');
				}, 600);
			}
		} else {
			alert('复制失败，域名为: ' + text);
		}
	} catch (err) {
		alert('复制失败，域名为: ' + text);
	} finally {
		document.body.removeChild(textarea);
	}
}

// 核心渲染脚本
document.addEventListener('DOMContentLoaded', function() {
	// 初始化域名缓存和索引
	initDomainCacheAndIndex();
	
	// 动态生成筛选按钮
	initFilterButtons();
	// 渲染在售域名
	renderDomainCards();
	// 渲染已售出域名
	renderSoldDomains();
	// 初始化原有功能
	initOriginalFunctions();
	// 初始化筛选排序等功能
	initFilterSortFunctions();
	// 初始化语言切换按钮
	initLanguageSwitcher();
	// 初始化收藏功能
	initFavoriteFunction();
	// 初始化复制图标点击事件
	initCopyIcons();
});

// 初始化复制图标点击事件
function initCopyIcons() {
	document.addEventListener('click', function(e) {
		if (e.target.closest('.copy-icon')) {
			e.preventDefault();
			e.stopPropagation();
			
			const icon = e.target.closest('.copy-icon');
			const card = icon.closest('.card');
			const domainId = parseInt(card.getAttribute('data-id'));
			const domain = domainData.find(d => d.id === domainId);
			
			if (domain) {
				copyDomain(domain.domain, icon);
			}
		}
	});
}

// 动态生成筛选按钮
function initFilterButtons() {
	const filterBar = document.getElementById('filterBar');
	// 先添加全部按钮
	const allBtn = document.createElement('button');
	allBtn.className = 'filter-btn active';
	allBtn.setAttribute('data-filter', 'all');
	allBtn.textContent = '全部';
	filterBar.appendChild(allBtn);

	// 统计每个后缀的域名数量
	const suffixCount = {};
	domainData.forEach(d => {
		suffixCount[d.suffix] = (suffixCount[d.suffix] || 0) + 1;
	});

	// 先添加.com和.cn .net，固定位置
	const fixedSuffixes = ['com', 'cn', 'net'];
	fixedSuffixes.forEach(suffix => {
		if (suffixCount[suffix]) {
			const btn = document.createElement('button');
			btn.className = 'filter-btn';
			btn.setAttribute('data-filter', suffix);
			btn.textContent = '.' + suffix;
			filterBar.appendChild(btn);
			// 从count中删除，避免重复
			delete suffixCount[suffix];
		}
	});

	// 剩下的后缀，按照数量排序，数量多的在前
	const remainingSuffixes = Object.keys(suffixCount).sort((a, b) => {
		return suffixCount[b] - suffixCount[a];
	});

	// 生成剩下的按钮
	remainingSuffixes.forEach(suffix => {
		const btn = document.createElement('button');
		btn.className = 'filter-btn';
		btn.setAttribute('data-filter', suffix);
		btn.textContent = '.' + suffix;
		filterBar.appendChild(btn);
	});
}

// translate.js 按需加载：中文用户不再下载 153KB 翻译脚本，切换到英文时才注入
let translateLoading = null;

function loadTranslate() {
	if (translateLoading) return translateLoading;

	translateLoading = new Promise((resolve, reject) => {
		const core = document.createElement('script');
		core.src = 'assets/js/translate.min.js';
		core.onload = () => {
			const conf = document.createElement('script');
			conf.src = 'assets/js/translate-config.js';
			conf.onload = () => {
				try {
					translate.execute(); //配置就绪后再触发翻译执行
					resolve();
				} catch (e) {
					reject(e);
				}
			};
			conf.onerror = () => reject(new Error('translate-config.js 加载失败'));
			document.body.appendChild(conf);
		};
		core.onerror = () => reject(new Error('translate.min.js 加载失败'));
		document.body.appendChild(core);
	}).catch(err => {
		translateLoading = null; // 失败后允许重试
		throw err;
	});

	return translateLoading;
}

// 语言切换函数
function changeLanguage(lang) {
	const applyLanguage = function() {
		// 添加过渡动画
		document.body.classList.add('lang-transition');
		setTimeout(() => {
			try {
				translate.changeLanguage(lang);
			} catch (e) {
				console.warn('翻译执行失败:', e);
			}
			// 更新按钮状态
			updateLanguageButtons(lang);
			// 更新html的lang属性
			document.documentElement.lang = lang === 'english' ? 'en' : 'zh-CN';
			// 保存语言状态到localStorage
			localStorage.setItem('preferredLanguage', lang);
			setTimeout(() => {
				document.body.classList.remove('lang-transition');
			}, 300);
		}, 150);
	};

	// 英文需要翻译引擎，首次切换时按需加载
	if (lang === 'english' && !window.translate) {
		loadTranslate().then(applyLanguage).catch(err => {
			console.warn('翻译脚本加载失败:', err);
			showToast('翻译服务加载失败，请稍后重试');
			updateLanguageButtons('chinese_simplified');
			document.documentElement.lang = 'zh-CN';
		});
		return;
	}

	if (window.translate) {
		// 翻译已加载（例如从英文切回中文）
		applyLanguage();
	} else {
		// 中文且未加载翻译：只更新状态，无需下载脚本
		updateLanguageButtons(lang);
		document.documentElement.lang = lang === 'english' ? 'en' : 'zh-CN';
		localStorage.setItem('preferredLanguage', lang);
	}
}

// 更新语言按钮状态
function updateLanguageButtons(lang) {
	document.querySelectorAll('.lang-btn').forEach(btn => {
		btn.classList.remove('active');
		if ((lang === 'english' && btn.textContent.trim() === 'English') || 
			(lang === 'chinese_simplified' && btn.textContent.trim() === '中文')) {
			btn.classList.add('active');
		}
	});
}

// 初始化语言切换按钮
function initLanguageSwitcher() {
	// 依次判定：URL参数 ?lang= > localStorage > <html lang>
	let currentLang = null;

	// URL参数优先级最高（与 translate.language.setUrlParamControl('lang') 保持一致，分享链接才能生效）
	const urlLang = getUrlParameter('lang');
	if (urlLang === 'english' || urlLang === 'en') {
		currentLang = 'english';
	} else if (urlLang === 'chinese_simplified' || urlLang === 'zh' || urlLang === 'zh-CN') {
		currentLang = 'chinese_simplified';
	}

	// 其次从localStorage获取
	if (!currentLang) {
		currentLang = localStorage.getItem('preferredLanguage');
	}

	// 最后检查html的lang属性
	if (!currentLang) {
		const htmlLang = document.documentElement.lang;
		const isEnglish = htmlLang === 'en' || htmlLang === 'en-US';
		currentLang = isEnglish ? 'english' : 'chinese_simplified';
	}
	
	updateLanguageButtons(currentLang);
	// 记录当前生效语种，保证下次不带参数访问时与本次一致
	localStorage.setItem('preferredLanguage', currentLang);

	// 英文：按需加载翻译脚本并应用；中文：默认就是中文，不加载
	if (currentLang === 'english') {
		changeLanguage('english');
	}
}

// 渲染在售域名卡片
function renderDomainCards() {
	const container = document.getElementById('domainContainer');
	container.innerHTML = '';

	domainData.forEach(domain => {
		// 使用article标签替代div，语义化优化SEO
		const card = document.createElement('article');
		card.className = 'card';
		card.setAttribute('data-id', domain.id);
		card.setAttribute('data-price', domain.priceValue);
		card.setAttribute('data-expiry', domain.expiry);
		card.setAttribute('data-suffix', domain.suffix);
		card.setAttribute('data-length', domain.length);
		card.setAttribute('data-registrar', domain.registrar);
		card.setAttribute('data-type', domain.type || '');
		// 状态支持单值或数组（如 ['featured','negotiable']），统一存成空格分隔的字符串
		const statusList = Array.isArray(domain.status) ? domain.status : (domain.status ? [domain.status] : []);
		card.setAttribute('data-status', statusList.join(' '));
		// 存储域名和标签文本，用于搜索
		card.setAttribute('data-domain', domain.domain);
		// 生成标签文本字符串，用于搜索
		const tagsText = domain.tags.map(tag => tag.text).join(' ');
		card.setAttribute('data-tags', tagsText);

		// 生成标签HTML
		let tagsHtml = '';
		if (domain.tags && domain.tags.length > 0) {
			tagsHtml = '<div class="domain-tags">';
			domain.tags.forEach(tag => {
				tagsHtml += `<span class="domain-tag ${tag.class}">${tag.text}</span>`;
			});
			tagsHtml += '</div>';
		}

		// 生成徽章HTML
		let badgeHtml = '';
		if (domain.badge) {
			badgeHtml = `<span class="${domain.badge.class}">${domain.badge.text}</span>`;
		}

		// 收藏按钮HTML
		const isFavorite = isDomainFavorite(domain.id);
		const favoriteClass = isFavorite ? 'active' : '';

		card.innerHTML = `
				<div class="favorite-btn ${favoriteClass}" data-id="${domain.id}">
					<i class="fa${isFavorite ? 's' : 'r'} fa-heart"></i>
				</div>
				<div class="card-content">
					<h3><a href="${domain.link}" target="_blank" rel="noopener noreferrer">${domain.domain}</a><i class="fa-regular fa-copy copy-icon" title="点击复制域名"></i>${badgeHtml}</h3>
					${tagsHtml}
					<p class="meaning"><strong>含义: </strong>${domain.note}</p>
					<p><strong>注册商: </strong>${domain.registrar}</p>
					<p><strong>到期时间: </strong><span class="expiry-text">${domain.expiry}</span></p>
					<p><strong>状态: </strong>售卖中</p>
					<p class="price">价格: <span class="price-text">${domain.price}</span></p>
					<a href="${domain.link}" target="_blank" rel="noopener noreferrer" class="buy-btn">查看购买</a>
				</div>
			`;

		container.appendChild(card);
	});

	// 初始化卡片数据
	allCards = Array.from(document.querySelectorAll('.card:not(.sold)'));
	originalOrder = allCards.map(card => card);
	
	// 初始化含义的title属性，只有超过三行时才添加
	initMeaningTooltips();
}

// 初始化含义的title属性
function initMeaningTooltips() {
	document.querySelectorAll('.meaning').forEach(el => {
		// 检查内容是否超过三行
		const lineHeight = parseInt(window.getComputedStyle(el).lineHeight, 10) || 24; // line-height:normal 时 parseInt 为 NaN
		const maxHeight = lineHeight * 3;
		
		if (el.scrollHeight > maxHeight) {
			// 超过三行，添加title属性
			el.setAttribute('title', el.textContent.replace('含义: ', ''));
		} else {
			// 没有超过，移除title属性
			el.removeAttribute('title');
		}
	});
}

// 渲染已售出域名
function renderSoldDomains() {
	const container = document.getElementById('soldContainer');
	container.innerHTML = '';

	soldDomains.forEach(domain => {
		const card = document.createElement('div');
		card.className = 'card sold';
		card.setAttribute('data-id', domain.id);
		card.setAttribute('data-suffix', domain.suffix);

		// 仅PC端显示的域名
		if (domain.showOnPC) {
			card.classList.add('pc-content');
		}

		card.innerHTML = `
				<div class="card-content">
					<h3>${domain.domain}</h3>
				</div>
			`;

		container.appendChild(card);
	});
}

// 初始化原有功能
function initOriginalFunctions() {
	// 价格格式化：千分位
	document.querySelectorAll('.price-text').forEach(el => {
		const price = parseInt(el.textContent, 10);
		// 非纯数字价格（如"面议"）保持原文，避免显示成 ¥NaN
		if (Number.isFinite(price)) {
			el.textContent = '¥' + price.toLocaleString();
		}
	});

	// 到期时间剩余时间计算
	function getExpiryRemaining(expiryDate) {
		const now = new Date();
		const expiry = new Date(expiryDate);
		const diff = expiry - now;
		const days = Math.floor(diff / (1000 * 60 * 60 * 24));
		if (days < 30) return `（剩余${days}天）`;
		if (days < 365) {
			const months = Math.floor(days / 30);
			return `（剩余${months}个月）`;
		}
		const years = Math.floor(days / 365);
		const months = Math.floor((days % 365) / 30);
		return months > 0 ? `（剩余${years}年${months}个月）` : `（剩余${years}年）`;
	}

	document.querySelectorAll('.expiry-text').forEach(el => {
		const expiry = el.textContent;
		if (expiry && expiry !== '0') {
			el.textContent += getExpiryRemaining(expiry);
		}
	});

	// 域名长度标签
	document.querySelectorAll('.card:not(.sold) h3').forEach(el => {
		// 避免重复添加
		if (el.querySelector('.length-badge')) return;
		
		const domainLink = el.querySelector('a');
		const domainText = domainLink ? domainLink.textContent.split('.')[0] : el.textContent.split('.')[0];
		const hasLetter = /[a-zA-Z]/.test(domainText);
		const hasNumber = /\d/.test(domainText);
		const length = domainText.length;
		const badge = document.createElement('span');
		badge.className = 'length-badge';
		let badgeText;
		if (hasLetter && hasNumber) {
			badgeText = `${length}杂米`;
		} else if (hasNumber) {
			badgeText = `${length}数字`;
		} else {
			badgeText = `${length}字母`;
		}
		badge.textContent = badgeText;
		el.appendChild(badge);
	});
}

// 转义正则元字符：搜索 "."、"("、"*" 等符号时按字面匹配，而不是当作正则表达式
function escapeRegExp(text) {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 高亮搜索关键词
function highlightSearchResults(searchText) {
	// 先移除所有高亮
	document.querySelectorAll('.highlight').forEach(el => {
		const parent = el.parentNode;
		parent.replaceChild(document.createTextNode(el.textContent), el);
		parent.normalize();
	});
	
	if (searchText === '') return;
	
	// 高亮域名和标签
	document.querySelectorAll('.card:not(.sold)').forEach(card => {
		if (card.style.display === 'none') return;
		
		const domainEl = card.querySelector('h3 a');
		const tagsEl = card.querySelectorAll('.domain-tag');
		
		// 高亮域名
		const domainText = domainEl.textContent;
		if (domainText.toLowerCase().includes(searchText)) {
			const highlightedText = domainText.replace(new RegExp(`(${escapeRegExp(searchText)})`, 'gi'), '<span class="highlight">$1</span>');
			domainEl.innerHTML = highlightedText;
		}
		
		// 高亮标签
		tagsEl.forEach(tagEl => {
			const tagText = tagEl.textContent;
			if (tagText.toLowerCase().includes(searchText)) {
				tagEl.innerHTML = tagText.replace(new RegExp(`(${escapeRegExp(searchText)})`, 'gi'), '<span class="highlight">$1</span>');
			}
		});
	});
}

// 初始化收藏功能
function initFavoriteFunction() {
	document.addEventListener('click', function(e) {
		if (e.target.closest('.favorite-btn')) {
			const btn = e.target.closest('.favorite-btn');
			const domainId = parseInt(btn.getAttribute('data-id'));
			toggleFavorite(domainId, btn);
		}
	});
}

// 检查域名是否已收藏
function isDomainFavorite(domainId) {
	const favorites = JSON.parse(localStorage.getItem('favoriteDomains') || '[]');
	return favorites.includes(domainId);
}

// 切换收藏状态
function toggleFavorite(domainId, btn) {
	const favorites = JSON.parse(localStorage.getItem('favoriteDomains') || '[]');
	const index = favorites.indexOf(domainId);
	
	if (index === -1) {
		// 添加收藏
		favorites.push(domainId);
		btn.classList.add('active');
		btn.innerHTML = '<i class="fas fa-heart"></i>';
		showToast('已添加到收藏');
	} else {
		// 取消收藏
		favorites.splice(index, 1);
		btn.classList.remove('active');
		btn.innerHTML = '<i class="far fa-heart"></i>';
		showToast('已取消收藏');
	}
	
	localStorage.setItem('favoriteDomains', JSON.stringify(favorites));
}

// 显示Toast提示
function showToast(message) {
	const toast = document.getElementById('toast');
	toast.textContent = message;
	toast.classList.add('show');
	setTimeout(() => {
		toast.classList.remove('show');
	}, 2000);
}

// 检查到期时间是否在指定范围内
function isExpiryInRange(expiryDate, range) {
	const now = new Date();
	const expiry = new Date(expiryDate);
	const diffDays = Math.floor((expiry - now) / (1000 * 60 * 60 * 24));
	
	switch(range) {
		case '30days':
			return diffDays <= 30;
		case '90days':
			return diffDays <= 90;
		case '1year':
			return diffDays <= 365;
		case 'over1year':
			return diffDays > 365;
		default:
			return true;
	}
}

// 初始化筛选排序功能
function initFilterSortFunctions() {
	// 1. 初始化元素
	const filterButtons = document.querySelectorAll('.filter-btn');
	const sortSelect = document.getElementById('sort-select');
	const domainCards = document.querySelector('main > .container');
	const paginationContainer = document.getElementById('paginationContainer');
	const soldSectionContainer = document.getElementById('soldSectionContainer');
	const searchInput = document.getElementById('searchInput');
	const searchClear = document.getElementById('searchClear');
	
	// 高级搜索元素
	const advancedSearchBtn = document.getElementById('advancedSearchBtn');
	const advancedSearchOverlay = document.getElementById('advancedSearchOverlay');
	const advancedSearchClose = document.getElementById('advancedSearchClose');
	const applyFilterBtn = document.getElementById('applyFilterBtn');
	const resetFilterBtn = document.getElementById('resetFilterBtn');

	// 2. 高级搜索功能
	// 高级搜索切换
	advancedSearchBtn.addEventListener('click', function() {
		advancedSearchOverlay.classList.add('show');
	});
	
	// 关闭按钮
	advancedSearchClose.addEventListener('click', function() {
		advancedSearchOverlay.classList.remove('show');
	});
	
	// 点击遮罩层关闭
	advancedSearchOverlay.addEventListener('click', function(e) {
		if (e.target === this) {
			this.classList.remove('show');
		}
	});
	
	// 应用筛选按钮
	applyFilterBtn.addEventListener('click', function() {
		applyAdvancedFilters();
		advancedSearchOverlay.classList.remove('show');
	});
	
	// 重置按钮
	resetFilterBtn.addEventListener('click', function() {
		resetAdvancedFilters();
		advancedSearchOverlay.classList.remove('show');
	});
	
	// 应用高级筛选
	function applyAdvancedFilters() {
		currentMinPrice = document.getElementById('minPrice').value;
		currentMaxPrice = document.getElementById('maxPrice').value;
		currentMinLength = document.getElementById('minLength').value;
		currentMaxLength = document.getElementById('maxLength').value;
		currentRegistrar = document.getElementById('registrarSelect').value;
		currentDomainType = document.getElementById('domainTypeSelect').value;
		currentDomainStatus = document.getElementById('domainStatusSelect').value;
		currentExpiryRange = document.getElementById('expirySelect').value;
		
		currentPage = 1;
		applyFilter(currentFilter, false);
	}

	// 重置高级筛选
	function resetAdvancedFilters() {
		// 重置所有输入框和选择框
		document.getElementById('minPrice').value = '';
		document.getElementById('maxPrice').value = '';
		document.getElementById('minLength').value = '';
		document.getElementById('maxLength').value = '';
		document.getElementById('registrarSelect').value = '';
		document.getElementById('domainTypeSelect').value = '';
		document.getElementById('domainStatusSelect').value = '';
		document.getElementById('expirySelect').value = '';
		
		// 重置全局变量
		currentMinPrice = '';
		currentMaxPrice = '';
		currentMinLength = '';
		currentMaxLength = '';
		currentRegistrar = '';
		currentDomainType = '';
		currentDomainStatus = '';
		currentExpiryRange = '';
		
		currentPage = 1;
		applyFilter(currentFilter, false);
	}

	// 3. 筛选功能
	function applyFilter(filter, resetPage = true) {
		currentFilter = filter;
		// 只有筛选改变的时候才重置页码
		if (resetPage) {
			currentPage = 1;
		}
		let visibleCount = 0;

		// 先应用筛选和搜索
		allCards.forEach(card => {
			const suffix = card.getAttribute('data-suffix');
			const domain = card.getAttribute('data-domain').toLowerCase();
			const tags = card.getAttribute('data-tags').toLowerCase();
			const price = parseInt(card.getAttribute('data-price'));
			const length = parseInt(card.getAttribute('data-length'));
			const registrar = card.getAttribute('data-registrar');
			const type = card.getAttribute('data-type');
			const status = card.getAttribute('data-status');
			const expiry = card.getAttribute('data-expiry');
			
			// 筛选条件
			let filterMatch = filter === 'all' || suffix === filter;
			// 搜索条件 - 只搜索域名和标签
			let searchMatch = currentSearch === '' || 
				domain.includes(currentSearch) || 
				tags.includes(currentSearch);
				
			// 价格区间条件
			let priceMatch = true;
			if (currentMinPrice !== '') {
				priceMatch = priceMatch && price >= parseInt(currentMinPrice);
			}
			if (currentMaxPrice !== '') {
				priceMatch = priceMatch && price <= parseInt(currentMaxPrice);
			}
			
			// 域名长度条件
			let lengthMatch = true;
			if (currentMinLength !== '') {
				lengthMatch = lengthMatch && length >= parseInt(currentMinLength);
			}
			if (currentMaxLength !== '') {
				lengthMatch = lengthMatch && length <= parseInt(currentMaxLength);
			}
			
			// 注册商条件
			let registrarMatch = currentRegistrar === '' || registrar === currentRegistrar;
			
			// 域名类型条件
			let typeMatch = currentDomainType === '' || type === currentDomainType;
			
			// 域名状态条件（多状态：命中任意一个即算匹配）
			let statusMatch = currentDomainStatus === '' || status.split(' ').includes(currentDomainStatus);
			
			// 到期时间条件
			let expiryMatch = currentExpiryRange === '' || isExpiryInRange(expiry, currentExpiryRange);

			let show = filterMatch && searchMatch && priceMatch && lengthMatch && 
				registrarMatch && typeMatch && statusMatch && expiryMatch;

			if (show) {
				card.style.display = 'block';
				visibleCount++;
			} else {
				card.style.display = 'none';
			}
		});

		// 已售出区域仅在全部筛选且无搜索和高级筛选时显示
		if (soldSectionContainer) {
			soldSectionContainer.style.display = (filter === 'all' && currentSearch === '' && 
				currentMinPrice === '' && currentMaxPrice === '' && 
				currentMinLength === '' && currentMaxLength === '' && 
				currentRegistrar === '' && currentDomainType === '' && 
				currentDomainStatus === '' && currentExpiryRange === '') ? 'block' : 'none';
		}

		// 显示空状态提示
		showEmptyState(visibleCount);

		// 重新应用当前排序
		applySort(currentSort);

		// 更新分页
		updatePagination(visibleCount);
		
		// 高亮搜索结果
		highlightSearchResults(currentSearch);
	}

	// 显示空状态提示
	function showEmptyState(count) {
		const container = document.getElementById('domainContainer');
		// 移除现有的空状态
		const existingEmpty = container.querySelector('.empty-state');
		if (existingEmpty) {
			existingEmpty.remove();
		}
		
		if (count === 0) {
			const emptyState = document.createElement('div');
			emptyState.className = 'empty-state';
			emptyState.innerHTML = `
				<i class="fas fa-search"></i>
				<h3>没有找到匹配的域名</h3>
				<p>请尝试其他关键词或调整筛选条件</p>
			`;
			container.appendChild(emptyState);
		}
	}

	filterButtons.forEach(button => {
		button.addEventListener('click', function() {
			filterButtons.forEach(btn => btn.classList.remove('active'));
			this.classList.add('active');
			// 筛选改变，重置页码
			applyFilter(this.getAttribute('data-filter'), true);
		});
	});

	// 4. 排序功能
	function applySort(sortType) {
		currentSort = sortType;
		// 排序基于全部卡片，而不是仅当前页可见的卡片，保证翻页后顺序依旧连续
		sortedOrder = allCards.slice();

		if (sortType === 'default') {
			// 恢复原始顺序
			sortedOrder.sort((a, b) => {
				return originalOrder.indexOf(a) - originalOrder.indexOf(b);
			});
		} else {
			sortedOrder.sort((a, b) => {
				const aTitle = a.querySelector('h3').textContent;
				const bTitle = b.querySelector('h3').textContent;
				const aPrice = parseInt(a.getAttribute('data-price'));
				const bPrice = parseInt(b.getAttribute('data-price'));
				const aExpiry = new Date(a.getAttribute('data-expiry'));
				const bExpiry = new Date(b.getAttribute('data-expiry'));
				const aPrefix = aTitle.split('.')[0];
				const bPrefix = bTitle.split('.')[0];

				switch (sortType) {
					case 'price-asc': return aPrice - bPrice;
					case 'price-desc': return bPrice - aPrice;
					case 'length-asc': return aPrefix.length - bPrefix.length;
					case 'length-desc': return bPrefix.length - aPrefix.length;
					case 'expiry-asc': return aExpiry - bExpiry;
					case 'expiry-desc': return bExpiry - aExpiry;
					default: return 0;
				}
			});
		}

		// 按排序结果整体重排 DOM，隐藏的卡片一并重排，翻页时取到的才是正确的一页
		sortedOrder.forEach(card => {
			domainCards.appendChild(card);
		});
	}

	sortSelect.addEventListener('change', function() {
		currentSort = this.value;
		// 排序变化后重新走一次筛选+分页，避免"排序只影响当前页"
		applyFilter(currentFilter, false);
	});

	// 5. 分页功能 - 添加跳转功能
	function updatePagination(totalVisible) {
		const paginationContainer = document.getElementById('paginationContainer');
		// 有搜索或高级筛选的时候，不分页
		if (currentFilter !== 'all' || currentSearch !== '' || 
			currentMinPrice !== '' || currentMaxPrice !== '' || 
			currentMinLength !== '' || currentMaxLength !== '' || 
			currentRegistrar !== '' || currentDomainType !== '' || 
			currentDomainStatus !== '' || currentExpiryRange !== '' || 
			totalVisible <= pageSize) {
			paginationContainer.style.display = 'none';
			return;
		}

		paginationContainer.style.display = 'flex';
		// 生成分页按钮
		renderPaginationButtons(totalVisible);
		// 应用当前页（使用排序后的顺序，保证每一页内部与页间顺序一致）
		applyPagination(sortedOrder.filter(c => c.style.display !== 'none'));
	}

	function renderPaginationButtons(total) {
		const paginationContainer = document.getElementById('paginationContainer');
		paginationContainer.innerHTML = '';
		const totalPages = Math.ceil(total / pageSize);

		// 上一页按钮
		const prevBtn = document.createElement('button');
		prevBtn.textContent = '上一页';
		prevBtn.disabled = currentPage === 1;
		prevBtn.addEventListener('click', () => {
			if (currentPage > 1) {
				currentPage--;
				// 分页，不重置页码
				applyFilter(currentFilter, false);
			}
		});
		paginationContainer.appendChild(prevBtn);

		// 页码按钮
		for (let i = 1; i <= totalPages; i++) {
			const pageBtn = document.createElement('button');
			pageBtn.textContent = i;
			if (i === currentPage) {
				pageBtn.classList.add('active');
			}
			pageBtn.addEventListener('click', () => {
				currentPage = i;
				// 分页，不重置页码
				applyFilter(currentFilter, false);
			});
			paginationContainer.appendChild(pageBtn);
		}

		// 下一页按钮
		const nextBtn = document.createElement('button');
		nextBtn.textContent = '下一页';
		nextBtn.disabled = currentPage === totalPages;
		nextBtn.addEventListener('click', () => {
			if (currentPage < totalPages) {
				currentPage++;
				// 分页，不重置页码
				applyFilter(currentFilter, false);
			}
		});
		paginationContainer.appendChild(nextBtn);
		
		// 添加纯文本分隔符，没有任何样式
		paginationContainer.appendChild(document.createTextNode('|'));
		
		// 分页跳转功能
		const jumpInput = document.createElement('input');
		jumpInput.type = 'number';
		jumpInput.min = 1;
		jumpInput.max = totalPages;
		jumpInput.placeholder = '页码';
		jumpInput.className = 'jump-input';
		jumpInput.addEventListener('keypress', function(e) {
			if (e.key === 'Enter') {
				jumpToPage(this.value, totalPages);
			}
		});
		paginationContainer.appendChild(jumpInput);
		
		const jumpBtn = document.createElement('button');
		jumpBtn.textContent = '跳转';
		jumpBtn.className = 'jump-btn';
		jumpBtn.addEventListener('click', () => {
			jumpToPage(jumpInput.value, totalPages);
		});
		paginationContainer.appendChild(jumpBtn);
	}
	
	// 跳转到指定页
	function jumpToPage(pageNum, totalPages) {
		const page = parseInt(pageNum);
		if (page && page >= 1 && page <= totalPages) {
			currentPage = page;
			applyFilter(currentFilter, false);
			// 滚动到页面顶部
			window.scrollTo({
				top: document.getElementById('domainContainer').offsetTop - 100,
				behavior: 'smooth'
			});
		}
	}

	function applyPagination(visibleCards) {
		// 显示当前页的卡片
		const start = (currentPage - 1) * pageSize;
		const end = start + pageSize;
		visibleCards.forEach((card, index) => {
			if (index >= start && index < end) {
				card.style.display = 'block';
			} else {
				card.style.display = 'none';
			}
		});
	}

	// 6. 邮箱复制功能
	function setupEmailCopy() {
		document.querySelectorAll('.email-link').forEach(el => {
			el.addEventListener('click', function(e) {
				e.preventDefault();
				const email = 'iJimday@gmail.com';
				
				// 优先使用Clipboard API，降级处理
				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(email).then(() => {
						// 显示Toast提示
						const toast = document.getElementById('toast');
						toast.textContent = '邮箱已复制到剪贴板';
						toast.classList.add('show');
						setTimeout(() => toast.classList.remove('show'), 2000);
					}).catch(() => {
						copyViaExecCommand(email, this);
					});
				} else {
					copyViaExecCommand(email, this);
				}
			});
		});
	}

	// 7. 搜索功能 - 修复作用域问题
	function performSearch(inputElement) {
		currentSearch = inputElement.value.toLowerCase().trim();
		// 显示/隐藏清除按钮
		searchClear.classList.toggle('show', currentSearch !== '');
		// 重置页码
		currentPage = 1;
		// 重新应用筛选
		applyFilter(currentFilter, false);
	}

	// 输入事件
	searchInput.addEventListener('input', function() {
		performSearch(this);
	});
	
	// 回车键事件
	searchInput.addEventListener('keypress', function(e) {
		if (e.key === 'Enter') {
			performSearch(this);
		}
	});
	
	// 清除按钮点击事件
	searchClear.addEventListener('click', function() {
		searchInput.value = '';
		currentSearch = '';
		this.classList.remove('show');
		// 重置页码
		currentPage = 1;
		// 重新应用筛选
		applyFilter(currentFilter, false);
		// 聚焦搜索框
		searchInput.focus();
	});

	// 初始化邮箱复制
	setupEmailCopy();
	// 初始化默认筛选
	applyFilter('all');

	// 支持 ?search=xxx 直达搜索结果（与结构化数据的 SearchAction 对应）
	const initialSearch = getUrlParameter('search');
	if (initialSearch) {
		searchInput.value = initialSearch;
		performSearch(searchInput);
	}
}

	// 预加载Bing每日背景图，等待DOM加载后再获取元素
	(function() {
	document.addEventListener('DOMContentLoaded', function() {
		const header = document.getElementById('header');
		if (!header) return;

		const imageUrl = 'https://api.bimg.cc/today?w=1920&h=1080&mkt=zh-CN';
		const img = new Image();
		img.onload = function() {
			header.style.backgroundImage = `url('${imageUrl}')`;
			requestAnimationFrame(() => {
				header.classList.add('loaded');
			});
		};
		img.onerror = function() {
			console.warn('Failed to load Bing daily image');
		};
		img.src = imageUrl;
	});
})();