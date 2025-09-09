const SVG_unpin =
    '<svg class="h-5 w-5 shrink-0" width="24" height="24" style="vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="125 125 774 774" version="1.1" xmlns="http://www.w3.org/2000/svg"><path d="M631.637333 178.432a64 64 0 0 1 19.84 13.504l167.616 167.786667a64 64 0 0 1-19.370666 103.744l-59.392 26.304-111.424 111.552-8.832 122.709333a64 64 0 0 1-109.098667 40.64l-108.202667-108.309333-184.384 185.237333-45.354666-45.162667 184.490666-185.344-111.936-112.021333a64 64 0 0 1 40.512-109.056l126.208-9.429333 109.44-109.568 25.706667-59.306667a64 64 0 0 1 84.181333-33.28z m-25.450666 58.730667l-30.549334 70.464-134.826666 135.04-149.973334 11.157333 265.408 265.6 10.538667-146.474667 136.704-136.874666 70.336-31.146667-167.637333-167.765333z"  /><path style="fill: currentColor; stroke: currentColor; stroke-width: 40px;" d="M 314.43 222.675 L 774.686 700.69 L 314.43 222.675 Z"/></svg>',
  SVG_pin =
    '<svg class="h-5 w-5 shrink-0" style="vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="125 125 774 774" version="1.1" xmlns="http://www.w3.org/2000/svg"><path d="M631.637333 178.432a64 64 0 0 1 19.84 13.504l167.616 167.786667a64 64 0 0 1-19.370666 103.744l-59.392 26.304-111.424 111.552-8.832 122.709333a64 64 0 0 1-109.098667 40.64l-108.202667-108.309333-184.384 185.237333-45.354666-45.162667 184.490666-185.344-111.936-112.021333a64 64 0 0 1 40.512-109.056l126.208-9.429333 109.44-109.568 25.706667-59.306667a64 64 0 0 1 84.181333-33.28z m-25.450666 58.730667l-30.549334 70.464-134.826666 135.04-149.973334 11.157333 265.408 265.6 10.538667-146.474667 136.704-136.874666 70.336-31.146667-167.637333-167.765333z"  /></svg>',
  DIV_gradient =
    '<div class="absolute bottom-0 top-0 to-transparent ltr:right-0 ltr:bg-gradient-to-l rtl:left-0 rtl:bg-gradient-to-r from-token-sidebar-surface-primary from-token-sidebar-surface-primary group-hover:from-token-sidebar-surface-secondary  w-8 from-0% group-hover:w-20 group-hover:from-60% juice:group-hover:w-10"></div>',
  LI_noPinnedChats = `<span tabindex="0" data-fill="" class="group __menu-item justify-between gap-6 data-fill:gap-2">\n    <div class="flex min-w-0 grow items-center gap-2">\n        <div class="truncate">\n            <span class="" dir="auto" style="color: var(--text-tertiary);">${chrome.i18n.getMessage(
    'noPinnedChats'
  )}</span>\n        </div>\n    </div>\n</span>`,
  PURCHASE_URL =
    'https://extensionstore.lemonsqueezy.com/buy/6786fcaf-1b6f-462b-b7c0-2852b918217b?discount=0',
  PRICE = '$10',
  MAX_FREE_PINNED_CHATS = 30,
  dialogCloseID = 'pinnable-chatgpt-overlay-modal-close',
  overlayBackdropID = 'pinnable-chatgpt-overlay-modal-backdrop',
  modalID = 'pinnable-chatgpt-overlay-modal'
class UIService {
  static PREFIX = 'pinnable-chatgpt-'
  static MOVING_PART_IS_CHAT_CONTEXT_MENU = e =>
    e?.querySelectorAll('[role="menuitem"]').length >= 3
  constructor(e, t) {
    ;(this.dbService = e), (this.user = t), (this.lastClickedElement = null)
  }
  init() {
    this.bindPinUnpinButtons(), this.bindCloseModal()
  }
  attachToSidebar() {
    this.bindPinnedList(), this.updatePinnedChats()
  }
  async bindPinnedList() {
    const e = document.querySelector('nav').querySelector('#history aside')
    ;(this.menuSectionTemplate = e.cloneNode(!0)),
      (this.menuSectionsContainer = e.parentNode)
  }
  async bindPinUnpinCurrentChatButton() {
    const e = window.location.pathname.match(/\/c\/[0-9a-f-]{36}$/),
      t = window.location.pathname.startsWith('/g/g-')
    if (e) {
      const e = UIService.PREFIX + 'pinUnpinCurrentChatButton',
        n = document.getElementById(e)
      n && n.remove()
      const i = window.location.pathname.split('/c/').pop(),
        r = document.querySelector('button[data-testid="profile-button"]')
      if (!r) return
      const s = document.createElement('button')
      ;(s.id = e),
        s.classList.add(
          'h-10',
          'rounded-full',
          'px-2.5',
          'text-token-text-secondary',
          'focus-visible:outline-0',
          'hover:bg-token-surface-hover',
          'focus-visible:bg-token-main-surface-secondary'
        ),
        (s.innerHTML = SVG_pin)
      const a = await this.dbService.isPinned(i),
        o = await dbService.getPinnedChats()
      ;(s.title = a ? chrome.i18n.getMessage('unpin') : chrome.i18n.getMessage('pin')),
        'lifetime' !== this.user.tariff &&
          o.length >= MAX_FREE_PINNED_CHATS &&
          !a &&
          (s.classList.remove('cursor-pointer'),
          s.classList.add('cursor-not-allowed', 'opacity-50')),
        (s.innerHTML = a ? SVG_unpin : SVG_pin),
        (s.onclick = async () => {
          if ('lifetime' !== this.user.tariff && o.length >= MAX_FREE_PINNED_CHATS && !a)
            return void this.insertModal()
          const e =
            t && document.title.includes(' - ')
              ? document.title.split(' - ').slice(1).join(' - ')
              : document.title
          dbService.toggleChatPin(i, e),
            (s.title =
              s.title === chrome.i18n.getMessage('pin')
                ? chrome.i18n.getMessage('unpin')
                : chrome.i18n.getMessage('pin')),
            (s.innerHTML =
              s.title === chrome.i18n.getMessage('pin') ? SVG_pin : SVG_unpin)
        }),
        r.parentElement.insertBefore(s, r)
    }
  }
  bindPinUnpinButtons() {
    const e = this
    document.addEventListener(
      'click',
      t => {
        if (t.target.closest('nav')) {
          const n = t.target.closest('a'),
            i = n?.href?.split('/c/').pop(),
            r = n?.textContent
          i && r && (e.lastClickedElement = { id: i, name: r })
        } else e.lastClickedElement = null
      },
      !0
    )
    new MutationObserver(e => {
      e.forEach(e => {
        e.addedNodes.forEach(e => {
          e instanceof HTMLElement &&
            e.hasAttribute('data-radix-popper-content-wrapper') &&
            this.insertPinUnpinButton(e)
        })
      })
    }).observe(document.body, { childList: !0, subtree: !0 })
  }
  async insertPinUnpinButton(e) {
    const t = e.querySelector('[role="menu"]'),
      n = UIService.MOVING_PART_IS_CHAT_CONTEXT_MENU(t)
    if (!t || !n) return
    const i = 'js-pinnable-chatgpt-menu-item',
      r = t?.querySelector(`.${i}`)
    r && r.remove()
    const s = t.querySelector('[role="menuitem"]').cloneNode(!0)
    s.classList.add(i)
    const a = document.createElement('div')
    a.setAttribute(
      'class',
      'flex items-center justify-center text-token-text-secondary h-5 w-5'
    ),
      (a.innerHTML = SVG_pin),
      (s.textContent = chrome.i18n.getMessage('pin')),
      s.insertBefore(a, s.firstChild)
    const o = t.lastChild
    t.insertBefore(s, o),
      setTimeout(async () => {
        const e = this.lastClickedElement?.id,
          t = this.lastClickedElement?.name
        if (!e || !t) return void s.remove()
        const n = await this.dbService.isPinned(e),
          i = await dbService.getPinnedChats()
        ;(s.textContent = n
          ? chrome.i18n.getMessage('unpin')
          : chrome.i18n.getMessage('pin')),
          'lifetime' !== this.user.tariff &&
            i.length >= MAX_FREE_PINNED_CHATS &&
            !n &&
            (s.classList.remove('cursor-pointer'),
            s.classList.add('cursor-not-allowed', 'opacity-50')),
          (a.innerHTML = n ? SVG_unpin : SVG_pin),
          s.insertBefore(a, s.firstChild),
          (s.onclick = async r => {
            r.preventDefault(),
              r.stopPropagation(),
              'lifetime' !== this.user.tariff && i.length >= MAX_FREE_PINNED_CHATS && !n
                ? this.insertModal()
                : (await dbService.toggleChatPin(e, t),
                  (s.textContent =
                    s.textContent === chrome.i18n.getMessage('pin')
                      ? chrome.i18n.getMessage('unpin')
                      : chrome.i18n.getMessage('pin')),
                  (a.innerHTML =
                    s.textContent === chrome.i18n.getMessage('pin')
                      ? SVG_pin
                      : SVG_unpin),
                  s.insertBefore(a, s.firstChild),
                  this.bindPinUnpinCurrentChatButton())
          })
      }, 120)
  }
  updateFreePaidUserStatus() {
    const e =
        'lifetime' === this.user.tariff
          ? `<span title="${chrome.i18n.getMessage(
              'tooltipLifetime'
            )}" style="cursor: pointer">${chrome.i18n.getMessage('pinned')}</span>`
          : `<span style="cursor: pointer">${chrome.i18n.getMessage('pinned')}</span>`,
      t = document.createElement('span')
    ;(t.textContent = 'lifetime' === this.user.tariff ? '' : ' 🆓'),
      (t.title = chrome.i18n.getMessage('tooltipFree')),
      (t.style.cursor = 'help'),
      (t.onclick = () => this.insertModal())
    const n = document.getElementById(UIService.PREFIX + 'pinnedChats')
    if (n) {
      const i = n.querySelector('h2')
      ;(i.innerHTML = e.replace('__USER_EMAIL__', this.user.email)),
        i.appendChild(t),
        (i.querySelector('span').onclick = () =>
          chrome.runtime.sendMessage({ action: 'openIndex' }))
    }
  }
  updatePinnedChats() {
    dbService.getPinnedChats().then(e => {
      document.getElementById(UIService.PREFIX + 'pinnedChats')?.remove()
      const t = document.querySelector('nav').querySelector('#history aside')
      if (!t) return
      const n = this.menuSectionTemplate.cloneNode(!0)
      ;(n.id = UIService.PREFIX + 'pinnedChats'),
        (n.querySelector('h2').textContent = chrome.i18n.getMessage('pinned')),
        this.menuSectionsContainer.insertBefore(n, t)
      const i = n.querySelector('a').cloneNode(!0)
      for (; n.querySelector('a'); ) n.removeChild(n.querySelector('a'))
      e.forEach(({ id: e, name: t }) => {
        const r = i.cloneNode(!0)
        r.removeAttribute('data-active'),
          (r.querySelector('div span').textContent = t),
          (r.href = `/c/${e}`)
        const s = r.querySelector('button')
        ;(s.title = chrome.i18n.getMessage('unpin')),
          (s.querySelector('svg').parentElement.innerHTML = SVG_unpin),
          (s.onclick = async t => {
            t.preventDefault(),
              t.stopPropagation(),
              await dbService.unpinChat(e),
              this.bindPinUnpinCurrentChatButton()
          }),
          n.appendChild(r)
      }),
        0 === e.length && n.insertAdjacentHTML('beforeend', LI_noPinnedChats),
        uiService.updateFreePaidUserStatus()
    })
  }
  insertModal() {
    const e = document.querySelector('#' + modalID)
    e && e.remove()
    const t = document.createElement('div')
    t.id = modalID
    const n = this.user?.tariff || 'free',
      i = `<span style="cursor: help" title="${
        {
          free: chrome.i18n.getMessage('tooltipFree'),
          lifetime: chrome.i18n.getMessage('tooltipLifetime'),
        }[n] + `\n\nUser: ${this.user?.email || '-'}`
      }">${{ free: '🆓', lifetime: '👑' }[n] || ''}</span>`
    ;(t.innerHTML = `\n      <div data-state="open" class="fixed inset-0 bg-black/50 dark:bg-gray-600/70" style="pointer-events: auto;">\n        <div id="${overlayBackdropID}"\n          class="grid place-items-center h-full w-full overflow-y-auto" style="grid-template-rows: 80px min-content 80px">\n          <div role="dialog" data-state="open"\n            class="relative col-auto row-auto row-start-2 w-full rounded-xl text-left shadow-xl transition-all bg-white dark:bg-gray-900 max-w-lg xl:max-w-xl mx-auto"\n            tabindex="-1" style="pointer-events: auto;">\n            <div\n              class="px-4 pb-4 pt-5 sm:p-6 flex items-center justify-between border-b border-black/10 dark:border-white/10">\n              <div class="flex">\n                <div class="flex items-center">\n                  <div class="flex grow flex-col gap-1">\n                    <h2 as="h3" class="text-lg font-medium leading-6 text-gray-900 dark:text-white">\n                      <div class="flex flex-row gap-2">${chrome.i18n.getMessage(
      'extNameShort'
    )} ${i}</div>\n                    </h2>\n                  </div>\n                </div>\n              </div>\n              <button id="${dialogCloseID}" class="text-gray-500 transition hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" title="${chrome.i18n.getMessage(
      'closeEsc'
    )}">\n                <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="20" width="20" xmlns="http://www.w3.org/2000/svg"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>\n              </button>\n            </div>\n            <div class="p-4 sm:px-6 sm:pt-4 text-sm text-token-text-primary">\n              <div class="border-b border-token-border-light pb-3 last-of-type:border-b-0">\n                <div class="flex items-center justify-between">\n                  <div><div>\n                    ${chrome.i18n.getMessage(
      'modalText'
    )}\n                  </div></div>\n                  <a class="btn relative btn-primary shrink-0" href="${PURCHASE_URL}" target="_blank"><div class="flex w-full gap-2 items-center justify-center">${chrome.i18n
      .getMessage('upgradeForPrice')
      .replace(
        '__PRICE__',
        '$10'
      )}</div></a>\n                </div>\n              </div>\n            </div>\n          </div>\n        </div>\n      </div>\n      `),
      document.body.appendChild(t)
  }
  bindCloseModal() {
    document.addEventListener(
      'click',
      e => {
        if (e.target.closest('#' + dialogCloseID) || e.target.id === overlayBackdropID) {
          const e = document.querySelector('#' + modalID)
          e && e.remove()
        }
      },
      !0
    )
  }
}
class DBService {
  static PINNED_CHATS_KEY = 'pinnable-chatgpt-pinned-chats'
  static USER_AUTH_KEY = 'pinnable-chatgpt-user-auth'
  constructor() {}
  async getPinnedChats() {
    return (
      (await chrome.storage.sync.get(DBService.PINNED_CHATS_KEY))[
        DBService.PINNED_CHATS_KEY
      ] || []
    )
  }
  async getUserAuth() {
    return (
      (await chrome.storage.sync.get(DBService.USER_AUTH_KEY))[DBService.USER_AUTH_KEY] ||
      {}
    )
  }
  setPinnedChats(e) {
    const t = { [DBService.PINNED_CHATS_KEY]: e }
    chrome.storage.sync.set(t)
  }
  setUserAuth(e, t, n) {
    const i = { [DBService.USER_AUTH_KEY]: { email: e, tariff: t, signature: n } }
    chrome.storage.sync.set(i)
  }
  async isPinned(e) {
    return (await this.getPinnedChats()).some(t => t.id === e)
  }
  async pinChat(e, t) {
    const n = [...(await this.getPinnedChats()), { id: e, name: t }]
    this.setPinnedChats(n)
  }
  async unpinChat(e) {
    const t = (await this.getPinnedChats()).filter(t => t.id !== e)
    this.setPinnedChats(t)
  }
  async toggleChatPin(e, t) {
    const n = await this.isPinned(e)
    return await (n ? this.unpinChat(e) : this.pinChat(e, t))
  }
  setOnChangedCallback(e) {
    chrome.storage.sync.onChanged.addListener(e)
  }
}
class User {
  constructor() {
    ;(this.email = null), (this.tariff = null), (this.signature = null)
  }
  setAttributes(e, t, n) {
    ;(this.email = e), (this.tariff = t), (this.signature = n)
  }
}
const user = new User(),
  dbService = new DBService(),
  uiService = new UIService(dbService, user),
  runEverything = () => {
    uiService.init(),
      dbService.setOnChangedCallback(() => {
        uiService.updatePinnedChats(),
          setTimeout(() => uiService.updatePinnedChats(), 1e3),
          setTimeout(() => uiService.updatePinnedChats(), 4e3)
      })
    const e = () => {
      const e = document.getElementById(UIService.PREFIX + 'pinnedChats'),
        t = document.querySelector('.sticky'),
        n = document.querySelector('nav')?.querySelector('h2')
      !e && t && n && (uiService.attachToSidebar(), uiService.updateFreePaidUserStatus())
    }
    new MutationObserver(() => e()).observe(document.body, {
      childList: !0,
      subtree: !0,
    }),
      e(),
      uiService.bindPinUnpinCurrentChatButton(),
      (async () => {
        let e = await dbService.getUserAuth()
        e?.email &&
          e?.tariff &&
          e?.signature &&
          (user.setAttributes(e.email, e.tariff, e.signature),
          uiService.updateFreePaidUserStatus())
        const t = async e => {
          const t = atob(e),
            { email: n, tariff: i, signature: r } = JSON.parse(t),
            s = await (async function (e, t) {
              const n = new TextEncoder(),
                i = await window.crypto.subtle.importKey(
                  'raw',
                  n.encode(e),
                  { name: 'HMAC', hash: { name: 'SHA-256' } },
                  !1,
                  ['sign']
                ),
                r = await window.crypto.subtle.sign('HMAC', i, n.encode(t))
              return Array.from(new Uint8Array(r))
                .map(e => e.toString(16).padStart(2, '0'))
                .join('')
            })('xooc3seeFeeWahquaiPhu7phif9ohrei', n)
          if (n && i && r && s === r) return { email: n, tariff: i, signature: r }
        }
        if (
          ((e = await (async () => {
            var e = window.location.hash.split('=')
            if (e[0] && '#pinnable_chatgpt_auth' === e[0] && e.length > 1)
              return (
                window.history.replaceState(
                  {},
                  document.title,
                  window.location.pathname + window.location.search
                ),
                decodeURIComponent(e[1])
              )
            const t = await dbService.getUserAuth()
            return t?.email ? btoa(JSON.stringify(t)) : void 0
          })()),
          e)
        ) {
          const n = await t(e)
          if (n)
            user.setAttributes(n.email, n.tariff, n.signature),
              uiService.updateFreePaidUserStatus(),
              dbService.setUserAuth(n.email, n.tariff, n.signature)
        }
      })()
  }
function runEverythingAfterLastMutation() {
  let e
  const t = new MutationObserver(() => {
    clearTimeout(e),
      (e = setTimeout(() => {
        runEverything(), t.disconnect()
      }, 900))
  })
  t.observe(document.body, { childList: !0, subtree: !0 })
}
runEverythingAfterLastMutation()
let lastUrl = location.href
new MutationObserver(() => {
  location.href !== lastUrl &&
    ((lastUrl = location.href), runEverythingAfterLastMutation())
}).observe(document.body, { childList: !0, subtree: !0 })
