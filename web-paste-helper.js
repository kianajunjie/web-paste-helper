/**
 * 网页粘贴限制绕过脚本 (Web Paste Helper)
 *
 * 适用场景：网页输入框禁止粘贴 / 禁用右键 / 无法 Ctrl+V
 *
 * 使用方法：
 *   1. 打开目标网页
 *   2. 按 F12 → 切换到 Console（控制台）标签
 *   3. 把下面第 20 行的 ARTICLE 替换成你自己的文本
 *   4. 复制全部内容，粘贴到控制台，回车
 *   5. 在控制台输入 fillText() 回车
 */

(function () {
  "use strict";

  // ==================== 👇 把你要输入的内容粘贴到这里 ====================
  const ARTICLE = `在这里粘贴你的文章内容
支持多行
写完后保存，再复制整个脚本到控制台运行`;
  // ==================== 👆 内容截止 ====================

  // 配置项
  const CONFIG = {
    typeDelay: 30, // 逐字输入时的间隔（毫秒），越小越快
  };

  // ==================== 辅助函数 ====================

  function findInputs() {
    const inputs = [];
    document
      .querySelectorAll("textarea, input[type=text], input:not([type]), [contenteditable=true]")
      .forEach((el) => {
        if (el.offsetParent !== null) inputs.push(el);
      });
    return inputs;
  }

  function triggerInputEvents(el) {
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // ==================== 对外方法 ====================

  // ① 直接填入（首选，绕过 paste 监听）
  window.fillText = function () {
    const inputs = findInputs();
    if (inputs.length === 0) {
      console.warn("⚠️ 没找到可见的输入框，试试手动点一下输入框再执行");
      return;
    }
    const target = inputs.find((el) => el.tagName === "TEXTAREA") || inputs[0];
    target.focus();

    const setter =
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set ||
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;

    if (setter) {
      setter.call(target, ARTICLE);
    } else {
      target.value = ARTICLE;
    }

    triggerInputEvents(target);
    console.log("✅ 已填入，共 " + ARTICLE.length + " 字");
  };

  // ② 解除粘贴限制，之后可手动 Ctrl+V
  window.allowPaste = function () {
    const inputs = findInputs();
    if (inputs.length === 0) {
      console.warn("⚠️ 没找到可见的输入框");
      return;
    }
    inputs.forEach((el) => {
      el.addEventListener("paste", (e) => e.stopImmediatePropagation(), true);
      el.addEventListener("copy", (e) => e.stopImmediatePropagation(), true);
      el.addEventListener("cut", (e) => e.stopImmediatePropagation(), true);
      el.addEventListener("contextmenu", (e) => e.stopImmediatePropagation(), true);
      el.style.userSelect = "auto";
      el.style.webkitUserSelect = "auto";
    });
    console.log("✅ 已解除 " + inputs.length + " 个输入框的限制，现在可以 Ctrl+V 了");
  };

  // ③ 模拟逐字输入（最逼真，备用）
  window.typeText = function (delay) {
    const inputs = findInputs();
    if (inputs.length === 0) {
      console.warn("⚠️ 没找到可见的输入框");
      return;
    }
    const target = inputs.find((el) => el.tagName === "TEXTAREA") || inputs[0];
    const ms = delay || CONFIG.typeDelay;
    target.focus();
    target.value = "";
    let i = 0;
    console.log("⌨️ 开始输入，预计 " + (ARTICLE.length * ms / 1000).toFixed(0) + " 秒...");
    const timer = setInterval(() => {
      if (i >= ARTICLE.length) {
        clearInterval(timer);
        triggerInputEvents(target);
        console.log("✅ 输入完成");
        return;
      }
      target.value += ARTICLE[i];
      i++;
    }, ms);
  };

  // ④ 暴力替换输入框（兜底）
  window.forceReplace = function () {
    const inputs = document.querySelectorAll("textarea, input[type=text], input:not([type])");
    if (inputs.length === 0) {
      console.warn("⚠️ 没找到输入框");
      return;
    }
    const old = inputs[0];
    const clone = old.cloneNode(true);
    old.parentNode.replaceChild(clone, old);
    clone.value = ARTICLE;
    triggerInputEvents(clone);
    console.log("✅ 已替换并填入");
  };

  // ==================== 启动提示 ====================
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Web Paste Helper 已就绪");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");
  console.log("  fillText()      直接填入（首选）");
  console.log("  allowPaste()    解除限制后手动粘贴");
  console.log("  typeText()      模拟打字（备选）");
  console.log("  forceReplace()  暴力替换（兜底）");
  console.log("");
})();
