import React, { useState, useEffect, useMemo, useRef } from "react";
import {
    Search, MapPin, Clock, Users, Plus, Home, BarChart3, Bookmark, User, Target, Trophy,
    Star, X, Check, LogOut, Bell, ChevronRight, Megaphone, MessageSquare, Smartphone, Monitor, TrendingUp
} from "lucide-react";
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid
} from "recharts";

/* ====== 你的 LOGO ====== */

// const LOGO = "/public/Logo.png";
const LOGO = "/public/SVG_blue.png";
const LOGO_white = "/public/Logo_white.png";

/* ====== 品牌色 ====== */
const BLUE = "#5b91d4", BLUE2 = "#7aa9e0", BLUE_DK = "#4076bd";
const GREEN = "#46c477", GREEN_DK = "#36ad64";
const INK = "#2b2f37", MUTED = "#8b929b", SOFT = "#dceafa", BG = "#eef1f5";
const YELLOW = "#e8a93a";
const CHART_COLORS = ["#5b91d4", "#46c477", "#f0993e", "#a06fd0", "#e07a8a", "#2f8f7e", "#6aa0e0", "#d8632a"];

/* ====== Google Maps 金鑰（填入後啟用真實地圖／地點搜尋）======
   到 Google Cloud Console 開啟 Maps JavaScript API + Places API，建立金鑰後貼在下方即可。 */
const GOOGLE_MAPS_API_KEY = "";

/* ====== Google 登入====== */
const GOOGLE_CLIENT_ID = "";

function GoogleIcon({ size = 20 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.8 6.1C12.2 13.2 17.6 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.3 5.7C43.7 38 46.5 31.8 46.5 24.5z" />
            <path fill="#FBBC05" d="M10.3 28.4c-.5-1.4-.8-2.9-.8-4.4s.3-3 .8-4.4l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.5l7.8-6.1z" />
            <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.3-5.7c-2 1.4-4.7 2.3-7.9 2.3-6.4 0-11.8-3.7-13.7-9.1l-7.8 6.1C6.4 42.6 14.6 48 24 48z" />
        </svg>
    );
}

function jwtDecode(token) {
    try {
        const b = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return {}; }
}

/* ====== 活動類別（可橫向滑動，不再侷限運動/桌遊）====== */
const CATS = [
    { id: "basketball", label: "籃球", icon: "🏀", grad: "linear-gradient(135deg,#f6a24a,#dd5f2a)" },
    { id: "badminton", label: "羽球", icon: "🏸", grad: "linear-gradient(135deg,#5bc0ad,#2f8f7e)" },
    { id: "soccer", label: "足球", icon: "⚽", grad: "linear-gradient(135deg,#74c274,#3f8f3f)" },
    { id: "volleyball", label: "排球", icon: "🏐", grad: "linear-gradient(135deg,#f2c14e,#e08a1e)" },
    { id: "tabletennis", label: "桌球", icon: "🏓", grad: "linear-gradient(135deg,#6aa0e0,#3f6fc0)" },
    { id: "tennis", label: "網球", icon: "🎾", grad: "linear-gradient(135deg,#aacf4a,#6f9f1e)" },
    { id: "baseball", label: "棒球", icon: "⚾", grad: "linear-gradient(135deg,#9aa6b2,#5f6b7a)" },
    { id: "gym", label: "健身", icon: "🏋️", grad: "linear-gradient(135deg,#8a8f99,#4a4f59)" },
    { id: "running", label: "路跑", icon: "🏃", grad: "linear-gradient(135deg,#f08a6a,#d0503a)" },
    { id: "hiking", label: "登山", icon: "🥾", grad: "linear-gradient(135deg,#7fb86f,#3f7f4f)" },
    { id: "swim", label: "游泳", icon: "🏊", grad: "linear-gradient(135deg,#4fb6e0,#2f7fc0)" },
    { id: "boardgame", label: "桌遊", icon: "🎲", grad: "linear-gradient(135deg,#b07fd0,#6a3fa0)" },
    { id: "poker", label: "撲克", icon: "🃏", grad: "linear-gradient(135deg,#e07a8a,#c04a60)" },
    { id: "mahjong", label: "麻將", icon: "🀄", grad: "linear-gradient(135deg,#6fbf8f,#3f8f5f)" },
    { id: "esports", label: "電競", icon: "🎮", grad: "linear-gradient(135deg,#8a6fd0,#5a3fa0)" },
    { id: "karaoke", label: "唱歌", icon: "🎤", grad: "linear-gradient(135deg,#e07ab0,#b04a80)" },
    { id: "movie", label: "電影", icon: "🎬", grad: "linear-gradient(135deg,#5f6b7a,#2f3947)" },
    { id: "food", label: "美食", icon: "🍜", grad: "linear-gradient(135deg,#f0a24a,#d0622a)" },
];
const catOf = (id) => CATS.find((c) => c.id === id) || CATS[0];

/* ====== 地點選擇器備援資料（無金鑰時使用）====== */
const PRESET_PLACES = [
    { name: "雲林科技大學 體育館", address: "雲林縣斗六市大學路三段123號", lat: 23.6953, lng: 120.5347 },
    { name: "斗六運動公園", address: "雲林縣斗六市仁愛路", lat: 23.7102, lng: 120.5436 },
    { name: "臺北小巨蛋", address: "台北市松山區南京東路四段2號", lat: 25.0515, lng: 121.5505 },
    { name: "臺大綜合體育館", address: "台北市大安區羅斯福路四段1號", lat: 25.0203, lng: 121.535 },
    { name: "大安森林公園", address: "台北市大安區新生南路二段1號", lat: 25.0297, lng: 121.5347 },
    { name: "板橋第一運動場", address: "新北市板橋區漢生東路", lat: 25.0143, lng: 121.472 },
    { name: "新莊體育館", address: "新北市新莊區公園路1號", lat: 25.036, lng: 121.449 },
    { name: "信義威秀影城", address: "台北市信義區松壽路18號", lat: 25.0357, lng: 121.5675 },
    { name: "西門紅樓", address: "台北市萬華區成都路10號", lat: 25.0421, lng: 121.507 },
    { name: "青年公園籃球場", address: "台北市萬華區水源路199號", lat: 25.026, lng: 121.501 },
];

/* =================================================================== */
/*  資料庫層 DB：users / activities / applications / ratings 四張表       */
/*  - 關聯：application(userId→users, activityId→activities)             */
/*          rating(userId→users, activityId→activities)                 */
/*  - 透過 window.storage 持久化（artifact 內建），無則純記憶體運作          */
/* =================================================================== */
const STORE_KEY = "jiu_db_v1";

function seedDB() {
    return {
        seq: 1000,
        users: [
            { id: "u_demo", account: "demo", password: "1234", name: "測試員", email: "demo@jiu.app", rep: 95, provider: "local", avatar: null, bio: "愛好打球、休閒娛樂等…" },
            { id: "u_sam", account: "sam", password: "0000", name: "王小明", email: "sam@jiu.app", rep: 95, provider: "local", avatar: null, bio: "愛好打球、休閒娛樂等…" },
            { id: "u_amy", account: "amy", password: "0000", name: "陳大華", email: "amy@jiu.app", rep: 88, provider: "local", avatar: null, bio: "籃球校隊，會帶隊熱身～" },
            { id: "u_joy", account: "joy", password: "0000", name: "李阿姐", email: "joy@jiu.app", rep: 72, provider: "local", avatar: null, bio: "新手一枚，請多多指教！" },
        ],
        activities: [
            { id: 1, cat: "basketball", title: "雲科籃球場5v5全場", start: "16:00", end: "18:00", location: "雲林科技大學 體育館", lat: 23.6953, lng: 120.5347, cap: 10, note: "自由參加，歡迎來打球流流汗！", hostId: "u_kevin", full: false },
            { id: 2, cat: "badminton", title: "體育館羽球雙打", start: "19:30", end: "21:30", location: "新莊體育館", cap: 6, note: "初學者友善，球拍可借！", hostId: "u_amy", full: false },
            { id: 3, cat: "boardgame", title: "桌遊咖揪人開新團", start: "20:00", end: "23:00", location: "西門紅樓", cap: 5, note: "璀璨寶石、卡坦島，新手歡迎～", hostId: "u_sam", full: false },
            { id: 4, cat: "soccer", title: "河堤夜間足球賽", start: "18:00", end: "20:00", location: "青年公園籃球場", cap: 14, note: "七人制友誼賽，缺守門員！", hostId: "u_leo", full: true },
            { id: 5, cat: "esports", title: "英雄聯盟5排上分", start: "21:00", end: "23:30", location: "信義威秀影城", cap: 5, note: "鑽石以上，語音溝通佳。", hostId: "u_demo", full: false },
            { id: 6, cat: "food", title: "東區巷弄美食揪", start: "12:00", end: "14:00", location: "信義威秀影城", cap: 8, note: "一起探店嗑美食～", hostId: "u_joy", full: false },
            // 以下為過往（封存）活動，僅供歷史紀錄關聯使用，不顯示於主頁
            { id: 7, cat: "basketball", title: "雲林子公園3v3", start: "16:00", end: "18:00", location: "雲林子公園", lat: 23.6953, lng: 120.5347, cap: 10, note: "自由參加", hostId: "u_kevin", full: false },
            { id: 8, cat: "volleyball", title: "雲科排球友誼賽", start: "14:00", end: "16:00", location: "雲林科技大學 體育場", cap: 12, note: "", hostId: "u_sam", full: false, archived: true },
            { id: 90, cat: "running", title: "河濱夜跑團", start: "06:00", end: "07:00", location: "大佳河濱公園", cap: 20, note: "", hostId: "u_amy", full: false, archived: true },
            { id: 91, cat: "volleyball", title: "排球友誼賽", start: "14:00", end: "16:00", location: "青年公園", cap: 12, note: "", hostId: "u_sam", full: false, archived: true },
            { id: 92, cat: "tabletennis", title: "桌球練習局", start: "18:00", end: "20:00", location: "臺大綜合體育館", cap: 4, note: "", hostId: "u_joy", full: false, archived: true },
            { id: 93, cat: "gym", title: "瑜珈健身團", start: "10:00", end: "11:00", location: "大安森林公園", cap: 15, note: "", hostId: "u_amy", full: false, archived: true },
            { id: 94, cat: "volleyball", title: "雲科排球友誼賽", start: "14:00", end: "16:00", location: "雲林科技大學 體育場", cap: 12, note: "", hostId: "u_sam", full: false, archived: true },
        ],
        applications: [
            { id: 301, activityId: 2, userId: "u_demo", status: "approved" },
            { id: 302, activityId: 6, userId: "u_demo", status: "approved" },
            { id: 303, activityId: 3, userId: "u_demo", status: "pending" },
            { id: 311, activityId: 5, userId: "u_sam", status: "pending" },
            { id: 312, activityId: 5, userId: "u_amy", status: "pending" },
            { id: 313, activityId: 5, userId: "u_joy", status: "pending" },
        ],
        ratings: [
            { id: 401, activityId: 2, userId: "u_demo", stars: 5, date: "2025/05/20" },
            { id: 402, activityId: 4, userId: "u_demo", stars: 4, date: "2025/05/12" },
            { id: 403, activityId: 3, userId: "u_demo", stars: 5, date: "2025/05/03" },
            { id: 404, activityId: 6, userId: "u_demo", stars: 3, date: "2025/04/28" },
            { id: 411, activityId: 1, userId: "u_sam", stars: 5, date: "2025/05/18" },
            { id: 412, activityId: 90, userId: "u_sam", stars: 4, date: "2025/05/10" },
            { id: 421, activityId: 91, userId: "u_amy", stars: 5, date: "2025/05/15" },
            { id: 422, activityId: 92, userId: "u_amy", stars: 4, date: "2025/05/06" },
            { id: 431, activityId: 93, userId: "u_joy", stars: 3, date: "2025/05/09" },
        ],
    };
}

const DB = {
    data: seedDB(),
    async load() {
        try {
            if (typeof window !== "undefined" && window.storage) {
                const r = await window.storage.get(STORE_KEY, false);
                if (r && r.value) this.data = JSON.parse(r.value);
            }
        } catch (e) { /* 無持久化則使用記憶體種子資料 */ }
    },
    save() {
        try {
            if (typeof window !== "undefined" && window.storage) {
                const p = window.storage.set(STORE_KEY, JSON.stringify(this.data), false);
                if (p && p.catch) p.catch(() => { });
            }
        } catch (e) { }
    },
    reset() { this.data = seedDB(); this.save(); },
    nextId() { return ++this.data.seq; },
    /* users */
    userById(id) { return this.data.users.find((u) => u.id === id); },
    userByAccount(a) { return this.data.users.find((u) => u.account === a); },
    auth(account, password) {
        const u = this.userByAccount(account.trim());
        return u && u.provider === "local" && u.password === password ? u : null;
    },
    createUser({ account, password, name }) {
        if (this.userByAccount(account.trim())) return { error: "此帳號已被註冊" };
        const u = { id: "u_" + this.nextId(), account: account.trim(), password, name: name.trim(), email: "", rep: 80, provider: "local", avatar: null, bio: "這位揪友還沒有自我介紹" };
        this.data.users.push(u); this.save(); return { user: u };
    },
    loginGoogle(p) {
        let u = this.data.users.find((x) => x.provider === "google" && x.email === p.email);
        if (!u) {
            u = { id: "g_" + (p.sub || this.nextId()), account: p.email, password: null, name: p.name || "Google 使用者", email: p.email || "", rep: 80, provider: "google", avatar: p.picture || null, bio: "使用 Google 帳號登入" };
            this.data.users.push(u);
        }
        this.save(); return u;
    },
    /* activities */
    activitiesView(meId) {
        return this.data.activities.filter((a) => !a.archived).map((a) => ({ ...a, hostBy: a.hostId, myStatus: this.myStatus(meId, a.id) }));
    },
    myStatus(meId, actId) {
        const ap = this.data.applications.find((x) => x.userId === meId && x.activityId === actId);
        if (!ap) return null;
        return ap.status === "approved" ? "joined" : ap.status === "pending" ? "pending" : null;
    },
    createActivity(meId, f) {
        const id = this.nextId();
        this.data.activities.unshift({ id, cat: f.cat, title: f.title.trim(), start: f.start, end: f.end, location: f.location, lat: f.lat, lng: f.lng, cap: f.cap, note: f.note.trim(), hostId: meId, full: false });
        // 自動產生示範報名者（pending），讓開團者可體驗審核流程
        ["u_sam", "u_amy"].forEach((uid) => this.data.applications.push({ id: this.nextId(), activityId: id, userId: uid, status: "pending" }));
        this.save(); return id;
    },
    /* applications */
    apply(meId, actId) {
        if (!this.data.applications.find((x) => x.userId === meId && x.activityId === actId))
            this.data.applications.push({ id: this.nextId(), activityId: actId, userId: meId, status: "pending" });
        this.save();
    },
    setStatus(meId, actId, status) {
        const ap = this.data.applications.find((x) => x.userId === meId && x.activityId === actId);
        if (ap) ap.status = status; this.save();
    },
    applicantsFor(actId) {
        return this.data.applications
            .filter((x) => x.activityId === actId && x.status === "pending")
            .map((x) => ({ app: x, user: this.userById(x.userId) }))
            .filter((o) => o.user);
    },
    decide(appId, ok) {
        const ap = this.data.applications.find((x) => x.id === appId);
        if (ap) ap.status = ok ? "approved" : "rejected"; this.save();
    },
    approveAll(actId) {
        this.data.applications.filter((x) => x.activityId === actId && x.status === "pending").forEach((x) => { x.status = "approved"; });
        this.save();
    },
    /* ratings / history */
    rate(meId, actId, stars) {
        const d = new Date();
        const date = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
        this.data.ratings.unshift({ id: this.nextId(), activityId: actId, userId: meId, stars, date });
        const u = this.userById(meId); if (u) u.rep = Math.min(100, (u.rep || 80) + 1);
        this.save();
    },
    historyOf(userId) {
        return this.data.ratings.filter((r) => r.userId === userId).map((r) => {
            const a = this.data.activities.find((x) => x.id === r.activityId) || {};
            return { title: a.title || "活動", cat: a.cat || "basketball", stars: r.stars, date: r.date };
        });
    },
};

/* =================================================================== */
/*  地點選擇器（串 Google Places，無金鑰時自動備援）                      */
/* =================================================================== */
function LocationPicker({ open, gmReady, onClose, onSelect }) {
    const [query, setQuery] = useState("");
    const [gResults, setGResults] = useState([]);
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        if (open) { setQuery(""); setSelected(null); setGResults([]); }
    }, [open]);

    // Google Places 自動完成（有金鑰才會跑）
    useEffect(() => {
        if (!open || !gmReady || !query.trim() || !window.google?.maps?.places) return;
        try {
            const svc = new window.google.maps.places.AutocompleteService();
            svc.getPlacePredictions(
                { input: query, language: "zh-TW", componentRestrictions: { country: "tw" } },
                (preds) => setGResults((preds || []).map((p) => ({
                    placeId: p.place_id,
                    name: p.structured_formatting?.main_text || p.description,
                    address: p.description,
                })))
            );
        } catch (e) { setGResults([]); }
    }, [query, gmReady, open]);

    const presetResults = useMemo(() => {
        const q = query.trim();
        if (!q) return PRESET_PLACES;
        return PRESET_PLACES.filter((p) => p.name.includes(q) || p.address.includes(q));
    }, [query]);

    const usingGoogle = gmReady && query.trim();
    const list = usingGoogle ? gResults : presetResults;

    const choose = (r) => {
        if (usingGoogle && r.placeId && window.google?.maps?.places) {
            try {
                const svc = new window.google.maps.places.PlacesService(document.createElement("div"));
                svc.getDetails({ placeId: r.placeId, fields: ["name", "formatted_address", "geometry"] }, (d) => {
                    setSelected({ name: d.name, address: d.formatted_address, lat: d.geometry.location.lat(), lng: d.geometry.location.lng() });
                });
            } catch (e) { setSelected({ name: r.name, address: r.address, lat: null, lng: null }); }
        } else {
            setSelected(r);
        }
    };

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(40,46,56,.5)" }}>
            <div className="w-full bg-white rounded-3xl shadow-2xl flex flex-col" style={{ maxWidth: 460, maxHeight: "88%" }}>
                <div className="flex items-center justify-between px-5 pt-5 pb-2">
                    <h3 className="text-xl font-extrabold" style={{ color: INK }}>選擇活動地點</h3>
                    <button onClick={onClose} className="p-1 rounded-full" style={{ color: MUTED }}><X size={22} /></button>
                </div>

                <div className="px-5">
                    <div className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: "#f4f6f9" }}>
                        <Search size={18} style={{ color: MUTED }} />
                        <input
                            autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                            placeholder="搜尋地點、地址或場館…"
                            className="flex-1 bg-transparent outline-none text-base" style={{ color: INK }}
                        />
                    </div>
                    <div className="text-xs mt-1 ml-1" style={{ color: MUTED }}>
                        {gmReady ? "🟢 已連線 Google 地圖" : "🔧 示意模式（未設定 Google 金鑰，使用內建地點）"}
                    </div>
                </div>

                {/* 地圖預覽 */}
                <div className="px-5 pt-3">
                    <div className="relative rounded-2xl overflow-hidden" style={{ height: 132, background: selected ? "linear-gradient(135deg,#cfe0f5,#aecbe9)" : "#eef1f5", backgroundImage: "repeating-linear-gradient(0deg,rgba(255,255,255,.5) 0 1px,transparent 1px 26px),repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 1px,transparent 1px 26px)" }}>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            {selected ? (
                                <>
                                    <MapPin size={34} style={{ color: "#d05a78" }} fill="#d05a78" />
                                    <div className="mt-1 px-3 py-1 rounded-full text-sm font-bold bg-white shadow" style={{ color: INK }}>{selected.name}</div>
                                    {selected.lat && <div className="text-[11px] mt-1" style={{ color: BLUE_DK }}>{selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</div>}
                                </>
                            ) : (
                                <div className="text-sm font-semibold" style={{ color: MUTED }}>選擇下方地點以預覽位置</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 結果列表 */}
                <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
                    {list.length === 0 && (
                        <button onClick={() => setSelected({ name: query, address: "自訂地點", lat: null, lng: null })}
                            className="w-full text-left p-3 rounded-2xl" style={{ background: "#f4f6f9" }}>
                            使用自訂地點：「<b style={{ color: BLUE_DK }}>{query}</b>」
                        </button>
                    )}
                    {list.map((p, i) => {
                        const on = selected && selected.name === p.name;
                        return (
                            <button key={i} onClick={() => choose(p)}
                                className="w-full text-left p-3 rounded-2xl flex items-start gap-3 transition"
                                style={{ background: on ? SOFT : "#f8fafc", boxShadow: on ? `inset 0 0 0 2px ${BLUE}` : "none" }}>
                                <MapPin size={20} style={{ color: BLUE, marginTop: 2 }} />
                                <div>
                                    <div className="font-bold" style={{ color: INK }}>{p.name}</div>
                                    <div className="text-sm" style={{ color: MUTED }}>{p.address}</div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="flex gap-3 p-5 pt-2">
                    <button onClick={onClose} className="flex-1 py-3 rounded-2xl font-extrabold shadow" style={{ background: "#fff", color: INK }}>取消</button>
                    <button disabled={!selected} onClick={() => { onSelect(selected); onClose(); }}
                        className="flex-1 py-3 rounded-2xl font-extrabold text-white shadow disabled:opacity-40"
                        style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>確認地點</button>
                </div>
            </div>
        </div>
    );
}

/* =================================================================== */
/*  活動卡片                                                            */
/* =================================================================== */
function ActivityCard({ a, me, onJoin, onReview, onRate, delay = 0 }) {
    const c = catOf(a.cat);
    const isHost = a.hostBy === me;
    let btn;
    if (isHost) btn = <button onClick={() => onReview(a)} className="px-5 py-3 rounded-3xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>審核報名</button>;
    else if (a.myStatus === "joined") btn = <button onClick={() => onRate(a)} className="px-5 py-3 rounded-3xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,#5cd089,${GREEN})` }}>已參與活動</button>;
    else if (a.myStatus === "pending") btn = <button disabled className="px-5 py-3 rounded-3xl font-extrabold text-white" style={{ background: YELLOW }}>審核中…</button>;
    else if (a.full) btn = <button disabled className="px-5 py-3 rounded-3xl font-extrabold text-white" style={{ background: MUTED }}>名額已滿</button>;
    else btn = <button onClick={() => onJoin(a)} className="px-5 py-3 rounded-3xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>參與活動</button>;

    return (
        <div className="bg-white rounded-3xl p-3 shadow-lg" style={{ animation: `pop .4s ease ${delay}s backwards` }}>
            <div className="relative rounded-2xl flex items-center justify-center" style={{ height: 168, background: c.grad }}>
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-sm font-bold bg-white/90" style={{ color: INK }}>{isHost ? "我的揪團" : c.label}</span>
                <span style={{ fontSize: 64, filter: "drop-shadow(0 8px 12px rgba(0,0,0,.25))" }}>{c.icon}</span>
                {a.full && <div className="absolute inset-0 flex items-center justify-center rounded-2xl text-white font-extrabold text-xl tracking-widest" style={{ background: "rgba(20,25,35,.5)" }}>名額已滿</div>}
            </div>
            <div className="flex items-start justify-between gap-3 px-1 pt-3">
                <h3 className="text-xl font-extrabold" style={{ color: INK }}>{a.title}</h3>
                <div className="shrink-0">{btn}</div>
            </div>
            <p className="px-1 mt-1 text-[15px]" style={{ color: MUTED }}>{a.note || "歡迎一起來同樂！"}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 px-1 mt-3 pb-1">
                <span className="flex items-center gap-1.5 font-bold" style={{ color: INK }}><Users size={18} style={{ color: BLUE }} />{a.cap} 位</span>
                <span className="flex items-center gap-1.5 font-bold" style={{ color: INK }}><Clock size={18} style={{ color: BLUE }} />{a.start}{a.end ? ` - ${a.end}` : ""}</span>
                <span className="flex items-center gap-1.5 font-bold truncate" style={{ color: INK, maxWidth: "100%" }}><MapPin size={18} style={{ color: BLUE }} />{a.location || "地點未定"}</span>
            </div>
        </div>
    );
}

/* =================================================================== */
/*  主程式                                                              */
/* =================================================================== */
export default function App() {
    const [view, setView] = useState("mobile");        // mobile | desktop
    const [screen, setScreen] = useState("login");     // login|register|home|stats|mine|profile
    const [version, setVersion] = useState(0);
    const bump = () => setVersion((v) => v + 1);
    const [me, setMe] = useState(null);                // user id
    const [toast, setToast] = useState("");
    const [gmReady, setGmReady] = useState(false);
    const [gsiReady, setGsiReady] = useState(false);

    const meUser = me ? { ...DB.userById(me), history: DB.historyOf(me) } : null;
    const activities = DB.activitiesView(me);          // 由資料庫即時推導（含 myStatus / hostBy）

    const showToast = (m) => { setToast(m); clearTimeout(window.__t); window.__t = setTimeout(() => setToast(""), 1900); };

    // 載入字型
    useEffect(() => {
        const l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Noto+Sans+TC:wght@400;500;700;900&display=swap";
        document.head.appendChild(l);
        const s = document.createElement("style");
        s.textContent = "@keyframes pop{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}"
            + ".text-\\[11px\\]{font-size:11px}.text-\\[12\\.5px\\]{font-size:12.5px}.text-\\[15px\\]{font-size:15px}"
            + ".w-\\[74px\\]{width:74px}.h-\\[74px\\]{height:74px}.w-\\[92px\\]{width:92px}.h-\\[92px\\]{height:92px}"
            + "*::-webkit-scrollbar{display:none}";
        document.head.appendChild(s);
    }, []);

    // 從資料庫載入持久化資料
    useEffect(() => { (async () => { await DB.load(); bump(); })(); }, []);

    // 載入 Google 登入（有 Client ID 才載）
    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return;
        const init = () => {
            try {
                window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleCredential });
                setGsiReady(true);
            } catch (e) { }
        };
        if (window.google?.accounts?.id) { init(); return; }
        const s = document.createElement("script");
        s.src = "https://accounts.google.com/gsi/client";
        s.async = true; s.defer = true; s.onload = init;
        document.head.appendChild(s);
    }, []);

    // 載入 Google Maps（有金鑰才載）
    useEffect(() => {
        if (!GOOGLE_MAPS_API_KEY) return;
        if (window.google?.maps) { setGmReady(true); return; }
        const s = document.createElement("script");
        s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places&language=zh-TW`;
        s.async = true; s.onload = () => setGmReady(true);
        document.head.appendChild(s);
    }, []);

    /* ---------- 表單 / 彈窗狀態 ---------- */
    const [tab, setTab] = useState("all");
    const [q, setQ] = useState("");
    const [mineFilter, setMineFilter] = useState("hosted");
    const [joinTarget, setJoinTarget] = useState(null);
    const [rateTarget, setRateTarget] = useState(null);
    const [rating, setRating] = useState(0);
    const [reviewActId, setReviewActId] = useState(null);
    const [userDetail, setUserDetail] = useState(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [locOpen, setLocOpen] = useState(false);
    const blank = { cat: "basketball", title: "", start: "", end: "", location: "", lat: null, lng: null, cap: 8, note: "" };
    const [form, setForm] = useState(blank);

    /* ---------- 登入 / 註冊 ---------- */
    const [authMode, setAuthMode] = useState("login");   // login | register
    const [loginForm, setLoginForm] = useState({ account: "", password: "" });
    const [regForm, setRegForm] = useState({ account: "", password: "", confirm: "", name: "" });

    const doLogin = () => {
        const u = DB.auth(loginForm.account, loginForm.password);
        if (!u) return showToast("帳號或密碼錯誤，請再試一次");
        setMe(u.id); setScreen("home"); bump(); showToast(`歡迎回來，${u.name}！`);
    };
    const doRegister = () => {
        const { account, password, confirm, name } = regForm;
        if (!account.trim() || !password || !name.trim()) return showToast("請完整填寫所有欄位");
        if (password.length < 4) return showToast("密碼至少需 4 碼");
        if (password !== confirm) return showToast("兩次密碼不一致");
        const r = DB.createUser({ account, password, name });
        if (r.error) return showToast(r.error);
        setMe(r.user.id); setScreen("home"); bump(); showToast("🎉 註冊成功，已自動登入！");
    };
    const handleGoogleCredential = (resp) => {
        const p = jwtDecode(resp.credential);
        const u = DB.loginGoogle({ sub: p.sub, email: p.email, name: p.name, picture: p.picture });
        setMe(u.id); setScreen("home"); bump(); showToast(`Google 登入成功：${u.name}`);
    };
    const googleLogin = () => {
        if (GOOGLE_CLIENT_ID && gsiReady && window.google?.accounts?.id) {
            window.google.accounts.id.prompt();
        } else {
            // 示範模式：未設定 Client ID 時模擬 Google 登入
            const u = DB.loginGoogle({ sub: "demo-google", email: "google.user@gmail.com", name: "Google 使用者", picture: null });
            setMe(u.id); setScreen("home"); bump(); showToast("已使用 Google 登入（示範模式）");
        }
    };
    const logout = () => { setMe(null); setScreen("login"); setAuthMode("login"); setLoginForm({ account: "", password: "" }); };


    /* ---------- 參與流程 ---------- */
    const confirmJoin = () => {
        const id = joinTarget.id; setJoinTarget(null);
        DB.apply(me, id); bump();
        showToast("報名已送出，等待開團者審核…");
        setTimeout(() => { DB.setStatus(me, id, "approved"); bump(); showToast("🎉 開團者已通過你的報名！"); }, 2200);
    };
    const submitRate = (n) => {
        setRating(n);
        const t = rateTarget;
        setTimeout(() => {
            setRateTarget(null); setRating(0);
            if (t) DB.rate(me, t.id, n);
            bump();
            showToast(`已記錄 ${n} 顆星評分！信譽積分 +1`);
        }, 400);
    };

    /* ---------- 開團 ---------- */
    const openCreate = () => { setForm(blank); setCreateOpen(true); };
    const submitCreate = () => {
        if (!form.title.trim()) return showToast("請輸入活動名稱");
        if (!form.start) return showToast("請選擇開始時間");
        DB.createActivity(me, form);
        setCreateOpen(false); setScreen("home"); setTab("all"); setQ(""); bump();
        showToast("活動已建立，已更新到主頁！🎉");
    };

    /* ---------- 篩選資料 ---------- */
    const homeList = activities.filter((a) => (tab === "all" || a.cat === tab) && (!q || a.title.includes(q) || (a.note || "").includes(q) || (a.location || "").includes(q)));
    const mineList = activities.filter((a) =>
        mineFilter === "hosted" ? a.hostBy === me :
            mineFilter === "pending" ? a.myStatus === "pending" :
                a.myStatus === "joined"
    );

    const cardProps = { me, onJoin: setJoinTarget, onReview: (a) => setReviewActId(a.id), onRate: setRateTarget };

    /* =============================================================== */
    /*  畫面區塊（render functions，桌機/手機共用）                      */
    /* =============================================================== */
    const NAV = [
        { id: "home", label: "首頁", icon: Home },
        { id: "stats", label: "我的戰績", icon: BarChart3 },
        { id: "mine", label: "我的活動", icon: Bookmark },
        { id: "profile", label: "個人設定", icon: User },
    ];

    function searchTabs(desktop) {
        return (
            <div className="mt-3 mb-5">
                <div className="flex items-center gap-3 bg-white rounded-3xl px-5 py-3.5 shadow " >
                    <Search size={20} style={{ color: MUTED }} />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋想去的活動！" className="flex-1 bg-transparent outline-none text-base" style={{ color: INK }} />
                </div>
                <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                    <Chip active={tab === "all"} onClick={() => setTab("all")} label="全部" icon="✨" />
                    {CATS.map((c) => <Chip key={c.id} active={tab === c.id} onClick={() => setTab(c.id)} label={c.label} icon={c.icon} />)}
                </div>
            </div>
        );
    }

    function renderHome(desktop) {
        // 主頁儀表板資料
        const myJoined = activities.filter((a) => a.myStatus === "joined").length;
        const myPending = activities.filter((a) => a.myStatus === "pending").length;
        const myHosted = activities.filter((a) => a.hostBy === me).length;
        const catCount = {};
        activities.forEach((a) => { catCount[a.cat] = (catCount[a.cat] || 0) + 1; });
        const hotCats = Object.entries(catCount).map(([id, v]) => ({ name: catOf(id).label, value: v }))
            .sort((a, b) => b.value - a.value).slice(0, 6);
        const dashTiles = [
            ["🔥", activities.length, "可參加活動"],
            ["✅", myJoined, "已參與"],
            ["⏳", myPending, "審核中"],
            ["📣", myHosted, "我發起"],
        ];
        return (
            <div>
                {!desktop && (
                    <div className="flex items-center justify-between px-1 pt-3 pb-2">
                        <h2 className="text-2xl font-extrabold pt-3 ml-7 indent-2" style={{ background: `linear-gradient(135deg, ${BLUE2}, ${BLUE_DK})`, WebkitBackgroundClip: "text", color: "transparent" }}>揪是要聚</h2>
                        {/* <img src={LOGO} alt="logo" style={{ width: 54, height: 54, borderRadius: "24%", objectFit: "cover" }} /> */}
                        <button onClick={() => setScreen("profile")} className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white shadow font-extrabold" style={{ color: BLUE }}>
                            <span className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm" style={{ background: `linear-gradient(135deg,${BLUE2},${BLUE})` }}>{meUser?.name?.[0]}</span>
                            {meUser?.name}
                        </button>
                    </div>
                )}

                {/* ===== 搜尋欄位 ===== */}
                {searchTabs(desktop)}
                {/* ===== 主頁儀表板：我的概覽 ===== */}
                <div className={desktop ? "grid grid-cols-3 gap-4 mb-5" : "space-y-3 mb-4"}>
                    <div className={(desktop ? "col-span-2 " : " ") + "rounded-3xl p-5 text-white shadow-lg"} style={{ background: `linear-gradient(135deg,${BLUE2},${BLUE_DK})` }}>
                        <div className="font-bold opacity-90">哈囉，{meUser?.name} 👋</div>
                        <div className="text-lg font-extrabold mb-3">今天想揪點什麼？</div>
                        <div className="grid grid-cols-4 gap-2">
                            {dashTiles.map((t, i) => (
                                <div key={i} className="rounded-2xl py-3 text-center" style={{ background: "rgba(255,255,255,.18)" }}>
                                    {/* <div className="text-xl leading-none mb-1">{t[0]}</div> */}
                                    <div style={{ fontFamily: "'Baloo 2'", fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{t[1]}</div>
                                    <div className="text-[11px] opacity-90 mt-0.5">{t[2]}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={!desktop ? "hidden" : "bg-white rounded-3xl p-4 shadow-sm"}>
                        <div className="font-extrabold mb-1 flex items-center gap-1.5" style={{ color: INK }}><TrendingUp size={17} style={{ color: BLUE }} />熱門活動類別</div>
                        <div style={{ width: "100%", height: desktop ? 150 : 132 }}>
                            <ResponsiveContainer>
                                <BarChart data={hotCats} layout="vertical" margin={{ left: 6, right: 14, top: 4, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="name" width={42} tick={{ fontSize: 12, fill: MUTED }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: "#f4f6f9" }} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 6px 18px rgba(0,0,0,.12)", fontSize: 13 }} />
                                    <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={14}>
                                        {hotCats.map((e, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className={desktop ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-5" : "space-y-4 mt-4"}>
                    {homeList.length ? homeList.map((a, i) => <ActivityCard key={a.id} a={a} delay={i * 0.04} {...cardProps} />) :
                        <div className="text-center py-16 font-bold" style={{ color: MUTED }}><div className="text-5xl mb-2">🔍</div>找不到符合的活動</div>}
                </div>
            </div>
        );
    }

    function renderStats(desktop) {
        const rep = meUser?.rep ?? 90;
        const hist = meUser?.history || [];
        const total = hist.length;
        const avg = total ? (hist.reduce((s, h) => s + h.stars, 0) / total) : 0;
        const hosted = activities.filter((a) => a.hostBy === me).length;
        const five = hist.filter((h) => h.stars === 5).length;

        // 評分分佈
        const starDist = [5, 4, 3, 2, 1].map((s) => ({ name: `${s}★`, count: hist.filter((h) => h.stars === s).length, star: s }));
        // 類別佔比
        const catMap = {};
        hist.forEach((h) => { catMap[h.cat] = (catMap[h.cat] || 0) + 1; });
        const catData = Object.entries(catMap).map(([id, v]) => ({ name: catOf(id).label, value: v }));
        // 評分趨勢（依日期由舊到新）
        const trend = [...hist].sort((a, b) => a.date.localeCompare(b.date)).map((h) => ({ date: h.date.slice(5), stars: h.stars }));

        const boxes = [
            [Target, total, "完成場次", "#e8f1fb", BLUE],
            [Megaphone, hosted, "開團場次", "#e7f7ee", GREEN_DK],
            [Star, total ? avg.toFixed(1) : "—", "平均評分", "#fde9ef", "#d05a78"],
            [Trophy, five, "五星好評", "#fff4e0", "#d8862a"],
        ];

        return (
            <div className="space-y-4">
                <h2 className="text-2xl font-extrabold pt-3" style={{ color: INK }}>我的戰績分析</h2>

                {/* Hero */}
                <div className="rounded-3xl p-6 text-white flex items-center justify-between shadow-lg mt-5" style={{ background: `linear-gradient(135deg,${BLUE2},${BLUE_DK})` }}>
                    <div><div style={{ fontFamily: "'Baloo 2'", fontSize: 46, fontWeight: 800, lineHeight: 1 }}>{total + hosted}</div><div className="font-bold opacity-90 mt-1">累積揪團場次</div></div>
                    <div className="rounded-2xl px-4 py-3 text-center" style={{ background: "rgba(255,255,255,.22)" }}><div className="text-3xl">🏅</div><div className="text-sm mt-1">優良揪友</div></div>
                </div>

                {/* 四宮格 */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {boxes.map((s, i) => {
                        const IndirectList = s[0]
                        console.log(IndirectList);

                        return (
                            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-2 text-" style={{ background: s[3] }}><IndirectList size={20} /></div>
                                <div style={{ fontFamily: "'Baloo 2'", fontSize: 28, fontWeight: 800, color: INK }}>{s[1]}</div>
                                <div className="font-bold text-sm" style={{ color: MUTED }}>{s[2]}</div>
                            </div>
                        )
                    })}
                </div>

                {/* 圖表區 */}
                <div className={desktop ? "grid grid-cols-2 gap-4" : "space-y-4"}>
                    {/* 評分分佈 */}
                    <div className="bg-white rounded-3xl p-5 shadow-sm">
                        <div className="font-extrabold mb-3 flex items-center gap-1.5" style={{ color: INK }}><Star size={17} style={{ color: "#ffc23d" }} fill="#ffc23d" />評分分佈</div>
                        <div style={{ width: "100%", height: 170 }}>
                            <ResponsiveContainer>
                                <BarChart data={starDist} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f5" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: MUTED }} axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: MUTED }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: "#f4f6f9" }} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 6px 18px rgba(0,0,0,.12)", fontSize: 13 }} />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={26}>
                                        {starDist.map((e, i) => <Cell key={i} fill={e.star >= 4 ? GREEN : e.star === 3 ? YELLOW : "#e08a8a"} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 類別佔比 */}
                    <div className="bg-white rounded-3xl p-5 shadow-sm">
                        <div className="font-extrabold mb-3 flex items-center gap-1.5" style={{ color: INK }}><BarChart3 size={17} style={{ color: BLUE }} />活動類別佔比</div>
                        {total ? (
                            <div className="flex items-center">
                                <div style={{ width: 150, height: 150 }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={38} outerRadius={66} paddingAngle={2}>
                                                {catData.map((e, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 6px 18px rgba(0,0,0,.12)", fontSize: 13 }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex-1 space-y-1.5 pl-2">
                                    {catData.map((e, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm font-bold" style={{ color: INK }}>
                                            <span className="w-3 h-3 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                            {e.name}<span className="ml-auto" style={{ color: MUTED }}>{e.value} 場</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : <div className="text-center py-10 font-bold" style={{ color: MUTED }}>尚無資料</div>}
                    </div>

                    {/* 評分趨勢 */}
                    <div className={"bg-white rounded-3xl p-5 shadow-sm" + (desktop ? " col-span-2" : "")}>
                        <div className="font-extrabold mb-3 flex items-center gap-1.5" style={{ color: INK }}><TrendingUp size={17} style={{ color: GREEN_DK }} />評分趨勢</div>
                        {trend.length ? (
                            <div style={{ width: "100%", height: 180 }}>
                                <ResponsiveContainer>
                                    <AreaChart data={trend} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                                        <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={GREEN} stopOpacity={0.5} /><stop offset="100%" stopColor={GREEN} stopOpacity={0} /></linearGradient></defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f5" />
                                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: MUTED }} axisLine={false} tickLine={false} />
                                        <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: MUTED }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 6px 18px rgba(0,0,0,.12)", fontSize: 13 }} />
                                        <Area type="monotone" dataKey="stars" stroke={GREEN_DK} strokeWidth={3} fill="url(#g1)" dot={{ r: 4, fill: GREEN_DK }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : <div className="text-center py-10 font-bold" style={{ color: MUTED }}>完成活動評分後即可看到趨勢</div>}
                    </div>
                </div>

                {/* 信譽積分 */}
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                    <div className="font-extrabold mb-3" style={{ color: INK }}>信譽積分</div>
                    <div className="h-4 rounded-full overflow-hidden" style={{ background: "#eef1f5" }}>
                        <div className="h-full rounded-full flex items-center justify-end pr-2 text-white text-xs font-bold" style={{ width: `${rep}%`, background: `linear-gradient(90deg,#5cd089,${GREEN})` }}>{rep}</div>
                    </div>
                    <div className="text-sm mt-3 font-semibold" style={{ color: MUTED }}>距離「鑽石揪友 🏆」還差 <b style={{ color: GREEN_DK }}>{100 - rep}</b> 分，準時出席就能加分！</div>
                </div>
            </div>
        );
    }

    function renderMine(desktop) {
        const filters = [["hosted", "發起活動"], ["pending", "審核中"], ["joined", "已成功參與"]];
        return (
            <div className="h-full">
                <h2 className="text-2xl font-extrabold pt-3 pb-3" style={{ color: INK }}>我的活動</h2>
                <div className="flex gap-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                    {filters.map(([id, label]) => (
                        <button key={id} onClick={() => setMineFilter(id)} className="shrink-0 px-4 py-2.5 rounded-2xl font-bold text-[15px] shadow-sm transition"
                            style={mineFilter === id ? { background: `linear-gradient(180deg,${BLUE2},${BLUE})`, color: "#fff" } : { background: "#fff", color: MUTED }}>{label}</button>
                    ))}
                </div>
                {/* <div className={desktop ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-4" : "space-y-4 mt-4"}> */}
                <div className="mt-4 h-auto flex self-center justify-center items-center flex-wrap gap-5">
                    {/* <div className="grid grid-cols-1 md:grid-cols-1 xl:grid-cols-3 gap-5 mt-5"> */}
                    {mineList.length ? mineList.map((a, i) => <ActivityCard key={a.id} a={a} delay={i * 0.04} {...cardProps} />) :
                        <div className="text-center py-16 font-bold" style={{ color: MUTED }}>
                            <div className="text-5xl mb-2">{mineFilter === "hosted" ? "📣" : mineFilter === "pending" ? "⏳" : "📂"}</div>
                            {mineFilter === "hosted" ? "還沒有開團，按「開揪！」來揪人" : mineFilter === "pending" ? "目前沒有審核中的報名" : "尚未成功參與任何活動"}
                        </div>}
                </div>
            </div>
        );
    }

    function renderProfile() {
        const rep = meUser?.rep ?? 90;
        return (
            <div className="space-y-4">
                <h2 className="text-2xl font-extrabold pt-3 pb-3" style={{ color: INK }}>個人設定</h2>
                <div className="rounded-3xl p-6 text-white flex items-center gap-4 shadow-lg justify-center" style={{ background: `linear-gradient(150deg,${BLUE2},${BLUE_DK})` }}>
                    <div className="w-[74px] h-[74px] rounded-full flex items-center justify-center text-4xl" style={{ background: "rgba(255,255,255,.25)" }}><User size={40} /></div>
                    <div><div className="text-2xl font-extrabold">{meUser?.name}</div><div className="opacity-85 text-sm mt-1">愛好打球、休閒娛樂等…</div></div>
                </div>
                <div className="bg-white rounded-3xl p-5 shadow-sm flex items-center gap-5 justify-center">
                    <div className="w-[92px] h-[92px] rounded-full flex items-center justify-center shrink-0" style={{ background: `conic-gradient(${GREEN} ${rep}%, #eaeef3 0)` }}>
                        <div className="w-[74px] h-[74px] rounded-full bg-white flex flex-col items-center justify-center">
                            <span style={{ fontFamily: "'Baloo 2'", fontSize: 26, fontWeight: 800, color: GREEN_DK }}>{rep}</span>
                            <span className="text-[11px] font-bold" style={{ color: MUTED }}>信譽積分</span>
                        </div>
                    </div>
                    <div><div className="font-extrabold" style={{ color: INK }}>優良揪友 🏅</div><div className="text-sm mt-1 leading-relaxed" style={{ color: MUTED }}>準時出席、不放鳥能累積信譽分數，分數越高越容易通過開團者審核。</div></div>
                </div>
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-extrabold flex items-center gap-1.5" style={{ color: INK }}><Star size={18} style={{ color: "#ffc23d" }} fill="#ffc23d" />歷史紀錄</span>
                        <span className="text-sm font-bold" style={{ color: MUTED }}>共 {meUser?.history?.length || 0} 場</span>
                    </div>
                    <HistoryList items={meUser?.history} />
                </div>
                {/* <div className="bg-white rounded-3xl overflow-hidden shadow-sm flex justify-center"> */}
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm ">
                    {[[User, "個人資料", () => showToast("編輯個人資料")], [Bell, "通知設定", () => showToast("通知設定")], [Bookmark, "我的揪團紀錄", () => setScreen("mine")]].map(([Icon, label, fn], i) => (
                        <button key={i} onClick={fn} className="w-full flex items-center gap-3 px-5 py-4 border-b font-bold " style={{ color: INK, borderColor: "#eef1f5" }}>
                            <Icon size={20} style={{ color: BLUE }} />{label}<ChevronRight size={18} className="ml-auto" style={{ color: "#c5cbd2" }} />
                        </button>
                    ))}
                    <button onClick={logout} className="w-full flex items-center gap-3 px-5 py-4 font-bold justify-center" style={{ color: "#e0607a" }}><LogOut size={20} />登出</button>
                </div>
            </div>
        );
    }

    function renderActive(desktop) {
        if (screen === "home") return renderHome(desktop);
        if (screen === "stats") return renderStats(desktop);
        if (screen === "mine") return renderMine(desktop);
        if (screen === "profile") return renderProfile();
        return null;
    }

    /* ---------- 登入 / 註冊畫面 ---------- */
    function renderAuth() {
        const reg = authMode === "register";
        const seg = (id, label) => (
            <button onClick={() => setAuthMode(id)} className="flex-1 py-2.5 rounded-2xl font-extrabold transition" style={authMode === id ? { background: "#fff", color: BLUE_DK, boxShadow: "0 4px 12px rgba(60,90,140,.12)" } : { color: MUTED }}>{label}</button>
        );
        return (
            <div className="w-full flex items-center justify-center p-5" style={{ minHeight: 520 }}>
                <div className="w-full p-7 shadow-xl" style={{ maxWidth: 348, borderRadius: 28, background: "rgba(255,255,255,.72)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.85)" }}>
                    <img src={LOGO} alt="logo" style={{ width: 84, height: 84, borderRadius: "24%", objectFit: "cover", margin: "auto", display: "block" }} />
                    <div className="text-center text-2xl font-extrabold" style={{ color: INK }}>揪是要聚</div>
                    <div className="text-center text-sm mb-5" style={{ color: MUTED }}>揪團、揪咖，揪是要聚！</div>

                    {/* 登入 / 註冊 切換 */}
                    <div className="flex gap-1 p-1 rounded-2xl mb-5" style={{ background: "#e9eef4" }}>
                        {seg("login", "登入")}
                        {seg("register", "註冊")}
                    </div>

                    {reg ? (
                        <>
                            <Field placeholder="暱稱" value={regForm.name} onChange={(v) => setRegForm({ ...regForm, name: v })} />
                            <Field placeholder="帳號" value={regForm.account} onChange={(v) => setRegForm({ ...regForm, account: v })} />
                            <Field placeholder="密碼（至少 4 碼）" type="password" value={regForm.password} onChange={(v) => setRegForm({ ...regForm, password: v })} />
                            <Field placeholder="確認密碼" type="password" value={regForm.confirm} onChange={(v) => setRegForm({ ...regForm, confirm: v })} />
                            <button onClick={doRegister} className="w-full py-2 rounded-2xl text-white font-extrabold text-lg mt-1 shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>註 冊</button>
                        </>
                    ) : (
                        <>
                            <Field placeholder="帳號" value={loginForm.account} onChange={(v) => setLoginForm({ ...loginForm, account: v })} />
                            <Field placeholder="密碼" type="password" value={loginForm.password} onChange={(v) => setLoginForm({ ...loginForm, password: v })} />
                            <button onClick={doLogin} className="w-full py-2 rounded-2xl text-white font-extrabold text-lg mt-1 shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>登 入</button>
                            <button onClick={() => showToast("已寄出重設密碼信件")} className="w-full text-center mt-3 font-bold text-sm tracking-wide" style={{ color: MUTED }}>忘記密碼？</button>
                        </>
                    )}

                    {/* 分隔線 */}
                    <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px" style={{ background: "#d7dde5" }} />
                        <span className="text-sm font-bold" style={{ color: MUTED }}>或</span>
                        <div className="flex-1 h-px" style={{ background: "#d7dde5" }} />
                    </div>

                    {/* Google 登入 */}
                    <button onClick={googleLogin} className="w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2.5 bg-white" style={{ color: "#3c4043", boxShadow: "0 2px 10px rgba(60,90,140,.12)", border: "1px solid #e3e7ee" }}>
                        <GoogleIcon size={20} />使用 Google 帳號{reg ? "註冊" : "登入"}
                    </button>

                    <div className="text-center text-xs mt-4" style={{ color: MUTED }}>測試帳號 <b>demo</b>　密碼 <b>1234</b></div>
                </div>
            </div>
        );
    }

    /* ---------- 底部導覽（手機）/ 中央開揪鈕 ---------- */
    function bottomNav() {
        return (
            <div className="relative bg-white border-t flex px-2 pt-2.5 pb-6" style={{ borderColor: "#e7eaef", boxShadow: "0 -6px 20px rgba(60,90,140,.06)" }}>
                {NAV.slice(0, 2).map((n) => navItem(n))}
                <div className="flex-1 flex flex-col items-center justify-end relative">
                    <button onClick={openCreate} className="absolute flex items-center justify-center rounded-full text-white shadow-lg" style={{ top: -32, width: 60, height: 60, border: "4px solid #fff", background: `linear-gradient(135deg,${BLUE2},${BLUE_DK})` }}><img src={LOGO_white} alt="logo" style={{ width: 45, height: 45, borderRadius: "24%", objectFit: "cover", color: "white" }} /></button>
                    <span className="font-extrabold text-[12.5px]" style={{ color: BLUE }}>開揪！</span>
                </div>
                {NAV.slice(2).map((n) => navItem(n))}
            </div>
        );
    }
    function navItem(n) {
        const on = screen === n.id; const Icon = n.icon;
        return (
            <button key={n.id} onClick={() => setScreen(n.id)} className="flex-1 flex flex-col items-center gap-1 font-bold text-[12.5px]" style={{ color: on ? BLUE : "#b3b9c1" }}>
                <Icon size={24} />{n.label}
            </button>
        );
    }

    /* ---------- 頂部導覽（桌機）---------- */
    function topNav() {
        return (
            <div className="flex items-center justify-between bg-white rounded-3xl px-5 py-3 shadow mb-6">
                <div className="flex items-center gap-3">
                    <img src={LOGO} alt="logo" style={{ width: 46, height: 46, borderRadius: "24%", objectFit: "cover" }} />
                    <span className="text-xl font-extrabold" style={{ color: INK }}>揪是要聚</span>
                </div>
                <div className="flex items-center gap-1">
                    {NAV.map((n) => {
                        const on = screen === n.id; const Icon = n.icon;
                        return <button key={n.id} onClick={() => setScreen(n.id)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-bold transition" style={on ? { background: SOFT, color: BLUE_DK } : { color: MUTED }}><Icon size={18} />{n.label}</button>;
                    })}
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={openCreate} className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-white font-extrabold shadow" style={{ background: `linear-gradient(135deg,${BLUE2},${BLUE_DK})` }}><Plus size={18} />開揪！</button>
                    <button onClick={() => setScreen("profile")} className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: `linear-gradient(135deg,${BLUE2},${BLUE})` }}>{meUser?.name?.[0]}</button>
                </div>
            </div>
        );
    }

    /* =============================================================== */
    /*  外層 render                                                     */
    /* =============================================================== */
    return (
        <div className="w-full min-h-screen flex flex-col items-center py-6" style={{ background: "#c8cfd9", fontFamily: "'Noto Sans TC',sans-serif" }}>
            {/* Demo 工具列：切換手機 / 電腦版 */}
            <div className="flex items-center gap-2 mb-5 bg-white rounded-full p-1.5 shadow">
                <button onClick={() => setView("mobile")} className="flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-sm" style={view === "mobile" ? { background: BLUE, color: "#fff" } : { color: MUTED }}><Smartphone size={16} />手機版</button>
                <button onClick={() => setView("desktop")} className="flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-sm" style={view === "desktop" ? { background: BLUE, color: "#fff" } : { color: MUTED }}><Monitor size={16} />電腦版</button>
            </div>

            {view === "mobile" ? (
                <div style={{ width: "100%", maxWidth: 412 }}>
                    <div className="relative flex flex-col overflow-hidden shadow-2xl pt-5" style={{ height: 788, background: BG, borderRadius: 44, border: "11px solid #14171c" }}>
                        {me ? (
                            <>
                                <div className="flex-1 overflow-y-auto px-4 pb-4" style={{ scrollbarWidth: "none" }}>{renderActive(false)}</div>
                                {bottomNav()}
                            </>
                        ) : (
                            <div className="flex-1 overflow-y-auto flex justify-center" style={{ background: "linear-gradient(135deg,rgba(122,169,224,.18),rgba(91,145,212,.05))" }}>{renderAuth()}</div>
                        )}
                        {/* toast */}
                        {toast && <div className="absolute left-1/2 -translate-x-1/2 px-5 py-3 rounded-full text-white font-bold text-sm shadow-lg" style={{ bottom: 110, background: "rgba(30,35,44,.92)", animation: "rise .3s" }}>{toast}</div>}
                    </div>
                </div>
            ) : (
                <div className="w-full max-w-6xl px-4">
                    {me ? (<>{topNav()}<div>{renderActive(true)}</div></>) : <div className="flex justify-center pt-6">{renderAuth()}</div>}
                    {toast && <div className="fixed left-1/2 -translate-x-1/2 bottom-8 px-6 py-3 rounded-full text-white font-bold shadow-lg z-50" style={{ background: "rgba(30,35,44,.92)" }}>{toast}</div>}
                </div>
            )}

            {/* =================== 共用彈窗 =================== */}
            {/* 參與確認 */}
            {joinTarget && (
                <Overlay>
                    <div className="bg-white rounded-3xl p-7 w-full shadow-2xl" style={{ maxWidth: 360, animation: "rise .3s" }}>
                        <div className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-white text-5xl font-extrabold" style={{ background: "#cfd4da" }}>?</div>
                        <div className="text-center text-xl font-extrabold my-5" style={{ color: INK }}>確定要參與此活動嗎？</div>
                        <div className="flex gap-4">
                            <button onClick={() => setJoinTarget(null)} className="flex-1 py-3.5 rounded-2xl font-extrabold shadow" style={{ background: "#fff", color: INK }}>取消</button>
                            <button onClick={confirmJoin} className="flex-1 py-3.5 rounded-2xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,#5cd089,${GREEN})` }}>確認</button>
                        </div>
                    </div>
                </Overlay>
            )}

            {/* 評分 */}
            {rateTarget && (
                <Overlay>
                    <div className="bg-white rounded-3xl p-7 w-full shadow-2xl" style={{ maxWidth: 360, animation: "rise .3s" }}>
                        <div className="text-center text-xl font-extrabold mb-4" style={{ color: INK }}>給此次活動評分數吧！</div>
                        <div className="flex justify-center gap-2 mb-5">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <button key={i} onClick={() => submitRate(i)}><Star size={42} style={{ color: i <= rating ? "#ffc23d" : "#d7dbe1" }} fill={i <= rating ? "#ffc23d" : "#d7dbe1"} /></button>
                            ))}
                        </div>
                        <button onClick={() => { setRateTarget(null); setRating(0); }} className="w-full text-center font-bold underline" style={{ color: MUTED }}>下次再說</button>
                    </div>
                </Overlay>
            )}

            {/* 活動審核（信譽機制）*/}
            {reviewActId != null && (() => {
                const apps = DB.applicantsFor(reviewActId);
                return (
                    <Overlay>
                        <div className="bg-white rounded-3xl p-5 w-full shadow-2xl flex flex-col" style={{ maxWidth: 400, maxHeight: "85%", animation: "rise .3s" }}>
                            <h2 className="text-center text-2xl font-extrabold mb-4" style={{ color: INK }}>活動審核</h2>
                            <div className="flex-1 overflow-y-auto space-y-4">
                                {apps.length ? apps.map(({ app, user }) => (
                                    <div key={app.id} className="rounded-2xl p-4 flex gap-3 items-center shadow-sm" style={{ background: "#f8fafc" }}>
                                        {/* <button onClick={() => setUserDetail(user)} className="w-14 h-14 rounded-full border-2 flex items-center justify-center shrink-0 overflow-hidden" style={{ borderColor: INK, color: INK }}>
                                            {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : <User size={28} />}
                                        </button> */}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center"><button onClick={() => setUserDetail(user)} className="font-extrabold" style={{ color: INK }}>{user.name}</button><span className="font-bold text-sm" style={{ color: BLUE }}>信譽積分：{user.rep}</span></div>
                                            <div className="text-sm my-1 py-2" style={{ color: MUTED }}>{user.bio}</div>
                                            <div className="flex justify-between items-center ">
                                                <button onClick={() => setUserDetail(user)} className="text-xs font-bold flex items-center gap-0.5" style={{ color: BLUE_DK }}>查看歷史紀錄<ChevronRight size={14} /></button>
                                                <div className="flex gap-1 mt-1">
                                                    <button onClick={() => { DB.decide(app.id, false); bump(); showToast(`已婉拒 ${user.name}`); }} className="px-4 py-1.5 rounded-xl font-bold text-sm shadow-sm" style={{ background: "#fff", color: MUTED }}>拒絕</button>
                                                    <button onClick={() => { DB.decide(app.id, true); bump(); showToast(`已同意 ${user.name} 加入`); }} className="px-4 py-1.5 rounded-xl font-bold text-sm text-white" style={{ background: BLUE }}>同意</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )) : <div className="text-center py-12 font-bold" style={{ color: MUTED }}><div className="text-5xl mb-2">✅</div>目前沒有待審核的報名</div>}
                            </div>
                            <div className="flex gap-4 mt-4">
                                <button onClick={() => setReviewActId(null)} className="flex-1 py-2 rounded-xl font-extrabold shadow" style={{ background: "#fff", color: INK }}>關閉</button>
                                <button onClick={() => { DB.approveAll(reviewActId); bump(); setReviewActId(null); showToast("已全部審核通過！"); }} className="flex-1 py-2 rounded-xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>全部確認</button>
                            </div>
                        </div>
                    </Overlay>
                );
            })()}

            {/* 建立活動 */}
            {createOpen && (
                <Overlay>
                    <div className="bg-white rounded-3xl p-6 w-full shadow-2xl flex flex-col" style={{ maxWidth: 440, maxHeight: "90%", animation: "rise .3s" }}>
                        <h2 className="text-center text-2xl font-extrabold mb-4" style={{ color: INK }}>建立活動</h2>
                        <div className="flex-1 overflow-y-auto pr-1 space-y-4" style={{ scrollbarWidth: "thin" }}>
                            {/* 類別：橫向滑動 */}
                            <div>
                                <label className="font-bold block mb-2" style={{ color: INK }}>活動類別</label>
                                <div className="flex gap-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                                    {CATS.map((c) => (
                                        <button key={c.id} onClick={() => setForm({ ...form, cat: c.id })} className="shrink-0 px-4 py-2.5 rounded-2xl font-bold text-[15px] transition"
                                            style={form.cat === c.id ? { background: SOFT, color: BLUE_DK, boxShadow: `inset 0 0 0 2px ${BLUE}` } : { background: "#f4f6f9", color: MUTED }}>
                                            <span className="mr-1">{c.icon}</span>{c.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {/* 名稱 */}
                            <div>
                                <label className="font-bold block mb-2" style={{ color: INK }}>活動名稱</label>
                                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="例：雲科羽球館雙打" className="w-full rounded-2xl px-4 py-3.5 outline-none text-base" style={{ background: "#f4f6f9", color: INK }} />
                            </div>
                            {/* 時間：開始 / 結束 */}
                            <div>
                                <label className="font-bold block mb-2" style={{ color: INK }}>活動時間</label>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                        <div className="text-xs mb-1" style={{ color: MUTED }}>開始</div>
                                        <input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="w-full rounded-2xl px-4 py-3 outline-none text-base" style={{ background: "#f4f6f9", color: INK }} />
                                    </div>
                                    <span className="pt-5 font-bold" style={{ color: MUTED }}>~</span>
                                    <div className="flex-1">
                                        <div className="text-xs mb-1" style={{ color: MUTED }}>結束</div>
                                        <input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} className="w-full rounded-2xl px-4 py-3 outline-none text-base" style={{ background: "#f4f6f9", color: INK }} />
                                    </div>
                                </div>
                            </div>
                            {/* 地點：Google Maps 選擇 */}
                            <div>
                                <label className="font-bold block mb-2" style={{ color: INK }}>活動地點</label>
                                <div className="flex gap-2">
                                    <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="點右側按鈕從地圖選擇" className="flex-1 rounded-2xl px-4 py-3.5 outline-none text-base" style={{ background: "#f4f6f9", color: INK }} />
                                    <button onClick={() => setLocOpen(true)} className="px-4 rounded-2xl text-white font-bold shrink-0 flex items-center gap-1" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}><MapPin size={18} />地圖</button>
                                </div>
                            </div>
                            {/* 人數 */}
                            <div>
                                <label className="font-bold block mb-2" style={{ color: INK }}>人數限制</label>
                                <div className="flex items-center justify-center gap-5">
                                    <button onClick={() => setForm({ ...form, cap: Math.max(2, form.cap - 1) })} className="w-12 h-12 rounded-full text-white text-2xl shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>−</button>
                                    <div className="w-28 text-center rounded-2xl py-3 text-2xl font-extrabold" style={{ background: "#f4f6f9", color: INK, fontFamily: "'Baloo 2'" }}>{form.cap}</div>
                                    <button onClick={() => setForm({ ...form, cap: Math.min(50, form.cap + 1) })} className="w-12 h-12 rounded-full text-white text-2xl shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>+</button>
                                </div>
                            </div>
                            {/* 發起者留言 */}
                            <div>
                                <label className="font-bold block mb-2 flex items-center gap-1.5" style={{ color: INK }}><MessageSquare size={16} />給參與者的話</label>
                                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={3} placeholder="例：自由參加，歡迎來打球流流汗！記得帶水～" className="w-full rounded-2xl px-4 py-3 outline-none text-base resize-none" style={{ background: "#f4f6f9", color: INK }} />
                            </div>
                        </div>
                        <div className="flex gap-4 mt-4">
                            <button onClick={() => setCreateOpen(false)} className="flex-1 py-3.5 rounded-2xl font-extrabold shadow" style={{ background: "#fff", color: INK }}>取消</button>
                            <button onClick={submitCreate} className="flex-1 py-3.5 rounded-2xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>確認</button>
                        </div>
                    </div>
                </Overlay>
            )}

            {/* 其他使用者：歷史紀錄 */}
            {userDetail && (() => {
                const uHist = DB.historyOf(userDetail.id);
                return (
                    <div className="fixed inset-0 flex items-center justify-center p-5" style={{ background: "rgba(40,46,56,.55)", zIndex: 60 }}>
                        <div className="bg-white rounded-3xl w-full shadow-2xl flex flex-col" style={{ maxWidth: 380, maxHeight: "85%", animation: "rise .3s" }}>
                            <div className="p-6 pb-4 text-white rounded-t-3xl" style={{ background: `linear-gradient(150deg,${BLUE2},${BLUE_DK})` }}>
                                <div className="flex items-center gap-3">
                                    <div className="w-16 h-16 rounded-full flex items-center justify-center shrink-0 overflow-hidden" style={{ background: "rgba(255,255,255,.25)" }}>{userDetail.avatar ? <img src={userDetail.avatar} alt="" className="w-full h-full object-cover" /> : <User size={34} />}</div>
                                    <div className="flex-1">
                                        <div className="text-xl font-extrabold">{userDetail.name}</div>
                                        <div className="text-sm opacity-90">{userDetail.bio || "這位揪友還沒有自我介紹"}</div>
                                    </div>
                                </div>
                                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-sm" style={{ background: "rgba(255,255,255,.22)" }}>🏅 信譽積分 {userDetail.rep}</div>
                            </div>
                            <div className="px-5 pt-4 pb-2 flex items-center justify-between">
                                <span className="font-extrabold flex items-center gap-1.5" style={{ color: INK }}><Star size={18} style={{ color: "#ffc23d" }} fill="#ffc23d" />歷史紀錄</span>
                                <span className="text-sm font-bold" style={{ color: MUTED }}>共 {uHist.length} 場</span>
                            </div>
                            <div className="px-5 flex-1 overflow-y-auto"><HistoryList items={uHist} /></div>
                            <div className="p-5 pt-3">
                                <button onClick={() => setUserDetail(null)} className="w-full py-3.5 rounded-2xl font-extrabold text-white shadow" style={{ background: `linear-gradient(180deg,${BLUE2},${BLUE})` }}>關閉</button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            <LocationPicker open={locOpen} gmReady={gmReady} onClose={() => setLocOpen(false)} onSelect={(p) => setForm({ ...form, location: p.name, lat: p.lat, lng: p.lng })} />
        </div>
    );
}

function Overlay({ children }) {
    return <div className="fixed inset-0 z-40 flex items-center justify-center p-5" style={{ background: "rgba(40,46,56,.5)" }}>{children}</div>;
}

function Chip({ active, onClick, label, icon }) {
    return (
        <button onClick={onClick} className="shrink-0 px-4 py-2.5 rounded-2xl font-bold shadow-sm transition" style={active ? { background: `linear-gradient(180deg,${BLUE2},${BLUE})`, color: "#fff", fontSize: 15 } : { background: "#fff", color: MUTED, fontSize: 15 }}>
            <span className="mr-1">{icon}</span>{label}
        </button>
    );
}

function Field({ placeholder, value, onChange, type = "text" }) {
    return (
        <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
            className="w-full bg-white rounded-2xl px-4 py-2 mb-3.5 outline-none  shadow-sm" style={{ color: INK }} />
    );
}

function StarRow({ n, size = 15 }) {
    return (
        <span className="inline-flex shrink-0">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={size} style={{ color: i <= n ? "#ffc23d" : "#d7dbe1" }} fill={i <= n ? "#ffc23d" : "#d7dbe1"} />
            ))}
        </span>
    );
}

function HistoryList({ items }) {
    if (!items || !items.length)
        return <div className="text-center py-7 font-bold" style={{ color: MUTED }}><div className="text-4xl mb-1">📭</div>還沒有歷史紀錄<br /><span className="text-sm font-normal">完成活動並評分後就會出現在這裡</span></div>;
    return (
        <div className="space-y-2">
            {items.map((h, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-2xl" style={{ background: "#f8fafc" }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: catOf(h.cat).grad }}>{catOf(h.cat).icon}</div>
                    <div className="flex-1 min-w-0">
                        <div className="font-bold truncate" style={{ color: INK }}>{h.title}</div>
                        <div className="text-xs" style={{ color: MUTED }}>{h.date}</div>
                    </div>
                    <StarRow n={h.stars} />
                </div>
            ))}
        </div>
    );
}