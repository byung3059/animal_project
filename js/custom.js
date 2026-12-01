$(function () {
	gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

	$(".img_box img").on("error", function () {
		$(this).remove();
	}).each(function () {
		if (this.complete && !this.naturalWidth) $(this).remove();
	});

	header();
	mainVisual();
	branchMap();
	adoptSlide();
	storySlide();
	quickMenu();
	policyPopup();
	scrollMotion();
});

function header() {
	const $hd = $("#hd");
	if (!$hd.length) return;

	const $gnb = $("#gnb");
	const $menuBtn = $hd.find(".btn_menu");

	$(window)
		.on("scroll.hd", function () {
			$hd.toggleClass("--on", $(this).scrollTop() > 0);
		})
		.trigger("scroll.hd");

	const $mGnb = $hd.find(".m_gnb");
	const $mDepth1 = $gnb.find(".depth1").clone();

	$mDepth1.find("> li > a").append('<span class="material-symbols-rounded" aria-hidden="true">expand_more</span>');

	$mDepth1.find(".depth2 > li").each(function () {
		if ($(this).children(".depth3").length) $(this).addClass("--group");
		else $(this).children("a").append('<span class="material-symbols-rounded" aria-hidden="true">chevron_right</span>');
	});
	$mGnb.find(".m_gnb_inner").append($mDepth1);

	const $depth1 = $gnb.find(".depth1 > li");
	const $depth2 = $gnb.find(".depth2 > li");

	$depth2.each(function () {
		const more = $(this).children(".depth3").length > 0;
		const icon = more ? "expand_more" : "arrow_forward";
		const cls = more ? " --more" : "";

		$(this)
			.children("a")
			.append('<span class="material-symbols-rounded' + cls + '" aria-hidden="true">' + icon + "</span>");
	});

	$gnb.find(".depth3 a").append('<span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span>');

	function setPanel() {
		const $d = $depth1.filter(".is-on").children(".depth2");
		const h = $d.length ? Math.max(200, $d.outerHeight() + 64) : 200;
		$hd.css("--gnb-h", h + "px");
	}

	function closeGnb() {
		$hd.removeClass("is-open");
		$depth1.removeClass("is-on");
		$depth2.removeClass("is-on");
	}

	$depth1.on("mouseenter focusin", function () {
		if (window.innerWidth <= 1280) return;
		$(this).addClass("is-on").siblings().removeClass("is-on");
		$hd.addClass("is-open");
		setPanel();
	});

	$depth1.on("mouseleave", function () {
		$depth2.removeClass("is-on");
		setPanel();
	});

	$depth2.on("mouseenter focusin", function () {
		$(this).addClass("is-on").siblings().removeClass("is-on");
		setPanel();
	});

	$depth2.on("mouseleave", function () {
		$(this).removeClass("is-on");
		setPanel();
	});

	$hd.on("mouseleave", closeGnb);
	$hd.on("focusout", function (e) {
		if (!$hd[0].contains(e.relatedTarget)) closeGnb();
	});

	$mDepth1.find("> li > a").addClass("--toggle").on("click", function (e) {
		e.preventDefault();
		const $li = $(this).parent();

		$li.toggleClass("is-open").children(".depth2").stop().slideToggle(300);
		$li.siblings(".is-open").removeClass("is-open").children(".depth2").stop().slideUp(300);
	});

	function toggleMenu(open) {
		$hd.toggleClass("is-m-open", open);
		$("body").toggleClass("is-lock", open);
		$menuBtn.attr("aria-expanded", open);
		$menuBtn.find(".blind").text(open ? "전체메뉴 닫기" : "전체메뉴 열기");
	}

	$menuBtn.on("click", function () {
		toggleMenu(!$hd.hasClass("is-m-open"));
	});

	$(window).on("resize.hd", function () {
		if (window.innerWidth > 1280 && $hd.hasClass("is-m-open")) toggleMenu(false);
	});
}

function mainVisual() {
	const $mv = $(".main_visual");
	if (!$mv.length) return;

	const $current = $mv.find(".mv_num .current");
	const $bar = $mv.find(".mv_progress span");
	const $play = $mv.find(".btn_play");
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const pad = (n) => (n < 10 ? "0" : "") + n;

	$mv.find(".mv_num .total").text(pad($mv.find(".swiper-slide").length));

	const swiper = new Swiper(".mv_swiper", {
		effect: "fade",
		fadeEffect: { crossFade: true },
		speed: 1000,
		loop: true,
		autoplay: { delay: 5000, disableOnInteraction: false },
		navigation: {
			prevEl: ".main_visual .btn_prev",
			nextEl: ".main_visual .btn_next",
		},
		on: {
			autoplayTimeLeft: function (s, time, progress) {
				gsap.set($bar, { scaleX: 1 - progress });
			},
		},
	});

	swiper.on("slideChange", function (s) {
		$current.text(pad(s.realIndex + 1));
		showText(s.slides[s.activeIndex]);
	});

	function showText(slide) {
		if (reduce) return;

		const tl = gsap.timeline({ defaults: { ease: "power3.out", overwrite: true } });

		tl.fromTo($(slide).find(".mv_tit .line > span"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.12, delay: 0.2 }).fromTo($(slide).find(".mv_desc, .mv_btn"), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 }, "-=0.5");
	}

	$play.on("click", function () {
		const paused = $play.hasClass("is-paused");

		if (paused) swiper.autoplay.start();
		else swiper.autoplay.stop();

		$play.toggleClass("is-paused", !paused);
		$play.find(".material-symbols-rounded").text(paused ? "pause" : "play_arrow");
		$play.find(".blind").text(paused ? "자동재생 정지" : "자동재생 시작");
	});

	const mm = gsap.matchMedia();

	mm.add("(prefers-reduced-motion: no-preference)", function () {
		const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

		tl.from(".mv_swiper", { scale: 0.96, autoAlpha: 0, duration: 1 })
			.from(".mv_swiper .swiper-slide-active .mv_tit .line > span", { yPercent: 110, duration: 0.9, stagger: 0.12 }, "-=0.3")
			.from(".mv_swiper .swiper-slide-active .mv_desc, .mv_swiper .swiper-slide-active .mv_btn", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, "-=0.5")
			.from(".main_visual .mv_ctrl", { y: 24, autoAlpha: 0, duration: 0.6 }, "-=0.5");
	});
}

const KAKAO_TALK = "https://pf.kakao.com/_VWxixoxj/chat";

const REGION = {
	seoul: { name: "서울", code: ["KR11"] },
	incheon: { name: "인천", code: ["KR28"] },
	gyeonggi: { name: "경기", code: ["KR41"] },
	gangwon: { name: "강원", code: ["KR42"] },
	daejeon: { name: "대전·세종", code: ["KR30", "KR50"] },
	chungbuk: { name: "충북", code: ["KR43"] },
	chungnam: { name: "충남", code: ["KR44"] },
	gwangju: { name: "광주", code: ["KR29"] },
	jeonbuk: { name: "전북", code: ["KR45"] },
	jeonnam: { name: "전남", code: ["KR46"] },
	daegu: { name: "대구", code: ["KR27"] },
	gyeongbuk: { name: "경북", code: ["KR47"] },
	busan: { name: "부산", code: ["KR26"] },
	ulsan: { name: "울산", code: ["KR31"] },
	gyeongnam: { name: "경남", code: ["KR48"] },
	jeju: { name: "제주", code: ["KR49"] },
};

const BRANCH = {
	seoul: [
		["서울본부", "010-5137-7052", "서울특별시 중구 동호로 7길 45 302호"],
		["강남지부", "010-7934-0165", "리뉴얼 중"],
		["강북지부", "010-7934-0165", "리뉴얼 중"],
		["강서지부", "010-5647-6490", "리뉴얼 중"],
		["종로지부", "010-8911-7283", "서울특별시 종로구 숭인동 1가길 1"],
		...["강동구", "관악구", "광진구", "구로구", "금천구", "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구", "성동구", "성북구", "송파구", "양천구", "영등포구", "용산구", "은평구", "중랑구"].map((n) => [n, "", ""]),
	],
	incheon: [
		["인천 관리센터", "010-2963-1486", "인천광역시 남동구 소래로 669번길 38"],
		["검단지부", "", "인천광역시 서구 서로3로 50"],
		...["강화군", "계양구", "남동구", "동구", "미추홀구", "부평구", "서구", "연수구 송도", "옹진군", "중구"].map((n) => [n, "", ""]),
	],
	gyeonggi: [
		["성남본부", "010-7343-0668", "경기도 성남시 중원구 자혜로 10"],
		["안산 관리센터", "010-5890-2628", "경기도 안산시 상록구 시낭로 2길 1"],
		["고양지부", "", "경기도 고양시 일산서구 성저로 9"],
		["군포지부", "", "경기도 군포시 금산로 26-7"],
		["김포지부", "010-8911-7283", ""],
		["남양주지부", "010-3988-8337", "경기도 남양주시 진건읍 진건오남로 105번길 6"],
		["부천지부", "010-7567-8214", "경기도 부천시 원미구 부흥로 352번길 10"],
		["수원지부", "010-5909-8109", "경기도 수원시 팔달구 경수대로 600"],
		["시흥지부", "010-5890-2628", "경기도 시흥시 마산로 151-31, 2층 203호"],
		["안산지부", "010-2626-0369", "경기도 안산시 상록구 해양5로 17"],
		["안성지부", "010-2430-4107", ""],
		["안양지부", "", "경기도 안양시 만안구 안양로 174"],
		["오산지부", "", "경기도 오산시 죽담안로 10-8"],
		["용인지부", "010-2463-1486", "경기도 용인시 수지구 광교마을로 91 205호"],
		["의왕지부", "", "경기도 의왕시 복지로 151"],
		["의정부지부", "", "경기도 의정부시 평화로 202번길 20"],
		["파주지부", "010-5779-7190", "경기도 파주시 시청로 13"],
		["포천지부", "010-5917-5087", ""],
		["평택지부", "010-5145-0320", "경기도 평택시 청북읍 안청로 340"],
		["하남지부", "", "경기도 하남시 하남대로 981-66"],
		["화성 동탄지부", "010-8911-7283", ""],
		["화성 팔탄지부", "010-8911-7283", ""],
		...["가평군", "과천시", "광명시", "광주시", "구리시", "동두천시", "양주시", "양평군", "여주시", "연천군", "이천시"].map((n) => [n, "", ""]),
	],
	gangwon: [
		["원주지부", "010-8266-6304", "강원특별자치도 원주시 라옹정길 63"],
		["춘천시", "", "리뉴얼 중"],
		...["강릉시", "고성군", "동해시", "삼척시", "속초시", "양구군", "양양군", "영월군", "인제군", "정선군", "철원군", "태백시", "평창군", "홍천군", "화천군", "횡성군"].map((n) => [n, "", ""]),
	],
	daejeon: [
		["대전 서구지부", "010-2562-0657", "대전광역시 서구 갈마로 178"],
		["대전 중구지부", "010-2267-0657", "대전광역시 중구 산성로 31-23"],
		["세종지부", "010-7499-4107", "세종특별자치시 연기면 당산로 118-1"],
	],
	chungbuk: [
		["청주본부", "010-4211-3245", "충청북도 청주시 청원구 향군로 20"],
		["충주지부", "", "충청북도 충주시 만리산 13길 20"],
		...["괴산군", "단양군", "보은군", "영동군", "옥천군", "음성군", "제천시", "증평군", "진천군"].map((n) => [n, "", ""]),
	],
	chungnam: [
		["아산 관리센터", "010-2652-4107", "충청남도 아산시 청운로 84번길 20 301호"],
		["천안 민간보호센터 (제휴)", "010-2654-4107", "충청남도 천안시 동남구 다가10길 37 101호"],
		["당진지부", "010-3068-4100", "충청남도 당진시 합덕읍 면천로 1535"],
		...["계룡시", "공주시", "금산군", "논산시", "보령시", "부여군", "서산시", "서천군", "예산군", "청양군", "태안군", "홍성군"].map((n) => [n, "", ""]),
	],
	gwangju: [["광주지부", "010-6204-5687", "전남광주통합특별시 광산구 상무대로 309"]],
	jeonbuk: [
		["전주지부", "010-5674-8734", "전북특별자치도 전주시 완산구 척동 3길 20 101호"],
		...["고창군", "군산시", "김제시", "남원시", "무주군", "부안군", "순창군", "완주군", "익산시", "임실군", "장수군", "정읍시", "진안군"].map((n) => [n, "", ""]),
	],
	jeonnam: [
		["나주지부", "010-5798-1430", "전남광주통합특별시 나주시 그린로 335, 201호"],
		...["강진군", "고흥군", "곡성군", "광양시", "구례군", "담양군", "목포시", "무안군", "보성군", "순천시", "신안군", "여수시", "영광군", "영암군", "완도군", "장성군", "장흥군", "진도군", "함평군", "해남군", "화순군"].map((n) => [n, "", ""]),
	],
	daegu: [["대구본부", "010-8583-5644", "대구광역시 달서구 송현동길 25 2층 201호"]],
	gyeongbuk: [
		["구미지부", "", "경상북도 구미시 인동 20길 22-4"],
		...["경산시", "경주시", "고령군", "김천시", "문경시", "봉화군", "상주시", "성주군", "안동시", "영덕군", "영양군", "영주시", "영천시", "예천군", "울진군", "의성군", "청도군", "청송군", "칠곡군", "포항시"].map((n) => [n, "", ""]),
	],
	busan: [["부산지부", "010-2779-7334", "부산광역시 강서구 명지국제2로 28번길 23, 2동 201,202호"]],
	ulsan: [["울산본부", "010-2336-9469", "울산광역시 남구 중앙로 214번길 25 2층"]],
	gyeongnam: [
		["김해지부", "", "경상남도 김해시 가락로 237"],
		["창원지부", "010-2779-7334", ""],
		...["거제시", "거창군", "고성군", "남해군", "밀양시", "사천시", "산청군", "양산시", "의령군", "진주시", "창녕군", "통영시", "하동군", "함안군", "함양군", "합천군"].map((n) => [n, "", ""]),
	],
	jeju: [
		["제주도 사무국", "010-6209-7024", "제주특별자치도 서귀포시 성산읍 난산온평로 234"],
		["제주지부", "", "제주특별자치도 제주시 고전길 16-4"],
	],
};

const MAP_PINS = [
	{ name: "파주", region: "gyeonggi", x: 380, y: 172 },
	{ name: "서울", region: "seoul", main: true, x: 400, y: 232 },
	{ name: "인천", region: "incheon", main: true, x: 336, y: 232 },
	{ name: "성남", region: "gyeonggi", main: true, x: 452, y: 268 },
	{ name: "안산", region: "gyeonggi", x: 352, y: 290 },
	{ name: "수원", region: "gyeonggi", x: 412, y: 300 },
	{ name: "평택", region: "gyeonggi", x: 420, y: 360 },
	{ name: "원주", region: "gangwon", main: true, x: 524, y: 266 },
	{ name: "충주", region: "chungbuk", x: 521, y: 325 },
	{ name: "청주", region: "chungbuk", main: true, x: 476, y: 384 },
	{ name: "당진", region: "chungnam", x: 330, y: 344 },
	{ name: "아산", region: "chungnam", main: true, x: 376, y: 392 },
	{ name: "세종", region: "daejeon", x: 432, y: 420 },
	{ name: "대전", region: "daejeon", main: true, x: 456, y: 476 },
	{ name: "전주", region: "jeonbuk", main: true, x: 412, y: 532 },
	{ name: "광주", region: "gwangju", main: true, x: 392, y: 612 },
	{ name: "나주", region: "jeonnam", main: true, x: 340, y: 660 },
	{ name: "구미", region: "gyeongbuk", main: true, x: 566, y: 468 },
	{ name: "대구", region: "daegu", main: true, x: 603, y: 518 },
	{ name: "울산", region: "ulsan", main: true, x: 716, y: 560 },
	{ name: "창원", region: "gyeongnam", main: true, x: 588, y: 608 },
	{ name: "김해", region: "gyeongnam", x: 648, y: 596 },
	{ name: "부산", region: "busan", main: true, x: 684, y: 650 },
	{ name: "제주", region: "jeju", main: true, x: 382, y: 916 },
];
const MAP_VIEW = { x: 64, y: 40, w: 872, h: 920 };

function branchMap() {
	const $sec = $(".sec_branch");
	if (!$sec.length) return;

	const $box = $sec.find(".map_box");
	const $pins = $sec.find(".map_pins");
	const $tab = $sec.find(".region_tab button");

	let pinHtml = "";

	MAP_PINS.forEach(function (p, i) {
		pinHtml += pinTemplate(p, i);
	});

	$pins.html(pinHtml);

	$pins.on("click", ".pin", function () {
		setRegion($(this).data("region"), $(this));
	});

	$pins.on("keydown", ".pin", function (e) {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			setRegion($(this).data("region"), $(this));
		}
	});

	function pinTemplate(p, i) {
		const left = ((p.x - MAP_VIEW.x) / MAP_VIEW.w) * 100;
		const top = ((p.y - MAP_VIEW.y) / MAP_VIEW.h) * 100;
		const cls = p.main ? " --main" : "";
		const label = '<span class="name --lh">' + p.name + "</span>";

		const delay = ((i * 0.37) % 2.4).toFixed(2);

		return '<span class="pin' + cls + '" data-region="' + p.region + '" role="button" tabindex="0" aria-label="' + p.name + ' 지부 보기" style="left:' + left + "%;top:" + top + "%;--delay:" + delay + 's"><span class="dot"></span>' + label + "</span>";
	}

	if (typeof MAP_KOREA_SVG !== "undefined") $box.html(MAP_KOREA_SVG);

	const tabSwiper = new Swiper(".region_swiper", {
		slidesPerView: "auto",
		spaceBetween: 8,
		freeMode: true,
	});

	setRegion($tab.filter(".is-active").data("region"));

	$tab.on("click", function () {
		setRegion($(this).data("region"));
	});

	function setRegion(key, $pin) {
		const region = REGION[key];
		const list = BRANCH[key] || [];

		$tab.removeClass("is-active").attr("aria-selected", "false");
		$tab.filter('[data-region="' + key + '"]').addClass("is-active").attr("aria-selected", "true");

		if (tabSwiper) tabSwiper.slideTo(Math.max($tab.index($tab.filter(".is-active")) - 1, 0));

		const $active = $pin && $pin.length ? $pin : $pins.find('.pin.--main[data-region="' + key + '"]');
		$pins.find(".pin").removeClass("is-active");
		$active.addClass("is-active");
		$pins.toggleClass("has-active", $active.length > 0);
		gsap.fromTo($active.find(".dot"), { scale: 0.4 }, { scale: 1, duration: 0.6, ease: "back.out(3)", overwrite: true });

		$sec.find(".region_name").text(region.name);
		$sec.find(".region_total").text(list.length + "곳");

		const html = list
			.map(function (b) {
				const contact = b[1] ? '<a href="tel:' + b[1] + '">' + b[1] + "</a>" : '<a href="' + KAKAO_TALK + '" target="_blank" rel="noopener" class="--talk">24시간 상담톡</a>';
				const addr = b[2] ? '<div class="--addr"><dt>주소</dt><dd>' + b[2] + "</dd></div>" : "";

				return "<li><strong class=\"--lh\">" + b[0] + "</strong><dl><div class=\"--lh\"><dt>연락처</dt><dd>" + contact + "</dd></div>" + addr + "</dl></li>";
			})
			.join("");

		const $body = $sec.find(".list_body");
		$body.html(html).scrollTop(0);
		gsap.fromTo($body.children(), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.03, ease: "power2.out", overwrite: true });
	}

	gsap.set($pins.find(".pin"), { autoAlpha: 0, scale: 0 });

	const tl = gsap.timeline({
		scrollTrigger: { trigger: ".sec_branch .map_area", start: "top 64%" },
	});

	tl.to(".sec_branch .pin", { autoAlpha: 1, scale: 1, duration: 0.5, stagger: { each: 0.05, from: "random" }, ease: "back.out(2)" });

	$sec.find(".count").each(function () {
		const $el = $(this);
		const obj = { val: 0 };

		gsap.to(obj, {
			val: $el.data("count"),
			duration: 1.6,
			ease: "power2.out",
			scrollTrigger: { trigger: $el[0], start: "top 88%" },
			onUpdate: function () {
				$el.text(Math.round(obj.val));
			},
		});
	});
}

function adoptSlide() {
	const $sec = $(".sec_adopt");
	if (!$sec.length) return;

	new Swiper(".adopt_swiper", {
		slidesPerView: 1.2,
		spaceBetween: 16,
		navigation: {
			prevEl: ".sec_adopt .btn_prev",
			nextEl: ".sec_adopt .btn_next",
		},
		scrollbar: {
			el: ".sec_adopt .swiper_bar",
			draggable: true,
		},
		breakpoints: {
			600: { slidesPerView: 2.2, spaceBetween: 16 },
			769: { slidesPerView: 2.3, spaceBetween: 24 },
			1025: { slidesPerView: 3.3, spaceBetween: 24 },
			1281: { slidesPerView: 4.3, spaceBetween: 24 },
		},
	});
}

function storySlide() {
	if (!$(".story_swiper").length) return;

	new Swiper(".story_swiper", {
		slidesPerView: 1.2,
		spaceBetween: 16,
		navigation: {
			prevEl: ".sec_story .btn_prev",
			nextEl: ".sec_story .btn_next",
		},
		scrollbar: {
			el: ".sec_story .swiper_bar",
			draggable: true,
		},
		breakpoints: {
			600: { slidesPerView: 2.2, spaceBetween: 16 },
			769: { slidesPerView: 2.3, spaceBetween: 24 },
			1025: { slidesPerView: 3.3, spaceBetween: 24 },
			1281: { slidesPerView: 4.3, spaceBetween: 24 },
		},
	});
}

function quickMenu() {
	const $top = $(".quick_menu .btn_top");
	const $mv = $(".main_visual");
	const $next = $mv.nextAll("section").first();

	function isMainVisual() {
		return $mv.length && $(window).scrollTop() < $mv.outerHeight() / 2;
	}

	$(window)
		.on("scroll.top", function () {
			const down = isMainVisual();
			$top.toggleClass("--down", down);
			$top.find(".blind").text(down ? "다음 섹션으로" : "맨 위로");
		})
		.trigger("scroll.top");

	$top.on("click", function () {
		const target = isMainVisual() && $next.length ? $next.offset().top - $("#hd").outerHeight() : 0;
		scrollToY(target);
	});

	if ($("#ft").length) {
		ScrollTrigger.create({
			trigger: "#ft",
			start: "top bottom",
			onToggle: function (self) {
				$(".quick_menu").toggleClass("--hide", self.isActive);
			},
		});
	}

	$("#ft .ft_top").on("click", function () {
		scrollToY(0);
	});

	function scrollToY(y) {
		gsap.to(window, {
			scrollTo: { y: y, autoKill: true },
			duration: 1,
			ease: "power3.inOut",
		});
	}
}

function policyPopup() {
	let $lastFocus = null;

	function openPop(id) {
		const $pop = $(id);
		if (!$pop.length) return;

		$lastFocus = $(document.activeElement);
		$pop.addClass("is-open").find(".policy_body").scrollTop(0);
		$("body").addClass("is-lock");
		$pop.find(".policy_close, .policy_confirm").first().trigger("focus");
	}

	function closePop() {
		$(".policy_pop.is-open").removeClass("is-open");
		if (!$("#hd").hasClass("is-m-open")) $("body").removeClass("is-lock");
		if ($lastFocus) $lastFocus.trigger("focus");
	}

	$("[data-pop-open]").on("click", function (e) {
		e.preventDefault();
		openPop($(this).attr("href"));
	});

	$(".policy_pop [data-pop-close]").on("click", closePop);

	$(document).on("click", 'a[href="#"]', function (e) {
		e.preventDefault();
		if ($(this).hasClass("--toggle")) return;
		openPop("#popReady");
	});

	$(document).on("keydown", function (e) {
		if (e.key === "Escape" && $(".policy_pop.is-open").length) closePop();
	});
}

function scrollMotion() {
	const mm = gsap.matchMedia();

	mm.add("(prefers-reduced-motion: no-preference)", function () {
		gsap.utils.toArray(".sec .tit").forEach(function (el) {
			gsap.from(el.children, {
				y: 40,
				autoAlpha: 0,
				duration: 0.8,
				stagger: 0.1,
				ease: "power3.out",
				scrollTrigger: { trigger: el, start: "top 80%" },
			});
		});

		gsap.utils.toArray(".deco_symbol").forEach(function (el) {
			const dir = $(el).hasClass("--left") ? -1 : 1;

			gsap.fromTo(
				el,
				{ y: 80, rotation: -8 * dir },
				{
					y: -80,
					rotation: 8 * dir,
					ease: "none",
					scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
				},
			);
		});

		const groups = [
			{ trigger: ".sec_branch .branch_count", items: ".sec_branch .branch_count li" },
			{ trigger: ".sec_branch .branch_panel", items: ".sec_branch .branch_panel" },
			{ trigger: ".adopt_swiper", items: ".adopt_swiper .swiper-slide" },
			{ trigger: ".service_list", items: ".service_list a" },
			{ trigger: ".story_swiper", items: ".story_swiper .swiper-slide" },
			{ trigger: ".news_wrap", items: ".news_box" },
			{ trigger: ".join_list", items: ".join_list li" },
		];

		groups.forEach(function (g) {
			if (!$(g.trigger).length) return;

			gsap.from(g.items, {
				y: 64,
				autoAlpha: 0,
				duration: 0.9,
				stagger: 0.1,
				ease: "power3.out",
				scrollTrigger: { trigger: g.trigger, start: "top 80%" },
			});
		});

		const singles = [
			{ el: ".sec_head .btn_more", trigger: ".sec_head", delay: 0.3 },
			{ el: ".sec_adopt .swiper_ctrl", trigger: ".sec_adopt .swiper_ctrl" },
			{ el: ".sec_story .swiper_ctrl", trigger: ".sec_story .swiper_ctrl" },
		];

		singles.forEach(function (s) {
			if (!$(s.el).length) return;

			gsap.from(s.el, {
				y: 32,
				autoAlpha: 0,
				duration: 0.8,
				delay: s.delay || 0,
				ease: "power3.out",
				clearProps: "transform",
				scrollTrigger: { trigger: s.trigger, start: "top 90%" },
			});
		});

		if ($(".sec_branch .map_box").length) {
			gsap.from(".sec_branch .map_box", {
				scale: 0.92,
				autoAlpha: 0,
				duration: 1,
				ease: "power3.out",
				scrollTrigger: { trigger: ".sec_branch .map_area", start: "top 80%" },
			});
		}

		gsap.from(".quick_menu ul, .quick_menu .btn_top", {
			x: 40,
			autoAlpha: 0,
			duration: 0.8,
			delay: 1,
			stagger: 0.1,
			ease: "power3.out",
			clearProps: "transform",
		});
	});
}
