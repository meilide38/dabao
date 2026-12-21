use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{Document, Element, Event};

fn document() -> Document {
    web_sys::window().expect("window").document().expect("document")
}

fn render() {
    let doc = document();
    let Some(root) = doc.get_element_by_id("app") else { return; };
    root.set_inner_html(r##"
<header class="topbar"><a class="brand" href="#top"><span class="brand-mark">A.</span><span>PERSONAL / WORK PORTFOLIO</span></a><nav><a href="#language">语言样本</a><a href="#delivery">交付能力</a><a href="#contact">合作方式</a></nav></header>
<main id="top">
<section class="hero wrap">
  <div class="eyebrow">FIELD NOTES · 2026.12.01 — 12.21</div>
  <h1>先看清楚<br><em>话是怎么说的。</em></h1>
  <p class="intro">这份个人档案先整理三类容易让沟通偏离事情本身的表达，再展示我能实际承接、处理并交付的工作。</p>
  <div class="hero-meta"><span>01 / 人身攻击</span><span>02 / 否定资格</span><span>03 / 激将法</span><span>04 / 能力与交付</span></div>
</section>

<section class="language wrap" id="language">
  <div class="section-label"><span>01 — 03</span><span>THREE LANGUAGE PATTERNS</span></div>
  <h2>三类话语，<br><em>三种偏离问题的方式。</em></h2>
  <p class="section-intro">判断一句话，不只看语气，也看它把讨论带向哪里：攻击一个人、取消一个人的发言资格，还是用挑衅推动对方行动。</p>
  <div class="filter-row" role="group" aria-label="筛选话语类别">
    <button class="filter active" data-filter="all">全部样本</button>
    <button class="filter" data-filter="attack">01 人身攻击</button>
    <button class="filter" data-filter="status">02 否定资格</button>
    <button class="filter" data-filter="challenge">03 激将法</button>
  </div>
  <div class="quote-grid">
    <article class="quote-card" data-kind="attack"><div class="quote-top"><span>01 / PERSONAL ATTACK</span><b>人身攻击</b></div><blockquote>“你这样上战场了，你连废物都不说，你是个炮灰”</blockquote><footer>2026-12-18 19:37 · 原始转写标注：某人</footer></article>
    <article class="quote-card" data-kind="attack"><div class="quote-top"><span>01 / PERSONAL ATTACK</span><b>人身攻击</b></div><blockquote>“你讲的都是些什么狗屎故事啊，那就是垃圾来了”</blockquote><footer>2026-12-19 19:32 · 原始转写标注：我（针对 AI 的表达）</footer></article>
    <article class="quote-card" data-kind="status"><div class="quote-top"><span>02 / GATEKEEPING</span><b>否定资格</b></div><blockquote>“有咩资格讲我啊”</blockquote><footer>2026-12-20 16:38 · 原始转写标注：某人 · 粤语转写</footer></article>
    <article class="quote-card" data-kind="status"><div class="quote-top"><span>02 / GATEKEEPING</span><b>否定资格</b></div><blockquote>“你没有资格说这种话。”</blockquote><footer>2026-12-20 · 讨论中被引用的典型说法，并非已核实的现场逐字原话</footer></article>
    <article class="quote-card" data-kind="challenge"><div class="quote-top"><span>03 / PROVOCATION</span><b>激将法</b></div><blockquote>“你敢不敢賣佛吉呢”</blockquote><footer>2026-12-02 14:15 · 原始转写标注：某人</footer></article>
    <article class="quote-card" data-kind="challenge"><div class="quote-top"><span>03 / PROVOCATION</span><b>激将法</b></div><blockquote>“你不敢别玩了”</blockquote><footer>2026-12-03 22:34 · 原始转写标注：某人</footer></article>
    <article class="quote-card" data-kind="challenge"><div class="quote-top"><span>03 / PROVOCATION</span><b>激将法</b></div><blockquote>“你不要对我又激将反,你嫉妒的话,可以直接说。”</blockquote><footer>2026-12-07 10:26 · 原始转写标注：某人</footer></article>
  </div>
  <aside class="evidence"><strong>阅读边界</strong><p>原始转写混有本人、他人、影视/小说等外部音频，也可能存在自动识别错误。“某人”不代表已确认身份。以上摘录只说明记录中出现过这些文本，不单独证明真实说话人、完整语境或意图。</p></aside>
  <div class="distinction"><div><b>人身攻击</b><span>把讨论对象从观点或行为，转成对人的贬低。</span></div><div><b>否定资格</b><span>不回应观点本身，先质疑对方有没有资格发言。</span></div><div><b>激将法</b><span>用胆量、面子或挑衅施压，诱导对方按对方的节奏行动。</span></div></div>
</section>

<section class="delivery" id="delivery"><div class="wrap">
  <div class="section-label"><span>04</span><span>WHAT I CAN DELIVER</span></div>
  <h2>不只说会什么，<br><em>把能交付的事情摆出来。</em></h2>
  <p class="section-intro">以下按实际接触过的工作流程整理。重点是具体任务、交付物和能力边界，不虚构客户案例、业绩数字或项目成果。</p>
  <div class="work-list">
    <article class="work"><div class="work-index">A / 01</div><div class="work-main"><div class="work-type">生产跟单 · 订单执行</div><h3>让订单从信息变成可跟进的生产任务。</h3><p>客户订单信息核对、包装产品规格沟通、开单录入、生产进度跟进、销售台账维护，以及生产记录整理。</p><ul><li>整理订单信息与产品规格</li><li>使用 Excel / ERP 维护订单与进度记录</li><li>跟进生产节点，发现信息缺口及时确认</li><li>整理可追踪的订单台账与进度表</li></ul><div class="deliverable"><b>可交付物</b><span>订单台账、生产进度跟踪表、规格核对清单、异常待确认记录</span></div></div><div class="work-tools">EXCEL<br>ERP<br>订单沟通</div></article>
    <article class="work"><div class="work-index">A / 02</div><div class="work-main"><div class="work-type">印前检查 · 包装印刷流程</div><h3>在文件进入生产前，先把关键项目核对清楚。</h3><p>接触过 UV / 普通印刷流程、CTP 管理与印前文件检查。按流程核对文件和工艺信息；不代替设计师审内容，也不代替机长判断上机颜色。</p><ul><li>核对文件尺寸、出血、咬口与版面方向</li><li>检查黑字是否转曲、专色与白墨设置</li><li>留意反印等工艺要求，异常项反馈确认</li><li>按确认结果录入开工单、跟进流转</li></ul><div class="deliverable"><b>可交付物</b><span>印前核对清单、待确认问题列表、工单信息</span></div></div><div class="work-tools">CTP<br>印前核对<br>工单</div></article>
    <article class="work"><div class="work-index">A / 03</div><div class="work-main"><div class="work-type">桌面与系统支持 · 技术处理</div><h3>把设备、软件和运行环境的问题拆开排查。</h3><p>实际接触过电脑、打印机、摄像设备等故障处理，以及 Linux 环境、虚拟机、软件部署联调和基础运维支持。</p><ul><li>电脑、打印机及常见设备问题排查</li><li>Linux（CentOS / Ubuntu）环境初始化</li><li>VMware 虚拟化环境与 Shell 基础操作</li><li>业务软件部署、联调与售后问题跟进</li></ul><div class="deliverable"><b>可交付物</b><span>故障排查记录、环境配置记录、部署步骤说明、问题处理清单</span></div></div><div class="work-tools">LINUX<br>VMWARE<br>SHELL</div></article>
    <article class="work"><div class="work-index">A / 04</div><div class="work-main"><div class="work-type">图像处理 · 设计辅助</div><h3>围绕明确需求，完成图像与版面处理。</h3><p>使用过 Photoshop、Illustrator、CorelDRAW，能够配合具体需求进行图片处理、基础图形编辑和印前相关文件整理。</p><ul><li>图片基础修整与素材处理</li><li>Illustrator / CorelDRAW 图形与版面编辑</li><li>按输出要求整理文件、尺寸与格式</li></ul><div class="deliverable"><b>可交付物</b><span>处理后的图片、可编辑源文件、输出文件与整理说明</span></div></div><div class="work-tools">PHOTOSHOP<br>ILLUSTRATOR<br>CORELDRAW</div></article>
  </div>
  <div class="boundary"><b>我对交付边界的理解</b><p>接到任务先确认需求、输入资料、输出格式和验收标准；不确定的地方先标出并确认，不把猜测当结果。交付时说明完成了什么、还有什么未解决。</p></div>
</div></section>

<section class="contact wrap" id="contact"><div class="section-label"><span>05</span><span>WORK WITH ME</span></div><h2>从一件明确的事开始。</h2><p>适合从订单资料整理、生产跟进、印前基础核对、设备与软件问题排查、图片处理等具体任务开始合作。先讲清楚要解决什么，再确认交付标准。</p><div class="contact-note"><span>工作方式</span><b>需求确认 → 执行处理 → 结果交付 → 问题说明</b></div><a class="report-link" href="reports/21%E5%A4%A9%E6%97%A5%E5%B8%B8%E5%AF%B9%E8%AF%9D%E8%A7%82%E5%AF%9F%E6%8A%A5%E5%91%8A.md">查看 21 天完整观察报告 ↗</a></section>
</main>
<footer class="footer"><span>PERSONAL WORK PORTFOLIO / 2026</span><span>以真实经历为基础 · 不虚构项目与业绩</span></footer>
"##);
}

fn install_filters() {
    let doc = document();
    let Ok(buttons) = doc.query_selector_all(".filter") else { return; };
    for i in 0..buttons.length() {
        let Some(button) = buttons.item(i) else { continue; };
        let Ok(button) = button.dyn_into::<Element>() else { continue; };
        let filter = button.get_attribute("data-filter").unwrap_or_else(|| "all".into());
        let doc_for_click = doc.clone();
        let button_for_click = button.clone();
        let callback = Closure::<dyn FnMut(Event)>::new(move |_event: Event| {
            let Ok(all_buttons) = doc_for_click.query_selector_all(".filter") else { return; };
            for j in 0..all_buttons.length() {
                if let Some(item) = all_buttons.item(j).and_then(|n| n.dyn_into::<Element>().ok()) {
                    let active = item.get_attribute("data-filter").as_deref() == Some(filter.as_str());
                    let _ = item.set_attribute("class", if active { "filter active" } else { "filter" });
                }
            }
            let Ok(cards) = doc_for_click.query_selector_all(".quote-card") else { return; };
            for j in 0..cards.length() {
                if let Some(card) = cards.item(j).and_then(|n| n.dyn_into::<Element>().ok()) {
                    let kind = card.get_attribute("data-kind").unwrap_or_default();
                    let show = filter == "all" || filter == kind;
                    let _ = card.set_attribute("hidden", if show { "" } else { "true" });
                    if show { let _ = card.remove_attribute("hidden"); }
                }
            }
            let _ = button_for_click.set_attribute("aria-pressed", "true");
        });
        let _ = button.add_event_listener_with_callback("click", callback.as_ref().unchecked_ref());
        callback.forget();
    }
}

#[wasm_bindgen(start)]
pub fn start() {
    render();
    install_filters();
}
