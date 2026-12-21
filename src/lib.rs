use wasm_bindgen::prelude::*;
use web_sys::{Document, Event};

struct Quote {
    text: &'static str,
    time: &'static str,
    label: &'static str,
}

struct Pattern {
    id: &'static str,
    num: &'static str,
    en: &'static str,
    title: &'static str,
    definition: &'static str,
    theme: &'static str,
    caption: &'static str,
    quotes: &'static [Quote],
}

struct Work {
    code: &'static str,
    num: &'static str,
    short: &'static str,
    kind: &'static str,
    headline: &'static str,
    desc: &'static str,
    points: &'static [&'static str],
    deliverables: &'static str,
    tools: &'static str,
    theme: &'static str,
    caption: &'static str,
}

const BOUNDARY: &str = "接到任务先确认需求、输入资料、输出格式和验收标准；不确定的地方先标出并确认，不把猜测当结果。交付时说明完成了什么、还有什么未解决。";

const EVIDENCE: &str = "原始转写混有本人、他人、影视/小说等外部音频，也可能存在自动识别错误。“某人”不代表已确认身份。以上摘录只说明记录中出现过这些文本，不单独证明真实说话人、完整语境或意图。";

const PATTERNS: &[Pattern] = &[
    Pattern {
        id: "attack",
        num: "01",
        en: "PERSONAL ATTACK",
        title: "人身攻击",
        definition: "把讨论对象从观点或行为，转成对人的贬低。",
        theme: "t-dark",
        caption: "记录中出现过的表达，不等于已核实的现场原话。",
        quotes: &[
            Quote {
                text: "“你这样上战场了，你连废物都不说，你是个炮灰”",
                time: "2026-12-18 19:37",
                label: "原始转写标注：某人",
            },
            Quote {
                text: "“你讲的都是些什么狗屎故事啊，那就是垃圾来了”",
                time: "2026-12-19 19:32",
                label: "原始转写标注：我（针对 AI 的表达）",
            },
        ],
    },
    Pattern {
        id: "status",
        num: "02",
        en: "GATEKEEPING",
        title: "否定资格",
        definition: "不回应观点本身，先质疑对方有没有资格发言。",
        theme: "t-olive",
        caption: "“某人”不代表已确认身份，讨论中引用的说法也不等于现场原话。",
        quotes: &[
            Quote {
                text: "“有咩资格讲我啊”",
                time: "2026-12-20 16:38",
                label: "原始转写标注：某人 · 粤语转写",
            },
            Quote {
                text: "“你没有资格说这种话。”",
                time: "2026-12-20",
                label: "讨论中被引用的典型说法，并非已核实的现场逐字原话",
            },
        ],
    },
    Pattern {
        id: "challenge",
        num: "03",
        en: "PROVOCATION",
        title: "激将法",
        definition: "用胆量、面子或挑衅施压，诱导对方按对方的节奏行动。",
        theme: "t-sand",
        caption: "保留转写原貌与识别误差，不把“某人”擅自对应到真实人物。",
        quotes: &[
            Quote {
                text: "“你敢不敢賣佛吉呢”",
                time: "2026-12-02 14:15",
                label: "原始转写标注：某人",
            },
            Quote {
                text: "“你不敢别玩了”",
                time: "2026-12-03 22:34",
                label: "原始转写标注：某人",
            },
            Quote {
                text: "“你不要对我又激将反,你嫉妒的话,可以直接说。”",
                time: "2026-12-07 10:26",
                label: "原始转写标注：某人",
            },
        ],
    },
];

const WORKS: &[Work] = &[
    Work {
        code: "A01",
        num: "01",
        short: "生产跟单",
        kind: "生产跟单 · 订单执行",
        headline: "让订单从信息变成可跟进的生产任务。",
        desc: "客户订单信息核对、包装产品规格沟通、开单录入、生产进度跟进、销售台账维护，以及生产记录整理。",
        points: &[
            "整理订单信息与产品规格",
            "使用 Excel / ERP 维护订单与进度记录",
            "跟进生产节点，发现信息缺口及时确认",
            "整理可追踪的订单台账与进度表",
        ],
        deliverables: "订单台账、生产进度跟踪表、规格核对清单、异常待确认记录",
        tools: "EXCEL / ERP / 订单沟通",
        theme: "t-dark",
        caption: "以真实接触过的工作流程整理 · 不虚构客户案例或业绩数字。",
    },
    Work {
        code: "A02",
        num: "02",
        short: "印前检查",
        kind: "印前检查 · 包装印刷流程",
        headline: "在文件进入生产前，先把关键项目核对清楚。",
        desc: "接触过 UV / 普通印刷流程、CTP 管理与印前文件检查。按流程核对文件和工艺信息；不代替设计师审内容，也不代替机长判断上机颜色。",
        points: &[
            "核对文件尺寸、出血、咬口与版面方向",
            "检查黑字是否转曲、专色与白墨设置",
            "留意反印等工艺要求，异常项反馈确认",
            "按确认结果录入开工单、跟进流转",
        ],
        deliverables: "印前核对清单、待确认问题列表、工单信息",
        tools: "CTP / 印前核对 / 工单",
        theme: "t-cream",
        caption: "按流程核对并标注异常，不代替专业岗位做判断。",
    },
    Work {
        code: "A03",
        num: "03",
        short: "桌面与系统支持",
        kind: "桌面与系统支持 · 技术处理",
        headline: "把设备、软件和运行环境的问题拆开排查。",
        desc: "实际接触过电脑、打印机、摄像设备等故障处理，以及 Linux 环境、虚拟机、软件部署联调和基础运维支持。",
        points: &[
            "电脑、打印机及常见设备问题排查",
            "Linux（CentOS / Ubuntu）环境初始化",
            "VMware 虚拟化环境与 Shell 基础操作",
            "业务软件部署、联调与售后问题跟进",
        ],
        deliverables: "故障排查记录、环境配置记录、部署步骤说明、问题处理清单",
        tools: "LINUX / VMWARE / SHELL",
        theme: "t-olive",
        caption: "交付时说明完成了什么、还有什么未解决。",
    },
    Work {
        code: "A04",
        num: "04",
        short: "图像处理",
        kind: "图像处理 · 设计辅助",
        headline: "围绕明确需求，完成图像与版面处理。",
        desc: "使用过 Photoshop、Illustrator、CorelDRAW，能够配合具体需求进行图片处理、基础图形编辑和印前相关文件整理。",
        points: &[
            "图片基础修整与素材处理",
            "Illustrator / CorelDRAW 图形与版面编辑",
            "按输出要求整理文件、尺寸与格式",
        ],
        deliverables: "处理后的图片、可编辑源文件、输出文件与整理说明",
        tools: "PHOTOSHOP / ILLUSTRATOR / CORELDRAW",
        theme: "t-sand",
        caption: "围绕明确需求处理图像与版面，按输出规范整理文件。",
    },
];

fn document() -> Option<Document> {
    web_sys::window()?.document()
}

fn topbar_rail() -> String {
    r##"
<header class="topbar" id="topbar">
  <div class="brand"><span class="brand-mark">A.</span><span class="brand-sub">PERSONAL / WORK PORTFOLIO</span></div>
  <div class="top-spacer"></div>
  <div class="mem-status" id="memStatus" title="自动把当前画面和状态保存在本机"><span class="mem-dot"></span><span>自动记忆</span></div>
  <span class="counter" id="counter">01 / 10</span>
  <button class="top-btn" type="button" data-open-menu aria-label="打开内容目录">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>目录</span>
  </button>
  <div class="top-progress"><span id="progressFill"></span></div>
</header>

<aside class="rail" id="rail" aria-label="当前画面操作">
  <button class="rail-btn" type="button" id="likeBtn" aria-pressed="false" aria-label="点赞当前画面">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 5.6a5.3 5.3 0 0 0-7.5 0L12 6.9l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-7.9a5.3 5.3 0 0 0 0-7.5Z"/></svg><span>赞</span>
  </button>
  <button class="rail-btn" type="button" id="saveBtn" aria-pressed="false" aria-label="收藏当前画面">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4Z"/></svg><span>收藏</span>
  </button>
  <div class="rail-divider"></div>
  <button class="rail-btn" type="button" id="shareBtn" aria-label="复制当前画面链接">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 4.9"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.4 2.4a5 5 0 0 0 7.1 7.1L13 19.1"/></svg><span>分享</span>
  </button>
  <button class="rail-btn" type="button" id="menuBtn2" aria-label="打开内容目录">
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg><span>目录</span>
  </button>
</aside>

<div class="disc" aria-hidden="true"><span>A.</span></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<div class="sheet-backdrop" id="sheetBackdrop"></div>
<section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="sheetTitle">
  <header class="sheet-head">
    <div>
      <div class="sheet-kicker" id="sheetKicker"></div>
      <h2 id="sheetTitle"></h2>
    </div>
    <button class="sheet-close" type="button" id="sheetClose" aria-label="关闭">✕</button>
  </header>
  <div class="sheet-body" id="sheetBody"></div>
  <footer class="sheet-foot">
    <span class="hint">点击空白处或按 Esc 返回</span>
    <button class="sheet-footer-btn" type="button" id="sheetBack">← 返回继续浏览</button>
  </footer>
</section>
"##
    .to_string()
}

fn cover_slide() -> String {
    r##"
<section class="slide t-cream cover" data-slide="0" data-id="cover" data-title="封面 · 日常对话档案" data-kicker="00 / FIELD NOTES">
  <div class="watermark" aria-hidden="true">21</div>
  <div class="slide-inner">
    <div class="rec-pill anim" style="--d:0"><span class="rec-dot"></span>FIELD NOTES · 2026.12.01 — 12.21</div>
    <h1 class="anim" style="--d:1">先看清楚<br><em>话是怎么说的。</em></h1>
    <p class="cover-intro anim" style="--d:2">这份个人档案先整理三类容易让沟通偏离事情本身的表达，再展示我能实际承接、处理并交付的工作。</p>
    <div class="hero-meta anim" style="--d:3">
      <span>01 / 人身攻击</span><span>02 / 否定资格</span><span>03 / 激将法</span><span>04 / 能力与交付</span>
    </div>
    <div class="cover-actions anim" style="--d:4">
      <button class="btn primary" type="button" id="startBtn">上滑开始 <span aria-hidden="true">↓</span></button>
      <button class="btn ghost" type="button" data-open-menu>查看目录</button>
    </div>
    <div class="swipe-hint anim" style="--d:5"><span class="arrow" aria-hidden="true">↓</span>上下滑动 · 双击点赞 · 左右切换样本</div>
  </div>
  <div class="slide-caption"><b>@daily.archive</b><span>21 天日常对话档案 · 把碎片表达整理成可以反复查看的记录</span></div>
</section>
"##
    .to_string()
}

fn pattern_slide(index: usize, p: &Pattern) -> String {
    let mut cards = String::new();
    for (qi, q) in p.quotes.iter().enumerate() {
        let active = if qi == 0 { " active" } else { "" };
        cards.push_str(&format!(
            r##"<article class="quote-card{active}" data-q="{qi}"><blockquote>{text}</blockquote><footer><span class="q-time">{time}</span><span class="q-tag">{label}</span></footer></article>"##,
            active = active,
            qi = qi,
            text = q.text,
            time = q.time,
            label = q.label
        ));
    }

    let mut dots = String::new();
    for qi in 0..p.quotes.len() {
        let active = if qi == 0 { " active" } else { "" };
        dots.push_str(&format!(
            r##"<button class="q-dot{active}" type="button" data-q-dot="{qi}" aria-label="查看样本 {n}"></button>"##,
            active = active,
            qi = qi,
            n = qi + 1
        ));
    }

    format!(
        r##"<section class="slide {theme} pattern" data-slide="{index}" data-id="{id}" data-title="{num} {title}" data-kicker="{num} / {en}">
  <div class="watermark" aria-hidden="true">{num}</div>
  <div class="slide-inner">
    <div class="pattern-top">
      <div class="anim" style="--d:0">
        <div class="kicker">{num} / {en}</div>
        <h2 class="pattern-title">{title}</h2>
      </div>
      <p class="pattern-def anim" style="--d:1">{definition}</p>
    </div>
    <div class="quote-deck anim" style="--d:2" data-deck="{id}" aria-live="polite">{cards}</div>
    <div class="deck-bar anim" style="--d:3">
      <div class="q-dots" role="tablist" aria-label="切换话语样本">{dots}</div>
      <div class="q-info">样本 <span class="q-cur">1</span> / <span class="q-total">{total}</span></div>
      <div class="q-btns">
        <button class="q-btn" type="button" data-q-prev aria-label="上一个样本">←</button>
        <button class="q-btn" type="button" data-q-next aria-label="下一个样本">→</button>
      </div>
    </div>
    <p class="evidence-note anim" style="--d:4"><b>阅读边界</b>{evidence}</p>
  </div>
  <div class="slide-caption"><b>@daily.archive</b><span>{caption}</span></div>
</section>"##,
        theme = p.theme,
        index = index,
        id = p.id,
        num = p.num,
        title = p.title,
        en = p.en,
        definition = p.definition,
        cards = cards,
        dots = dots,
        total = p.quotes.len(),
        evidence = EVIDENCE,
        caption = p.caption
    )
}

fn work_slide(index: usize, w: &Work) -> String {
    let mut points = String::new();
    for point in w.points {
        points.push_str(&format!(r##"<div class="work-point">{point}</div>"##, point = point));
    }

    format!(
        r##"<section class="slide {theme} work" data-slide="{index}" data-id="work-{code}" data-title="A/{num} {short}" data-kicker="{code} · {kind}">
  <div class="watermark" aria-hidden="true">{num}</div>
  <div class="slide-inner">
    <div class="work-grid">
      <div class="work-copy">
        <div class="kicker anim" style="--d:0">A / {num} · {kind}</div>
        <h2 class="work-title anim" style="--d:1">{headline}</h2>
        <p class="work-desc anim" style="--d:2">{desc}</p>
        <div class="work-points anim" style="--d:3">{points}</div>
        <button class="detail-btn anim" style="--d:4" type="button" data-work="{code}">展开能力详情 <span aria-hidden="true">↗</span></button>
      </div>
      <div class="work-aside anim" style="--d:3">
        <div class="info-card"><span>常用工具</span><b>{tools}</b></div>
        <div class="info-card"><span>可交付物</span><b>{deliverables}</b></div>
      </div>
    </div>
  </div>
  <div class="slide-caption"><b>@daily.archive</b><span>{caption}</span></div>
</section>"##,
        theme = w.theme,
        index = index,
        code = w.code,
        num = w.num,
        short = w.short,
        kind = w.kind,
        headline = w.headline,
        desc = w.desc,
        points = points,
        tools = w.tools,
        deliverables = w.deliverables,
        caption = w.caption
    )
}

fn how_slide(index: usize) -> String {
    format!(
        r##"<section class="slide t-lime how" data-slide="{index}" data-id="how" data-title="05 交付边界" data-kicker="05 / HOW I WORK">
  <div class="watermark" aria-hidden="true">05</div>
  <div class="slide-inner">
    <div class="kicker anim" style="--d:0">05 / HOW I WORK</div>
    <h2 class="section-h2 anim" style="--d:1">先确认，<em>再交付。</em></h2>
    <p class="work-desc anim" style="--d:2;color:var(--s-ink)">{boundary}</p>
    <div class="principles anim" style="--d:3">
      <div class="principle"><b>01</b><span>先确认需求、输入资料、输出格式和验收标准</span></div>
      <div class="principle"><b>02</b><span>不确定的地方先标出并确认，不把猜测当结果</span></div>
      <div class="principle"><b>03</b><span>交付时说明完成了什么、还有什么未解决</span></div>
    </div>
    <div class="flow anim" style="--d:4"><span>需求确认</span><i>→</i><span>执行处理</span><i>→</i><span>结果交付</span><i>→</i><span>问题说明</span></div>
  </div>
  <div class="slide-caption"><b>@daily.archive</b><span>我对交付边界的理解 · 不夸大能力，不虚构结果</span></div>
</section>"##,
        index = index,
        boundary = BOUNDARY
    )
}

fn closing_slide(index: usize) -> String {
    format!(
        r##"<section class="slide t-ink closing" data-slide="{index}" data-id="contact" data-title="06 联系与合作" data-kicker="06 / WORK WITH ME">
  <div class="watermark" aria-hidden="true">↗</div>
  <div class="slide-inner">
    <div class="kicker anim" style="--d:0">06 / WORK WITH ME</div>
    <h2 class="anim" style="--d:1">从一件明确的事<br><em>开始。</em></h2>
    <p class="closing-desc anim" style="--d:2">适合从订单资料整理、生产跟进、印前基础核对、设备与软件问题排查、图片处理等具体任务开始合作。先讲清楚要解决什么，再确认交付标准。</p>
    <div class="closing-actions anim" style="--d:3">
      <a class="btn primary" href="reports/21%E5%A4%A9%E6%97%A5%E5%B8%B8%E5%AF%B9%E8%AF%9D%E8%A7%82%E5%AF%9F%E6%8A%A5%E5%91%8A.md" target="_blank" rel="noopener">查看 21 天完整观察报告 ↗</a>
      <button class="btn ghost" type="button" id="shareBtn2">复制本页链接</button>
      <button class="btn ghost" type="button" id="topBtn">回到开头 ↑</button>
    </div>
    <p class="closing-note anim" style="--d:4">以真实经历为基础 · 不虚构项目与业绩 · 完整报告保留原始来源与归因说明</p>
  </div>
  <div class="slide-caption"><b>@daily.archive</b><span>工作方式：需求确认 → 执行处理 → 结果交付 → 问题说明</span></div>
</section>"##,
        index = index
    )
}

fn detail_template(w: &Work) -> String {
    let mut items = String::new();
    for point in w.points {
        items.push_str(&format!(r##"<li>{point}</li>"##, point = point));
    }

    format!(
        r##"<template id="detail-{code}" data-kicker="A / {num} · {kind}" data-title="{headline}">
  <p>{desc}</p>
  <h3>具体工作内容</h3>
  <ul class="detail-list">{items}</ul>
  <div class="detail-grid">
    <div class="detail-box"><span>可交付物</span><b>{deliverables}</b></div>
    <div class="detail-box"><span>常用工具</span><b>{tools}</b></div>
  </div>
  <p class="detail-note"><b>交付边界：</b>{boundary}</p>
</template>"##,
        code = w.code,
        num = w.num,
        kind = w.kind,
        headline = w.headline,
        desc = w.desc,
        items = items,
        deliverables = w.deliverables,
        tools = w.tools,
        boundary = BOUNDARY
    )
}

fn build_app() -> String {
    let mut html = String::new();
    html.push_str(&topbar_rail());
    html.push_str(r##"<div class="feed" id="feed" aria-label="个人工作档案画面流">"##);
    html.push_str(&cover_slide());

    for (i, pattern) in PATTERNS.iter().enumerate() {
        html.push_str(&pattern_slide(i + 1, pattern));
    }

    for (i, work) in WORKS.iter().enumerate() {
        html.push_str(&work_slide(4 + i, work));
    }

    html.push_str(&how_slide(8));
    html.push_str(&closing_slide(9));
    html.push_str(r##"</div>"##);

    for work in WORKS {
        html.push_str(&detail_template(work));
    }

    html
}

#[wasm_bindgen(start)]
pub fn start() {
    let Some(doc) = document() else { return; };
    let Some(root) = doc.get_element_by_id("app") else { return; };
    root.set_inner_html(&build_app());
    if let Ok(event) = Event::new("portfolio:rendered") {
        let _ = root.dispatch_event(&event);
    }
}
