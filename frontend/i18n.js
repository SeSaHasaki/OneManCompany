/**
 * i18n.js - 国际化语言包加载器
 * 支持独立语言包，方便系统升级时无需重新汉化
 */

class I18n {
  constructor() {
    this.currentLang = 'en';
    this.translations = {};
    this.fallbackLang = 'en';
    this.loaded = false;
  }

  /**
   * 初始化语言包
   * @param {string} lang - 语言代码（如 'zh-CN', 'en'）
   */
  async init(lang = 'zh-CN') {
    try {
      this.currentLang = lang;
      await this.loadTranslation(lang);
      this.loaded = true;
      this.updateDOM();
      return true;
    } catch (error) {
      console.error('[i18n] Failed to load language:', error);
      await this.loadTranslation(this.fallbackLang);
      return false;
    }
  }

  /**
   * 加载语言包文件
   */
  async loadTranslation(lang) {
    const url = `/locales/${lang}.json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ${url}`);
    }
    this.translations[lang] = await response.json();
  }

  /**
   * 获取翻译文本
   * @param {string} key - 翻译键
   * @param {Object} params - 替换参数
   * @returns {string} 翻译后的文本
   */
  t(key, params = {}) {
    const lang = this.currentLang;
    const fallback = this.fallbackLang;
    
    let text = this.translations[lang]?.[key] || 
               this.translations[fallback]?.[key] || 
               key;
    
    // 替换参数
    for (const [paramKey, paramValue] of Object.entries(params)) {
      text = text.replace(new RegExp(`{{${paramKey}}}`, 'g'), paramValue);
    }
    
    return text;
  }

  /**
   * 获取嵌套翻译
   * @param {string} key - 翻译键
   * @param {string} subKey - 子键
   * @returns {string|Object} 翻译值
   */
  tn(key, subKey) {
    const lang = this.currentLang;
    const fallback = this.fallbackLang;
    
    return this.translations[lang]?.[key]?.[subKey] ||
           this.translations[fallback]?.[key]?.[subKey] ||
           subKey;
  }

  /**
   * 切换语言
   * @param {string} lang - 新语言代码
   */
  async setLang(lang) {
    if (lang === this.currentLang) return;
    
    try {
      await this.loadTranslation(lang);
      this.currentLang = lang;
      this.updateDOM();
      localStorage.setItem('omc_lang', lang);
      document.documentElement.lang = lang;
      return true;
    } catch (error) {
      console.error('[i18n] Failed to switch language:', error);
      return false;
    }
  }

  /**
   * 获取当前语言
   */
  getLang() {
    return this.currentLang;
  }

  /**
   * 更新DOM中的翻译文本
   */
  updateDOM() {
    // 更新带有 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = this.t(key);
      if (text) {
        el.textContent = text;
      }
    });

    // 更新带有 data-i18n-placeholder 属性的输入框
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const text = this.t(key);
      if (text) {
        el.placeholder = text;
      }
    });

    // 更新带有 data-i18n-title 属性的元素
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const text = this.t(key);
      if (text) {
        el.title = text;
      }
    });

    // 更新页面标题
    const titleEl = document.querySelector('title');
    if (titleEl) {
      titleEl.textContent = this.t('title');
    }
  }

  /**
   * 获取浏览器默认语言
   */
  getBrowserLang() {
    const navigatorLang = navigator.language || navigator.userLanguage;
    const langMap = {
      'zh': 'zh-CN',
      'zh-CN': 'zh-CN',
      'zh-TW': 'zh-CN',
      'zh-HK': 'zh-CN',
      'en': 'en',
      'en-US': 'en',
      'en-GB': 'en'
    };
    return langMap[navigatorLang] || langMap[navigatorLang.split('-')[0]] || 'en';
  }

  /**
   * 获取保存的语言设置
   */
  getSavedLang() {
    return localStorage.getItem('omc_lang') || this.getBrowserLang();
  }
}

// 创建全局实例
window.i18n = new I18n();

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = i18n;
}
