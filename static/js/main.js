/**
 * DayPilot AI - Global Frontend Script
 * Handles responsive mobile navigation and live date formatting.
 */

document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("daypilot_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const themeBtn = document.getElementById("sidebar-theme-toggle");
    const updateBtn = (t) => {
        if (themeBtn) themeBtn.textContent = t === "light" ? "🌙 Dark Mode" : "☀️ Light Mode";
    };
    updateBtn(savedTheme);
    themeBtn?.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        localStorage.setItem("daypilot_theme", next);
        document.documentElement.setAttribute("data-theme", next);
        updateBtn(next);
    });

    const I18N = {
        hi: { Dashboard: "डैशबोर्ड", "My Tasks": "मेरे कार्य", "AI Assistant": "AI सहायक", Calendar: "कैलेंडर", Emails: "ईमेल", Settings: "सेटिंग्स" },
        te: { Dashboard: "డాష్‌బోర్డ్", "My Tasks": "నా పనులు", "AI Assistant": "AI సహాయకుడు", Calendar: "క్యాలెండర్", Emails: "ఈమెయిల్స్", Settings: "సెట్టింగ్‌లు" },
        ta: { Dashboard: "டாஷ்போர்டு", "My Tasks": "என் பணிகள்", "AI Assistant": "AI உதவியாளர்", Calendar: "நாள்காட்டி", Emails: "மின்னஞ்சல்கள்", Settings: "அமைப்புகள்" },
        kn: { Dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", "My Tasks": "ನನ್ನ ಕಾರ್ಯಗಳು", "AI Assistant": "AI ಸಹಾಯಕ", Calendar: "ಕ್ಯಾಲೆಂಡರ್", Emails: "ಇಮೇಲ್‌ಗಳು", Settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು" },
        ml: { Dashboard: "ഡാഷ്ബോർഡ്", "My Tasks": "എന്റെ ജോലികൾ", "AI Assistant": "AI സഹായി", Calendar: "കലണ്ടർ", Emails: "ഇമെയിലുകൾ", Settings: "ക്രമീകരണങ്ങൾ" },
        ur: { Dashboard: "ڈیش بورڈ", "My Tasks": "میرے کام", "AI Assistant": "AI اسسٹنٹ", Calendar: "کیلنڈر", Emails: "ای میلز", Settings: "ترتیبات" },
        bn: { Dashboard: "ড্যাশবোর্ড", "My Tasks": "আমার কাজ", "AI Assistant": "AI সহায়ক", Calendar: "ক্যালেন্ডার", Emails: "ইমেল", Settings: "সেটিংস" },
        mr: { Dashboard: "डॅशबोर्ड", "My Tasks": "माझी कामे", "AI Assistant": "AI सहाय्यक", Calendar: "कॅलेंडर", Emails: "ईमेल", Settings: "सेटिंग्ज" },
    };
    const lang = localStorage.getItem("daypilot_language") || "en";
    const dict = I18N[lang];
    if (dict) {
        document.querySelectorAll(".nav-item span, .page-heading").forEach((el) => {
            const txt = el.textContent.trim();
            if (dict[txt]) el.textContent = dict[txt];
        });
    }

    if ("Notification" in window) {
        const notifyUser = async () => {
            if (Notification.permission === "default") {
                await Notification.requestPermission();
            }
            if (Notification.permission !== "granted" || sessionStorage.getItem("daypilot_notified")) return;
            sessionStorage.setItem("daypilot_notified", "1");
            const hr = new Date().getHours();
            const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
            const now = new Date();
            const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
            let msg = `${greet}!`;
            try {
                const [eR, tR] = await Promise.all([fetch("/api/events"), fetch("/api/tasks")]);
                const eCount = eR.ok ? ((await eR.json()).events || []).filter((e) => e.event_date === todayStr).length : 0;
                const tCount = tR.ok ? ((await tR.json()).tasks || []).filter((t) => t.deadline === todayStr && t.status !== "completed").length : 0;
                msg = `${greet}! Today: ${eCount} event(s) and ${tCount} deadline(s).`;
            } catch {}
            if (Notification.permission === "granted") {
                new Notification("DayPilot AI", { body: msg });
            }
            const toast = document.createElement("div");
            toast.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:4000;background:#131929;color:#f8fafc;border:1px solid rgba(139,92,246,0.45);border-left:4px solid #8b5cf6;border-radius:12px;padding:12px 16px;box-shadow:0 12px 30px rgba(0,0,0,0.35);font-size:13px;max-width:320px;";
            toast.innerHTML = `<strong style="color:#c4b5fd;">✦ DayPilot AI</strong><div style="margin-top:3px;">${msg}</div>`;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 6000);
        };
        notifyUser();
    }
    initLiveDate();
    initMobileSidebar();
});

function initLiveDate() {
    const dateElement = document.getElementById("live-current-date");
    if (!dateElement) return;

    const now = new Date();
    const formatted = now.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });
    dateElement.textContent = formatted;
}

function initMobileSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const openBtn = document.getElementById("mobile-menu-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");

    if (!sidebar || !backdrop || !openBtn || !closeBtn) return;

    const navLinks = sidebar.querySelectorAll(".nav-item");
    const desktopQuery = window.matchMedia("(min-width: 1025px)");

    const setMenuState = (isOpen) => {
        sidebar.classList.toggle("open", isOpen);
        backdrop.classList.toggle("visible", isOpen);
        openBtn.setAttribute("aria-expanded", String(isOpen));
        backdrop.setAttribute("aria-hidden", String(!isOpen));
        document.body.style.overflow = isOpen ? "hidden" : "";
    };

    const openMenu = () => setMenuState(true);
    const closeMenu = () => setMenuState(false);

    openBtn.addEventListener("click", () => {
        const isOpen = sidebar.classList.contains("open");
        setMenuState(!isOpen);
    });

    closeBtn.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);

    // Close drawer cleanly after selecting a route on mobile/tablet
    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            if (!desktopQuery.matches) {
                closeMenu();
            }
        });
    });

    // Ensure body scroll lock resets if resized back to desktop
    desktopQuery.addEventListener("change", (event) => {
        if (event.matches && sidebar.classList.contains("open")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar.classList.contains("open")) {
            closeMenu();
            openBtn.focus();
        }
    });
}


window.formatTime12h = function (timeStr) {
    if (!timeStr || typeof timeStr !== "string") return timeStr || "";
    const parts = timeStr.trim().split(":");
    if (parts.length < 2) return timeStr;
    const hour = parseInt(parts[0], 10);
    const minute = parseInt(parts[1], 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return timeStr;
    const period = hour < 12 ? "AM" : "PM";
    const hour12 = String(hour % 12 || 12).padStart(2, "0");
    const minStr = String(minute).padStart(2, "0");
    return `${hour12}:${minStr} ${period}`;
};
