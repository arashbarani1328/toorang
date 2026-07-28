# -*- coding: utf-8 -*-
"""Generate pesticide catalog page + detail pages."""
from pathlib import Path
import json
import html as H

ROOT = Path(__file__).resolve().parent.parent
PEST_DIR = ROOT / "pesticides"
PEST_DIR.mkdir(exist_ok=True)

ITEMS = [
  # Insecticides
  dict(id="emamectin-benzoate", cat="insecticide", catFa="حشره‌کش", name="امامکتین بنزوات", en="Emamectin benzoate",
       use="حشره‌کش قوی برای لارو پروانه‌ها و کرم‌ها؛ در انار برای مدیریت کرم گلوگاه و لاروهای برگ‌خوار در پیک پرواز یا تخم‌ریزی طبق پایش محلی کاربرد دارد.",
       tips=["روی لاروهای جوان اثر بهتر دارد.", "دوره کارنس تا برداشت را دقیقاً رعایت کنید.", "از مصرف بی‌رویه برای جلوگیری از مقاومت بپرهیزید."]),
  dict(id="spinosad", cat="insecticide", catFa="حشره‌کش", name="اسپینوساد", en="Spinosad",
       use="حشره‌کش با منشأ میکروبی برای تریپس، مینوز و برخی لاروها؛ در برنامه IPM باغ انار گزینه مناسب‌تری نسبت به سموم خیلی پهن‌طیف است.",
       tips=["در ساعات خنک سمپاشی کنید.", "برای زنبور عسل خطر دارد؛ در گل‌دهی احتیاط کنید.", "پوشش یکنواخت برگ و تاج میوه مهم است."]),
  dict(id="chlorantraniliprole", cat="insecticide", catFa="حشره‌کش", name="کلرانترانیلیپرول", en="Chlorantraniliprole",
       use="حشره‌کش از گروه دی‌آمیدها؛ مؤثر روی لارو بال‌پولکداران. در انار برای کنترل لارو کرم گلوگاه در زمان مناسب پایش مفید است.",
       tips=["زمان مصرف را با پیک تخم‌ریزی و لارو هماهنگ کنید.", "با سموم مشابه پشت‌سرهم مصرف نکنید.", "برچسب و دز رسمی را مبنا قرار دهید."]),
  dict(id="lambda-cyhalothrin", cat="insecticide", catFa="حشره‌کش", name="لامبدا سای‌هالوترین", en="Lambda-cyhalothrin",
       use="حشره‌کش تماسی-گوارشی پایرتروئیدی با طیف نسبتاً وسیع. در انار فقط در آلودگی مشخص و با رعایت کارنس استفاده شود.",
       tips=["روی دشمنان طبیعی اثر منفی دارد.", "در گرمای شدید سمپاشی نکنید.", "نزدیک برداشت مصرف نکنید."]),
  dict(id="cypermethrin", cat="insecticide", catFa="حشره‌کش", name="سایپرمترین", en="Cypermethrin",
       use="حشره‌کش پایرتروئیدی تماسی برای شته، زنجرک و برخی لاروها. در باغ انار به‌عنوان گزینه اضطراری در طغیان، نه برنامه ثابت سالانه.",
       tips=["مصرف مکرر مقاومت ایجاد می‌کند.", "دوره کارنس را جدی بگیرید.", "از مصرف تقویمی بدون پایش بپرهیزید."]),
  dict(id="deltamethrin", cat="insecticide", catFa="حشره‌کش", name="دلتامترین", en="Deltamethrin",
       use="پایرتروئید قوی تماسی برای حشرات بالغ و برخی لاروها. در انار برای کنترل سریع طغیان‌های موضعی با توصیه گیاه‌پزشک.",
       tips=["طیف وسیع برابر آسیب به حشرات مفید است.", "در گل‌دهی و حضور زنبور محدود کنید.", "دز بیش از برچسب ممنوع است."]),
  dict(id="imidacloprid", cat="insecticide", catFa="حشره‌کش", name="ایمیداکلوپرید", en="Imidacloprid",
       use="نئونیکوتینوئید سیستمیک برای شته، شپشک و برخی مکندهها. در نهال و درختان انار برای مکندههای سخت‌کنترل در صورت نیاز.",
       tips=["برای زنبورها پرخطر است؛ در گل‌دهی مصرف نکنید.", "آبیاری یا محلول‌پاشی طبق برچسب.", "مقاومت شته در برخی مناطق گزارش شده است."]),
  dict(id="acetamiprid", cat="insecticide", catFa="حشره‌کش", name="استامی‌پرید", en="Acetamiprid",
       use="نئونیکوتینوئید برای شته، سفیدبالک و برخی مکندهها با نفوذ خوب در بافت گیاه. در انار برای شته بهاره و جمعیت مکنده.",
       tips=["دوره کارنس را رعایت کنید.", "بدون پایش مصرف نکنید.", "با روش‌های کم‌خطرتر در آلودگی خفیف شروع کنید."]),
  dict(id="thiamethoxam", cat="insecticide", catFa="حشره‌کش", name="تیامتوکسام", en="Thiamethoxam",
       use="نئونیکوتینوئید سیستمیک برای مکندهها. در انار بیشتر برای نهال یا آلودگی شدید مکنده با احتیاط زیست‌محیطی.",
       tips=["خطر برای گرده‌افشان‌ها بالاست.", "جایگزین‌های کم‌خطرتر را اول بررسی کنید.", "دز و روش فقط طبق برچسب."]),
  dict(id="spirotetramat", cat="insecticide", catFa="حشره‌کش", name="اسپیروتترامات", en="Spirotetramat",
       use="حشره‌کش سیستمیک دوطرفه برای شپشک، شته و برخی مکندهها در مراحل نابالغ. در انار برای شپشک و مکندههای پنهان در تاج مفید است.",
       tips=["روی حشرات بالغ اثر کمتر دارد.", "چند روز تا اثر کامل زمان می‌برد.", "با روغن‌ها فاصله مصرف را رعایت کنید."]),
  dict(id="abamectin", cat="insecticide", catFa="حشره‌کش / کنه‌کش", name="آباکمتین", en="Abamectin",
       use="آورمکتین با اثر روی کنه تارتن، مینوز و برخی لاروها. در انار برای کنه تابستانه و لاروهای حساس کاربرد دوگانه دارد.",
       tips=["پوشش زیربرگ برای کنه ضروری است.", "در گرمای خیلی بالا احتیاط کنید.", "با کنه‌کش‌های دیگر تناوب کنید."]),
  # Fungicides
  dict(id="mancozeb", cat="fungicide", catFa="قارچ‌کش", name="مانکوزب", en="Mancozeb",
       use="قارچ‌کش تماسی محافظتی؛ پیشگیری از بیماری‌های برگی و میوه‌ای. در انار برای پیشگیری لکه‌ها و آلودگی‌های قارچی سطحی.",
       tips=["قبل از آلودگی یا ابتدای علائم.", "پوشش کامل برگ لازم است.", "تکرار پس از باران شدید طبق برچسب."]),
  dict(id="copper-oxychloride", cat="fungicide", catFa="قارچ‌کش", name="اکسی‌کلرور مس", en="Copper oxychloride",
       use="قارچ‌کش و باکتری‌کش مسی تماسی؛ پایه سمپاشی زمستانه. در انار همراه روغن ولک در بهمن تا اسفند رایج است.",
       link="../products/copper.html",
       tips=["دز زمستانه با رویشی متفاوت است.", "از گیاه‌سوزی در بافت نرم بپرهیزید.", "ابزار هرس را می‌توان ضدعفونی کرد."]),
  dict(id="carbendazim", cat="fungicide", catFa="قارچ‌کش", name="کاربندازیم", en="Carbendazim",
       use="قارچ‌کش سیستمیک برای پوسیدگی‌ها و برخی بیماری‌های بافتی. در انار برای بیماری‌های قارچی شاخه یا میوه در صورت تشخیص.",
       tips=["مقاومت قارچ‌ها شایع است؛ تناوب کنید.", "فقط با تشخیص درست بیماری.", "مجوز و محدودیت محلی را چک کنید."]),
  dict(id="propiconazole", cat="fungicide", catFa="قارچ‌کش", name="پروپیکونازول", en="Propiconazole",
       use="قارچ‌کش تریازولی سیستمیک برای سفیدک و بیماری‌های برگی. در انار هنگام فشار بیماری‌های قارچی در شرایط مرطوب.",
       tips=["پیشگیرانه یا ابتدای بیماری.", "تناوب برای مدیریت مقاومت.", "در گرمای شدید محلول‌پاشی نکنید."]),
  dict(id="azoxystrobin", cat="fungicide", catFa="قارچ‌کش", name="آزوکسی‌استروبین", en="Azoxystrobin",
       use="قارچ‌کش استروبیلورین با طیف وسیع. برای لکه و بیماری‌های برگی یا میوه‌ای انار در برنامه تناوبی.",
       tips=["حداکثر تعداد سمپاشی فصل را رعایت کنید.", "با گروه‌های دیگر تناوب کنید.", "برچسب محصول تجاری را بخوانید."]),
  dict(id="thiophanate-methyl", cat="fungicide", catFa="قارچ‌کش", name="تیوفانات متیل", en="Thiophanate-methyl",
       use="قارچ‌کش سیستمیک برای پوسیدگی و بیماری‌های قارچی. در انار برای حفاظت زخم هرس و آلودگی‌های بافتی در صورت توصیه.",
       tips=["روی زخم هرس تازه با احتیاط.", "مقاومت متقاطع با کاربندازیم ممکن است.", "بدون نیاز مصرف نکنید."]),
  dict(id="fosetyl-al", cat="fungicide", catFa="قارچ‌کش", name="فوزتیل آلومینیوم", en="Fosetyl-Al",
       use="قارچ‌کش سیستمیک برای بیماری‌های ریشه و طوقه و تقویت دفاع گیاه. در انار برای پوسیدگی طوقه در خاک‌های مرطوب با تشخیص.",
       tips=["زهکشی خاک را همزمان اصلاح کنید.", "آبیاری غرقابی مداوم را کم کنید.", "دز طبق برچسب."]),
  # Acaricides
  dict(id="hexythiazox", cat="acaricide", catFa="کنه‌کش", name="هگزیتیازوکس", en="Hexythiazox",
       use="کنه‌کش رشدی برای تخم و پوره کنه تارتن. در انار تابستان‌های گرم و خشک در ابتدای مشاهده کنه مؤثر است.",
       tips=["روی کنه بالغ اثر کم دارد.", "زودتر از طغیان کامل مصرف شود.", "زیربرگ را هدف بگیرید."]),
  dict(id="spirodiclofen", cat="acaricide", catFa="کنه‌کش", name="اسپیرو دیکلوفن", en="Spirodiclofen",
       use="کنه‌کش تماسی برای مراحل نابالغ کنه. در انار برای مدیریت کنه تارتن در برنامه تناوبی با سایر کنه‌کش‌ها.",
       tips=["پوشش کامل تاج لازم است.", "با کنه‌کش همگروه پشت‌سرهم نزنید.", "اثر تدریجی دارد."]),
  dict(id="fenpyroximate", cat="acaricide", catFa="کنه‌کش", name="فنپیروکسیمیت", en="Fenpyroximate",
       use="کنه‌کش تماسی سریع‌الاثر برای کنه‌های تارتن فعال. در انار وقتی جمعیت کنه بالاست و نیاز به ضربه سریع است.",
       tips=["در ساعات خنک مصرف شود.", "تناوب با سایر کنه‌کش‌ها.", "از دز بالاتر از برچسب بپرهیزید."]),
  # Organic
  dict(id="volk-oil", cat="organic", catFa="کم‌خطر / ارگانیک", name="روغن ولک", en="Volck / Dormant oil",
       use="روغن باغبانی زمستانه برای خفه کردن مراحل زمستان‌گذران شپشک، کنه و تخم برخی آفات روی چوب. پایه برنامه زمستانه انار.",
       link="../products/volk-oil.html",
       tips=["در خواب جوانه و هوای مناسب.", "با گوگرد فاصله مصرف را رعایت کنید.", "پوشش یکنواخت شاخه ضروری است."]),
  dict(id="neem-oil", cat="organic", catFa="کم‌خطر / ارگانیک", name="عصاره چریش", en="Neem oil / Azadirachtin",
       use="آفت‌کش گیاهی با اثر بازدارنده تغذیه و رشد روی مکندهها. در انار برای شته و آلودگی‌های خفیف تا متوسط در چارچوب IPM.",
       link="../products/neem-oil.html",
       tips=["برای کرم گلوگاه به‌تنهایی کافی نیست.", "در آفتاب شدید تست گیاه‌سوزی کنید.", "تکرار ممکن است لازم باشد."]),
  dict(id="bacillus-thuringiensis", cat="organic", catFa="کم‌خطر / ارگانیک", name="باسیلوس تورینجینسیس", en="Bacillus thuringiensis (Bt)",
       use="حشره‌کش میکروبی اختصاصی لارو بال‌پولکداران. در انار می‌تواند بخشی از مدیریت لارو کرم‌ها در سنین پایین باشد.",
       tips=["فقط روی لارو جوان مؤثر است.", "پوشش خوب و سوسپانسیون تازه.", "عصر سمپاشی کنید؛ نور سریع بی‌اثرش می‌کند."]),
  dict(id="insecticidal-soap", cat="organic", catFa="کم‌خطر / ارگانیک", name="صابون‌های حشره‌کش", en="Insecticidal soaps",
       use="حشره‌کش تماسی کم‌باقی‌مانده برای شته، شپشک آردآلود و کنه‌های حساس. در انار گزینه اول برای آلودگی‌های خفیف مکنده.",
       link="../products/agri-soap.html",
       tips=["باید مستقیم به بدن آفت برسد.", "در ظهر گرم مصرف نکنید.", "روی گل باز با احتیاط تست کنید."]),
]

CATS = [
  ("insecticide", "حشره‌کش‌ها", "Insecticides", "برای کرم‌ها، شته، شپشک و سایر آفات حشره‌ای"),
  ("fungicide", "قارچ‌کش‌ها", "Fungicides", "پیشگیری و کنترل بیماری‌های قارچی"),
  ("acaricide", "کنه‌کش‌ها", "Acaricides", "کنترل کنه تارتن و کنه‌های گیاهی"),
  ("organic", "سموم کم‌خطر و ارگانیک", "Low-risk & Organic", "رویکرد IPM و گزینه‌های کم‌باقی‌مانده"),
]

BADGE = {
  "insecticide": "badge--pest",
  "fungicide": "badge--fung",
  "acaricide": "badge--mite",
  "organic": "badge--organic",
}

NAV = """  <header class="header is-scrolled" id="header">
    <div class="container header__inner">
      <a href="../index.html" class="logo"><span class="logo__icon">◆</span><span class="logo__text">باغ تورنگ</span></a>
      <button type="button" class="theme-toggle" id="themeToggle" aria-label="حالت تاریک"><span class="theme-toggle__icon theme-toggle__icon--moon">☾</span><span class="theme-toggle__icon theme-toggle__icon--sun">☀</span></button>
      <button class="nav-toggle" id="navToggle" aria-label="منو" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav" id="nav"><ul class="nav__list">
        <li><a href="../index.html" class="nav__link">خانه</a></li>
        <li><a href="../pesticides.html" class="nav__link is-active">سم‌ها</a></li>
        <li><a href="../index.html#products" class="nav__link">کودها</a></li>
        <li><a href="../shop.html" class="nav__link">فروشگاه</a></li>
        <li><a href="../index.html#contact" class="nav__link nav__link--cta">تماس</a></li>
      </ul></nav>
    </div>
  </header>"""


def detail_page(p):
    tips = "\n".join(f"            <li>{H.escape(t)}</li>" for t in p["tips"])
    more = ""
    if p.get("link"):
        more = f'<p class="pest-detail__extra"><a class="btn btn--ghost" href="{H.escape(p["link"])}">مشاهده صفحه تکمیلی</a></p>'
    return f"""<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{H.escape(p['name'])} ({H.escape(p['en'])}) — کاربرد در باغ انار | باغ تورنگ">
  <meta name="theme-color" content="#9b1b30" id="metaThemeColor">
  <title>{H.escape(p['name'])} | سم‌های باغ تورنگ</title>
  <link rel="manifest" href="../manifest.webmanifest">
  <link rel="icon" type="image/png" href="../images/icon-192.png">
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/styles.css">
  <script>(function(){{try{{var t=localStorage.getItem('toorang-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.setAttribute('data-theme','dark');}}catch(e){{}}}})();</script>
</head>
<body class="page-product page-pesticide">
{NAV}
  <main class="product-main pest-detail-main">
    <div class="container">
      <nav class="breadcrumb" aria-label="مسیر">
        <a href="../index.html">خانه</a><span>/</span>
        <a href="../pesticides.html">سم‌ها</a><span>/</span>
        <span>{H.escape(p['name'])}</span>
      </nav>
      <article class="product-detail pest-detail" data-pest-name="{H.escape(p['name'])}" data-pest-en="{H.escape(p['en'])}" data-pest-cat="{H.escape(p['cat'])}">
        <header class="product-detail__header">
          <span class="product-badge {BADGE[p['cat']]}">{H.escape(p['catFa'])}</span>
          <h1>{H.escape(p['name'])}</h1>
          <p class="product-detail__en">{H.escape(p['en'])}</p>
        </header>
        <div class="product-detail__grid">
          <section class="detail-block detail-block--wide">
            <h2>کاربرد (به‌ویژه در باغ انار)</h2>
            <p>{H.escape(p['use'])}</p>
          </section>
          <section class="detail-block detail-block--wide">
            <h2>نکات عملی و احتیاط</h2>
            <ul class="detail-list detail-list--warn">
{tips}
            </ul>
            <p class="detail-note">همیشه برچسب رسمی سم، دز، دوره کارنس و توصیه گیاه‌پزشک منطقه اولویت دارد. این صفحه آموزشی است و در تقویم مراقبتی به‌صورت خودکار اضافه نشده است.</p>
          </section>
        </div>
        {more}
        <div class="product-actions" style="margin-top:1.5rem">
          <a href="../pesticides.html" class="btn btn--primary">بازگشت به فهرست سم‌ها</a>
          <a href="../index.html#contact" class="btn btn--ghost">تماس با باغ تورنگ</a>
        </div>
      </article>
    </div>
  </main>
  <footer class="footer"><div class="container footer__inner"><strong>باغ تورنگ</strong><p class="footer__copy">© ۱۴۰۵ — راهنمای آموزشی سموم</p></div></footer>
  <script src="../js/main.js" defer></script>
  <script src="../js/night-sky.js" defer></script>
</body>
</html>
"""


def catalog_page():
    sections = []
    for cat_id, title, en, desc in CATS:
        cards = []
        for p in ITEMS:
            if p["cat"] != cat_id:
                continue
            cards.append(f"""
          <a class="pest-card" href="pesticides/{H.escape(p['id'])}.html"
             data-search="{H.escape(p['name'])} {H.escape(p['en'])} {H.escape(p['catFa'])} سم"
             data-category="{H.escape(cat_id)}">
            <span class="pest-card__badge pest-card__badge--{H.escape(cat_id)}">{H.escape(p['catFa'])}</span>
            <h3 class="pest-card__title">{H.escape(p['name'])}</h3>
            <p class="pest-card__en">{H.escape(p['en'])}</p>
            <p class="pest-card__use">{H.escape(p['use'][:120])}…</p>
            <span class="pest-card__more">مشاهده جزئیات ←</span>
          </a>""")
        sections.append(f"""
      <section class="pest-cat" id="cat-{cat_id}" data-pest-category="{cat_id}">
        <div class="pest-cat__head">
          <h2>{H.escape(title)}</h2>
          <p><span class="pest-cat__en">{H.escape(en)}</span> — {H.escape(desc)}</p>
        </div>
        <div class="pest-cat__grid">
{''.join(cards)}
        </div>
      </section>""")

    search_json = json.dumps([
        {
            "title": p["name"],
            "en": p["en"],
            "desc": p["catFa"],
            "href": f"pesticides/{p['id']}.html",
            "keywords": f"{p['name']} {p['en']} {p['catFa']} سم pesticide",
        }
        for p in ITEMS
    ], ensure_ascii=False)

    return f"""<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="فهرست سم‌های باغ انار — حشره‌کش، قارچ‌کش، کنه‌کش و سموم ارگانیک | باغ تورنگ">
  <meta name="theme-color" content="#9b1b30" id="metaThemeColor">
  <title>سم‌ها | باغ تورنگ</title>
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" type="image/png" href="images/icon-192.png">
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
  <script>(function(){{try{{var t=localStorage.getItem('toorang-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.setAttribute('data-theme','dark');}}catch(e){{}}}})();</script>
  <script type="application/json" id="pesticideSearchData">{search_json}</script>
</head>
<body class="page-pesticides">
  <div class="topbar">
    <div class="container topbar__inner">
      <p class="topbar__owners">مالکان: <strong>آرش بارانی</strong> و <strong>جواد بارانی</strong></p>
      <div class="topbar__phones">
        <a href="tel:+989373595307" dir="ltr">۰۹۳۷۳۵۹۵۳۰۷</a>
        <span class="topbar__sep">|</span>
        <a href="tel:+989364244010" dir="ltr">۰۹۳۶۴۲۴۴۰۱۰</a>
      </div>
    </div>
  </div>
  <header class="header is-scrolled" id="header">
    <div class="container header__inner">
      <a href="index.html" class="logo"><span class="logo__icon">◆</span><span class="logo__text">باغ تورنگ</span></a>
      <div class="header-search" id="headerSearch">
        <label class="visually-hidden" for="siteSearch">جستجو</label>
        <input type="search" id="siteSearch" placeholder="جستجوی نام سم..." autocomplete="off" aria-controls="searchResults">
        <div class="search-results" id="searchResults" hidden role="listbox"></div>
      </div>
      <button type="button" class="theme-toggle" id="themeToggle" aria-label="حالت تاریک">
        <span class="theme-toggle__icon theme-toggle__icon--moon">☾</span>
        <span class="theme-toggle__icon theme-toggle__icon--sun">☀</span>
      </button>
      <button class="nav-toggle" id="navToggle" aria-label="منو" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav" id="nav">
        <div class="nav-mobile-search"><input type="search" id="siteSearchMobile" placeholder="جستجوی سم..."></div>
        <ul class="nav__list">
          <li><a href="index.html" class="nav__link">خانه</a></li>
          <li><a href="pesticides.html" class="nav__link is-active">سم‌ها</a></li>
          <li><a href="index.html#products" class="nav__link">کودها</a></li>
          <li><a href="shop.html" class="nav__link">فروشگاه</a></li>
          <li><a href="index.html#contact" class="nav__link nav__link--cta">تماس</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main class="pest-catalog-main">
    <section class="pest-catalog-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="index.html">خانه</a><span>/</span><span>سم‌ها</span></nav>
        <span class="section__tag">دانش سموم</span>
        <h1 class="pest-catalog-hero__title">سم‌ها</h1>
        <p class="pest-catalog-hero__desc">
          فهرست آموزشی سموم رایج مرتبط با باغ انار، دسته‌بندی‌شده.
          این مواد در <strong>تقویم مراقبتی</strong> به‌صورت خودکار اضافه نشده‌اند؛ مصرف فقط با پایش، برچسب و نظر کارشناس.
        </p>
        <div class="pest-catalog-filters" role="group" aria-label="فیلتر دسته">
          <button type="button" class="filter-btn is-active" data-pest-filter="all">همه</button>
          <button type="button" class="filter-btn" data-pest-filter="insecticide">حشره‌کش‌ها</button>
          <button type="button" class="filter-btn" data-pest-filter="fungicide">قارچ‌کش‌ها</button>
          <button type="button" class="filter-btn" data-pest-filter="acaricide">کنه‌کش‌ها</button>
          <button type="button" class="filter-btn" data-pest-filter="organic">کم‌خطر و ارگانیک</button>
        </div>
      </div>
    </section>

    <div class="container pest-catalog-body">
{''.join(sections)}
      <div class="pest-catalog-disclaimer tip-box tip-box--warn">
        <strong>هشدار ایمنی:</strong>
        انتخاب و مصرف سم باید بر اساس تشخیص آفت/بیماری، برچسب رسمی، دوره کارنس و قوانین حفظ نباتات باشد.
        باغ تورنگ مسئول مصرف نادرست نیست؛ این صفحات صرفاً آموزشی‌اند.
      </div>
    </div>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div class="footer__brand"><strong>باغ تورنگ</strong><p>آرش و جواد بارانی</p></div>
      <nav class="footer__nav">
        <a href="index.html">خانه</a>
        <a href="pesticides.html">سم‌ها</a>
        <a href="shop.html">فروشگاه</a>
        <a href="index.html#contact">تماس</a>
      </nav>
      <p class="footer__copy">© ۱۴۰۵ باغ تورنگ</p>
    </div>
  </footer>

  <script src="js/main.js" defer></script>
  <script src="js/night-sky.js" defer></script>
  <script src="js/pesticides.js" defer></script>
</body>
</html>
"""


def main():
    for p in ITEMS:
        path = PEST_DIR / f"{p['id']}.html"
        path.write_text(detail_page(p), encoding="utf-8")
        print("page", p["id"])
    (ROOT / "pesticides.html").write_text(catalog_page(), encoding="utf-8")
    (PEST_DIR / "_data.json").write_text(json.dumps(ITEMS, ensure_ascii=False, indent=2), encoding="utf-8")
    print("catalog ok", len(ITEMS))


if __name__ == "__main__":
    main()
