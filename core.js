/*
 * 宝可梦点击 (PokéClicker) 中文版 - UI 补充汉化引擎
 * 基于 锅巴汉化 core.js 优化：跳过纯中文文本与代码节点，避免覆盖内核汉化并大幅提升性能
 */
var CNITEM_DEBUG = 0;
var ASCII_LETTER_RE = /[A-Za-z]/;
var SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT', 'SVG']);

function shouldSkipNode(node) {
    let cur = node && node.nodeType === 1 ? node : node?.parentElement;
    while (cur) {
        if (SKIP_TAGS.has(cur.tagName)) return true;
        if (cur.isContentEditable) return true;
        if (cur.classList && cur.classList.contains('no-translate')) return true;
        cur = cur.parentElement;
    }
    return false;
}

function cnItemByTag(text, itemgroup, node, textori) {
    for (let i in itemgroup) {
        if (i[0] === '.') {
            let cur = node;
            while (cur) {
                if (cur.classList && cur.classList.contains(i.substr(1))) return itemgroup[i];
                if (cur.parentElement && cur.parentElement !== document.documentElement) cur = cur.parentElement;
                else break;
            }
        } else if (i[0] === '#') {
            let cur = node;
            while (cur) {
                if (cur.id === i.substr(1)) return itemgroup[i];
                if (cur.parentElement && cur.parentElement !== document.documentElement) cur = cur.parentElement;
                else break;
            }
        } else if (i[0] === '$') {
            if (document.querySelector(i.substr(1)) !== null) return itemgroup[i];
        } else if (i[0] === '*') {
            if (textori.includes(i.substr(1))) return itemgroup[i];
        }
    }
    return null;
}

var cnItem = function (text, node) {
    if (typeof text !== 'string' || text.length === 0) return text;
    // 若不包含英文字母（如已是内核汉化输出的纯中文或纯数字），直接跳过！
    if (!ASCII_LETTER_RE.test(text)) return text;

    let textori = text;
    let text_prefix = '';
    for (let prefix in cnPrefix) {
        if (text.startsWith(prefix)) {
            text_prefix += cnPrefix[prefix];
            text = text.slice(prefix.length);
        }
    }
    let text_postfix = '';
    for (let postfix in cnPostfix) {
        if (text.endsWith(postfix)) {
            text_postfix = cnPostfix[postfix] + text_postfix;
            text = text.slice(0, text.length - postfix.length);
        }
    }
    let text_reg_exclude_postfix = '';
    for (let reg of cnExcludePostfix) {
        let result = text.match(reg);
        if (result) {
            text_reg_exclude_postfix = result[0] + text_reg_exclude_postfix;
            text = text.slice(0, text.length - result[0].length);
        }
    }

    for (let reg of cnExcludeWhole) {
        if (reg.test(text)) {
            return text_prefix + text + text_reg_exclude_postfix + text_postfix;
        }
    }

    for (let [key, value] of cnRegReplace.entries()) {
        if (key.test(text)) {
            return text_prefix + text.replace(key, value) + text_reg_exclude_postfix + text_postfix;
        }
    }

    if (Object.prototype.hasOwnProperty.call(cnItems, text) && text !== '_OTHER_' && text !== '_STYLE_') {
        let val = cnItems[text];
        if (typeof val === 'string') {
            return text_prefix + val + text_reg_exclude_postfix + text_postfix;
        } else if (typeof val === 'object' && val !== null) {
            let result = cnItemByTag(text, val, node, textori);
            if (result !== null) {
                return text_prefix + result + text_reg_exclude_postfix + text_postfix;
            }
        }
    }

    if (CNITEM_DEBUG) {
        console.log('未汉化词条:', text);
    }
    return text_prefix + text + text_reg_exclude_postfix + text_postfix;
};

const transTaskMgr = {
    tasks: [],
    addTask(node, attr, text) {
        this.tasks.push({ node, attr, text });
    },
    doTask() {
        let task;
        while ((task = this.tasks.pop())) {
            task.node[task.attr] = task.text;
        }
    },
};

const TRANS_ATTRS = ['title', 'data-original-title', 'placeholder'];

function translateAttrValue(val, el) {
    if (typeof val !== 'string' || !ASCII_LETTER_RE.test(val)) return val;
    if (!val.includes('<')) {
        return cnItem(val, el);
    }
    // 对含 HTML 的 Bootstrap tooltip 仅翻译标签间的纯文本，绝不破坏标签与属性
    return val.replace(/(^|>)([^<>]+)(?=<|$)/g, (m, lead, seg) => (ASCII_LETTER_RE.test(seg) ? lead + cnItem(seg, el) : m));
}

function TransElementAttrs(el) {
    if (!el || el.nodeType !== 1 || shouldSkipNode(el)) return;
    for (let attr of TRANS_ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        let oldVal = el.getAttribute(attr);
        if (!oldVal || !ASCII_LETTER_RE.test(oldVal)) continue;
        let newVal = translateAttrValue(oldVal, el);
        if (newVal !== oldVal) {
            el.setAttribute(attr, newVal);
        }
    }
}

function TransSubTextNode(node) {
    if (!node || shouldSkipNode(node)) return;
    if (node.nodeType === 1) {
        TransElementAttrs(node);
    }
    if (node.childNodes && node.childNodes.length > 0) {
        for (let subnode of node.childNodes) {
            if (subnode.nodeType === 3) {
                let text = subnode.textContent;
                let cnText = cnItem(text, subnode);
                if (cnText !== text) transTaskMgr.addTask(subnode, 'textContent', cnText);
            } else if (subnode.nodeType === 1 && !SKIP_TAGS.has(subnode.tagName)) {
                TransSubTextNode(subnode);
            }
        }
    }
}

(function () {
    const startObserver = () => {
        const targetNode = document.body;
        if (!targetNode) return;
        TransSubTextNode(targetNode);
        transTaskMgr.doTask();

        const observer_config = {
            attributes: true,
            attributeFilter: TRANS_ATTRS,
            characterData: true,
            childList: true,
            subtree: true,
        };
        const observer = new MutationObserver(function (mutations) {
            observer.disconnect();
            for (let mutation of mutations) {
                if (shouldSkipNode(mutation.target)) continue;
                if (mutation.type === 'attributes') {
                    TransElementAttrs(mutation.target);
                } else if (mutation.target.nodeType === 3) {
                    let t = mutation.target.textContent;
                    let c = cnItem(t, mutation.target);
                    if (c !== t) mutation.target.textContent = c;
                } else if (mutation.addedNodes && mutation.addedNodes.length > 0) {
                    for (let node of mutation.addedNodes) {
                        if (node.nodeType === 3) {
                            if (shouldSkipNode(node)) continue;
                            let t = node.textContent;
                            let c = cnItem(t, node);
                            if (c !== t) node.textContent = c;
                        } else if (node.nodeType === 1 && !SKIP_TAGS.has(node.tagName)) {
                            TransSubTextNode(node);
                        }
                    }
                }
            }
            transTaskMgr.doTask();
            observer.observe(targetNode, observer_config);
        });
        observer.observe(targetNode, observer_config);

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                observer.disconnect();
                TransSubTextNode(targetNode);
                transTaskMgr.doTask();
                observer.observe(targetNode, observer_config);
            }, { once: true });
        }
    };

    if (document.body) {
        startObserver();
    } else {
        document.addEventListener('DOMContentLoaded', startObserver, { once: true });
    }
})();
