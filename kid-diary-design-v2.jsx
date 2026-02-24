import { useState, useEffect, useRef } from "react";

// ============================================================
// 小日记 Lite — 清新扁平设计（Duolingo / Google 风）
// 明快蓝绿橙高饱和，大圆角，扁平卡片，活泼有趣
// ============================================================

const MOCK_CHILD = { id: "1", nickname: "小豆子", birthday: "2019-05-12", avatar: "🐻" };
const MOCK_DIARIES = [
  { id: "1", date: "2026-02-24", content: "今天我和妈妈去了公园！我看到了一只大大的狗狗，毛毛的，好可爱呀！我还在滑梯上滑了好多次，风吹在脸上凉凉的。妈妈给我买了草莓冰淇淋，粉粉的，超级好吃！", moodEmoji: "😊", mood: "开心", color: "green" },
  { id: "2", date: "2026-02-23", content: "今天在幼儿园画画课，老师教我们画大树。我画了一棵超级大的树，上面有好多小鸟。小明说我画得好看，我好开心呀！下午还和小花一起玩了积木。", moodEmoji: "🤩", mood: "超棒", color: "blue" },
  { id: "3", date: "2026-02-22", content: "今天下雨了不能出去玩，有点无聊。不过爸爸陪我在家里搭了一个好大的乐高城堡！搭了好久好久，搭完的时候我好有成就感。", moodEmoji: "😌", mood: "平静", color: "purple" },
  { id: "4", date: "2026-02-20", content: "今天摔了一跤，膝盖好疼。但是老师帮我贴了创可贴，上面有小恐龙的图案，好酷！后来我就不疼了。", moodEmoji: "😢", mood: "难过", color: "orange" },
];
const MOCK_MESSAGES = [
  { role: "assistant", content: "嗨小豆子！今天过得怎么样呀？" },
  { role: "user", content: "开心！我今天去公园了！" },
  { role: "assistant", content: "哇去公园啦！你在公园玩了什么呢？" },
  { role: "user", content: "我在滑梯上滑了好多次！还看到一只大狗狗！" },
  { role: "assistant", content: "好有趣！大狗狗长什么样呀？" },
];
const EMOTIONS = [
  { emoji: "😊", label: "开心", bg: "#DCFCE7", color: "#16A34A" },
  { emoji: "😢", label: "难过", bg: "#DBEAFE", color: "#2563EB" },
  { emoji: "😠", label: "生气", bg: "#FEE2E2", color: "#DC2626" },
  { emoji: "😨", label: "害怕", bg: "#F3E8FF", color: "#9333EA" },
  { emoji: "🤩", label: "惊喜", bg: "#FEF9C3", color: "#CA8A04" },
  { emoji: "😌", label: "平静", bg: "#E0F2FE", color: "#0284C7" },
];
const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐨", "🐯", "🦁", "🐸", "🐱", "🐶", "🦄", "🐧"];
const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

const C = {
  green: "#22C55E", greenLight: "#DCFCE7", greenDark: "#16A34A",
  blue: "#3B82F6", blueLight: "#DBEAFE", blueDark: "#1D4ED8",
  orange: "#F97316", orangeLight: "#FFEDD5", orangeDark: "#C2410C",
  purple: "#A855F7", purpleLight: "#F3E8FF", purpleDark: "#7E22CE",
  yellow: "#EAB308", yellowLight: "#FEF9C3",
  red: "#EF4444", redLight: "#FEE2E2",
  bg: "#F8FAFC", card: "#FFFFFF",
  text: "#1E293B", textSub: "#64748B", textLight: "#94A3B8",
  border: "#E2E8F0",
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${WEEKDAYS[d.getDay()]}`;
}

// --- Floating shapes background ---
function ShapesBg() {
  const shapes = [
    { type: "circle", size: 56, x: "8%", y: "12%", color: C.greenLight, delay: 0 },
    { type: "circle", size: 36, x: "85%", y: "8%", color: C.blueLight, delay: 0.8 },
    { type: "square", size: 28, x: "75%", y: "30%", color: C.orangeLight, delay: 1.5 },
    { type: "circle", size: 44, x: "12%", y: "55%", color: C.purpleLight, delay: 0.4 },
    { type: "square", size: 32, x: "90%", y: "65%", color: C.yellowLight, delay: 1.2 },
    { type: "circle", size: 24, x: "50%", y: "85%", color: C.greenLight, delay: 2 },
    { type: "triangle", size: 30, x: "35%", y: "15%", color: C.orangeLight, delay: 0.6 },
    { type: "circle", size: 20, x: "65%", y: "50%", color: C.blueLight, delay: 1.8 },
  ];
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      {shapes.map((s, i) => (
        <div key={i} style={{
          position: "absolute", left: s.x, top: s.y,
          width: s.size, height: s.size,
          background: s.color,
          borderRadius: s.type === "circle" ? "50%" : s.type === "square" ? "8px" : "0",
          clipPath: s.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
          opacity: 0.6,
          animation: `floatShape ${4 + i * 0.5}s ease-in-out infinite`,
          animationDelay: `${s.delay}s`,
          transform: `rotate(${i * 15}deg)`,
        }} />
      ))}
    </div>
  );
}

// --- Pill button ---
function PillBtn({ children, primary, disabled, onClick, style: sx }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "14px 24px", borderRadius: "16px", border: "none",
      fontSize: "16px", fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "'Noto Sans SC', sans-serif",
      background: disabled ? C.border : primary ? C.green : "white",
      color: disabled ? C.textLight : primary ? "white" : C.text,
      boxShadow: primary && !disabled ? `0 4px 0 ${C.greenDark}` : `0 4px 0 ${C.border}`,
      transform: "translateY(0)",
      transition: "all 0.1s",
      ...sx,
    }} />
  );
}

// ============================================================
// Page 1: Setup
// ============================================================
function SetupPage({ onComplete }) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🐻");
  const [birthday, setBirthday] = useState("");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", background: C.bg, position: "relative" }}>
      <ShapesBg />
      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: "400px" }}>
        {/* Progress bar */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "32px" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              flex: 1, height: "6px", borderRadius: "3px",
              background: i <= step ? C.green : C.border,
              transition: "background 0.4s",
            }} />
          ))}
        </div>

        {step === 0 && (
          <div style={{ animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "24px",
              background: C.greenLight, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "40px", margin: "0 auto 20px",
              boxShadow: `0 6px 0 ${C.green}33`,
            }}>⭐</div>
            <h1 style={{ textAlign: "center", fontSize: "26px", fontWeight: 800, color: C.text, marginBottom: "4px", fontFamily: "'Noto Sans SC', sans-serif" }}>
              欢迎来到小日记！
            </h1>
            <p style={{ textAlign: "center", color: C.textSub, fontSize: "15px", marginBottom: "28px" }}>
              我是小星星，来和我一起记录每一天吧
            </p>
            <div style={{ background: "white", borderRadius: "20px", padding: "24px", border: `2px solid ${C.border}`, boxShadow: `0 4px 0 ${C.border}` }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: 700, color: C.textSub, marginBottom: "8px" }}>你叫什么名字呀？</label>
              <input value={nickname} onChange={e => setNickname(e.target.value)} placeholder="输入你的小名…" maxLength={8}
                style={{
                  width: "100%", padding: "14px 16px", borderRadius: "12px",
                  border: `2px solid ${C.border}`, fontSize: "18px", fontWeight: 600,
                  outline: "none", color: C.text, background: C.bg,
                  fontFamily: "'Noto Sans SC', sans-serif", boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = C.green}
                onBlur={e => e.target.style.borderColor = C.border}
              />
            </div>
            <div style={{ marginTop: "20px" }}>
              <PillBtn primary disabled={!nickname.trim()} onClick={() => nickname.trim() && setStep(1)} style={{ width: "100%" }}>
                继续 →
              </PillBtn>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
            <h2 style={{ textAlign: "center", fontSize: "24px", fontWeight: 800, color: C.text, marginBottom: "4px", fontFamily: "'Noto Sans SC', sans-serif" }}>
              选一个头像
            </h2>
            <p style={{ textAlign: "center", color: C.textSub, fontSize: "15px", marginBottom: "24px" }}>
              {nickname}，挑一个你喜欢的小动物！
            </p>
            <div style={{ background: "white", borderRadius: "20px", padding: "20px", border: `2px solid ${C.border}`, boxShadow: `0 4px 0 ${C.border}` }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
                {AVATARS.map(a => (
                  <button key={a} onClick={() => setSelectedAvatar(a)} style={{
                    width: "100%", aspectRatio: "1", borderRadius: "16px",
                    border: selectedAvatar === a ? `3px solid ${C.green}` : `2px solid ${C.border}`,
                    background: selectedAvatar === a ? C.greenLight : "white",
                    fontSize: "32px", cursor: "pointer",
                    transition: "all 0.15s",
                    transform: selectedAvatar === a ? "scale(1.05)" : "scale(1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <PillBtn onClick={() => setStep(0)} style={{ flex: 1 }}>←</PillBtn>
              <PillBtn primary onClick={() => setStep(2)} style={{ flex: 3 }}>继续 →</PillBtn>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "24px",
              background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "40px", margin: "0 auto 20px",
              boxShadow: `0 6px 0 ${C.blue}33`,
            }}>{selectedAvatar}</div>
            <h2 style={{ textAlign: "center", fontSize: "24px", fontWeight: 800, color: C.text, marginBottom: "4px", fontFamily: "'Noto Sans SC', sans-serif" }}>
              最后一步！
            </h2>
            <p style={{ textAlign: "center", color: C.textSub, fontSize: "15px", marginBottom: "24px" }}>
              {nickname}的生日是哪天呀？🎂
            </p>
            <div style={{ background: "white", borderRadius: "20px", padding: "24px", border: `2px solid ${C.border}`, boxShadow: `0 4px 0 ${C.border}` }}>
              <input type="date" value={birthday} onChange={e => setBirthday(e.target.value)} max="2024-12-31" min="2015-01-01"
                style={{
                  width: "100%", padding: "14px 16px", borderRadius: "12px",
                  border: `2px solid ${C.border}`, fontSize: "17px", fontWeight: 600,
                  outline: "none", color: C.text, background: C.bg,
                  fontFamily: "'Noto Sans SC', sans-serif", boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <PillBtn onClick={() => setStep(1)} style={{ flex: 1 }}>←</PillBtn>
              <PillBtn primary disabled={!birthday} onClick={() => birthday && onComplete?.()} style={{ flex: 3 }}>
                开始写日记 🚀
              </PillBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Page 2: Home
// ============================================================
function HomePage({ onStartChat, onViewDiary }) {
  const today = new Date();
  const todayStr = `${today.getMonth() + 1}月${today.getDate()}日`;
  const colorMap = { green: [C.green, C.greenLight, C.greenDark], blue: [C.blue, C.blueLight, C.blueDark], purple: [C.purple, C.purpleLight, C.purpleDark], orange: [C.orange, C.orangeLight, C.orangeDark] };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, paddingBottom: "24px" }}>
      <ShapesBg />
      {/* Header */}
      <div style={{ position: "relative", zIndex: 10, padding: "16px 20px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "18px",
              background: C.greenLight, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "28px", border: `3px solid ${C.green}`,
            }}>{MOCK_CHILD.avatar}</div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: C.text, fontFamily: "'Noto Sans SC', sans-serif" }}>{MOCK_CHILD.nickname}</div>
              <div style={{ fontSize: "13px", color: C.textLight, fontWeight: 500 }}>{todayStr} · 6岁</div>
            </div>
          </div>
          <button style={{
            width: "44px", height: "44px", borderRadius: "14px",
            background: "white", border: `2px solid ${C.border}`,
            boxShadow: `0 3px 0 ${C.border}`,
            fontSize: "20px", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>⚙️</button>
        </div>

        {/* CTA Card */}
        <div onClick={onStartChat} style={{
          background: C.green, borderRadius: "24px", padding: "24px",
          cursor: "pointer", position: "relative", overflow: "hidden",
          boxShadow: `0 6px 0 ${C.greenDark}`,
          transition: "transform 0.1s",
        }}>
          {/* Decorative */}
          <div style={{ position: "absolute", top: "-15px", right: "15px", width: "70px", height: "70px", borderRadius: "50%", background: "rgba(255,255,255,0.15)" }} />
          <div style={{ position: "absolute", bottom: "-20px", right: "80px", width: "50px", height: "50px", borderRadius: "14px", background: "rgba(255,255,255,0.1)", transform: "rotate(20deg)" }} />
          <div style={{ position: "absolute", top: "20px", left: "-10px", width: "30px", height: "30px", borderRadius: "50%", background: "rgba(255,255,255,0.1)" }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.8)", fontWeight: 600, marginBottom: "4px" }}>
              今天还没写日记哦 ✏️
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, color: "white", marginBottom: "18px", fontFamily: "'Noto Sans SC', sans-serif" }}>
              开始今天的日记
            </div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "rgba(255,255,255,0.2)", borderRadius: "14px",
              padding: "12px 20px", fontSize: "15px", fontWeight: 700, color: "white",
            }}>
              和小星星聊聊天 ⭐
            </div>
          </div>
        </div>

        {/* Streak */}
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          background: "white", borderRadius: "16px", padding: "14px 18px",
          marginTop: "14px", border: `2px solid ${C.border}`,
          boxShadow: `0 3px 0 ${C.border}`,
        }}>
          <span style={{ fontSize: "24px" }}>🔥</span>
          <span style={{ fontSize: "14px", fontWeight: 700, color: C.orange }}>连续 3 天</span>
          <span style={{ fontSize: "13px", color: C.textLight, fontWeight: 500 }}>写日记啦！继续保持！</span>
        </div>

        {/* Section header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "24px", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: C.text, fontFamily: "'Noto Sans SC', sans-serif" }}>最近的日记</h2>
          <button style={{ fontSize: "14px", color: C.blue, fontWeight: 700, background: "none", border: "none", cursor: "pointer" }}>全部 →</button>
        </div>
      </div>

      {/* Diary List */}
      <div style={{ position: "relative", zIndex: 10, padding: "0 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {MOCK_DIARIES.map((diary, i) => {
          const [main, light, dark] = colorMap[diary.color] || colorMap.green;
          return (
            <div key={diary.id} onClick={() => onViewDiary?.(diary.id)} style={{
              background: "white", borderRadius: "18px", padding: "16px 18px",
              border: `2px solid ${C.border}`, boxShadow: `0 3px 0 ${C.border}`,
              cursor: "pointer", transition: "transform 0.1s",
              animation: `popIn 0.35s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.06}s both`,
              display: "flex", alignItems: "center", gap: "14px",
            }}>
              <div style={{
                width: "50px", height: "50px", borderRadius: "16px", flexShrink: 0,
                background: light, border: `2px solid ${main}33`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px",
              }}>{diary.moodEmoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: C.text }}>{formatDate(diary.date)}</span>
                  <span style={{
                    fontSize: "12px", padding: "3px 10px", borderRadius: "8px",
                    background: light, color: dark, fontWeight: 700,
                  }}>{diary.mood}</span>
                </div>
                <p style={{
                  fontSize: "13px", color: C.textSub, lineHeight: 1.5, margin: 0,
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                }}>{diary.content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// Page 3: Chat
// ============================================================
function ChatPage({ onEnd }) {
  const [messages, setMessages] = useState(MOCK_MESSAGES.slice(0, 1));
  const [inputText, setInputText] = useState("");
  const [showEmotions, setShowEmotions] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);
  const turn = Math.floor(messages.length / 2) + 1;
  const maxTurns = 5;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = (content) => {
    if (!content.trim()) return;
    setMessages(prev => [...prev, { role: "user", content }]);
    setInputText(""); setShowEmotions(false); setIsTyping(true);
    setTimeout(() => {
      const idx = messages.length + 1;
      const reply = MOCK_MESSAGES[idx] || { role: "assistant", content: "今天的故事好棒！我们把它写成日记好不好？📖" };
      setMessages(prev => [...prev, reply]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: C.bg }}>
      {/* Header */}
      <div style={{
        padding: "14px 18px", background: "white",
        borderBottom: `2px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "40px", height: "40px", borderRadius: "14px",
            background: C.blueLight, border: `2px solid ${C.blue}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "20px",
          }}>⭐</div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 800, color: C.text, fontFamily: "'Noto Sans SC', sans-serif" }}>小星星</div>
            <div style={{ fontSize: "12px", color: C.textLight, fontWeight: 600 }}>正在和{MOCK_CHILD.nickname}聊天</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Turn pills */}
          <div style={{ display: "flex", gap: "4px", background: C.bg, borderRadius: "10px", padding: "6px 10px" }}>
            {[...Array(maxTurns)].map((_, i) => (
              <div key={i} style={{
                width: "8px", height: "8px", borderRadius: "50%",
                background: i < turn ? C.green : C.border,
                transition: "all 0.3s",
                transform: i < turn ? "scale(1)" : "scale(0.8)",
              }} />
            ))}
          </div>
          <button onClick={onEnd} style={{
            padding: "8px 14px", borderRadius: "10px",
            background: C.orangeLight, border: `2px solid ${C.orange}44`,
            fontSize: "13px", fontWeight: 700, color: C.orange,
            cursor: "pointer", fontFamily: "'Noto Sans SC', sans-serif",
          }}>结束</button>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", scrollBehavior: "smooth" }}>
        <div style={{ maxWidth: "480px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              alignItems: "flex-end", gap: "8px",
              animation: `popIn 0.3s cubic-bezier(0.34,1.56,0.64,1)`,
            }}>
              {msg.role === "assistant" && (
                <div style={{
                  width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0,
                  background: C.blueLight, border: `2px solid ${C.blue}44`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
                }}>⭐</div>
              )}
              <div style={{
                maxWidth: "72%", padding: "12px 16px",
                borderRadius: msg.role === "user" ? "18px 18px 6px 18px" : "18px 18px 18px 6px",
                background: msg.role === "user" ? C.blue : "white",
                color: msg.role === "user" ? "white" : C.text,
                fontSize: "15px", lineHeight: 1.6, fontWeight: 500,
                border: msg.role === "user" ? "none" : `2px solid ${C.border}`,
                boxShadow: msg.role === "user" ? `0 3px 0 ${C.blueDark}` : `0 3px 0 ${C.border}`,
                fontFamily: "'Noto Sans SC', sans-serif",
              }}>{msg.content}</div>
              {msg.role === "user" && (
                <div style={{
                  width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0,
                  background: C.greenLight, border: `2px solid ${C.green}44`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
                }}>{MOCK_CHILD.avatar}</div>
              )}
            </div>
          ))}
          {isTyping && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", animation: "popIn 0.3s" }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "10px",
                background: C.blueLight, border: `2px solid ${C.blue}44`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
              }}>⭐</div>
              <div style={{
                padding: "14px 20px", borderRadius: "18px 18px 18px 6px",
                background: "white", border: `2px solid ${C.border}`,
                boxShadow: `0 3px 0 ${C.border}`,
              }}>
                <div style={{ display: "flex", gap: "5px" }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: "8px", height: "8px", borderRadius: "50%",
                      background: C.blue,
                      animation: `bounce 1s ease-in-out infinite ${i * 0.15}s`,
                    }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Emotion panel */}
      {showEmotions && (
        <div style={{
          padding: "14px 16px", background: "white", borderTop: `2px solid ${C.border}`,
          animation: "slideUp 0.2s ease-out",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", maxWidth: "360px", margin: "0 auto" }}>
            {EMOTIONS.map(e => (
              <button key={e.emoji} onClick={() => sendMessage(`${e.emoji} ${e.label}`)} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                background: "none", border: "none", cursor: "pointer", padding: "6px",
                transition: "transform 0.15s",
              }}
              onMouseOver={ev => ev.currentTarget.style.transform = "scale(1.2) translateY(-4px)"}
              onMouseOut={ev => ev.currentTarget.style.transform = "scale(1) translateY(0)"}
              >
                <div style={{
                  width: "52px", height: "52px", borderRadius: "16px",
                  background: e.bg, border: `2px solid ${e.color}33`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "28px", boxShadow: `0 3px 0 ${e.color}22`,
                }}>{e.emoji}</div>
                <span style={{ fontSize: "11px", color: e.color, fontWeight: 700 }}>{e.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ padding: "10px 14px 18px", background: "white", borderTop: showEmotions ? "none" : `2px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "end", gap: "8px", maxWidth: "480px", margin: "0 auto" }}>
          <button onClick={() => setShowEmotions(!showEmotions)} style={{
            width: "48px", height: "48px", borderRadius: "14px", flexShrink: 0,
            background: showEmotions ? C.greenLight : C.bg,
            border: `2px solid ${showEmotions ? C.green : C.border}`,
            boxShadow: `0 3px 0 ${showEmotions ? C.green + "44" : C.border}`,
            fontSize: "22px", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.15s",
          }}>😊</button>
          <div style={{
            flex: 1, display: "flex", background: C.bg,
            borderRadius: "14px", border: `2px solid ${C.border}`,
          }}>
            <input value={inputText} onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage(inputText)}
              placeholder="说点什么吧…"
              style={{
                flex: 1, padding: "13px 16px", background: "transparent",
                border: "none", outline: "none", fontSize: "15px", fontWeight: 500,
                color: C.text, fontFamily: "'Noto Sans SC', sans-serif",
              }}
            />
          </div>
          <button onClick={() => sendMessage(inputText)} disabled={!inputText.trim()} style={{
            width: "48px", height: "48px", borderRadius: "14px", flexShrink: 0,
            background: inputText.trim() ? C.green : C.border,
            border: "none",
            boxShadow: inputText.trim() ? `0 3px 0 ${C.greenDark}` : "none",
            fontSize: "18px", fontWeight: 800, color: "white",
            cursor: inputText.trim() ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.15s",
          }}>↑</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Page 4: DiaryPreview
// ============================================================
function DiaryPreviewPage({ onSave }) {
  const [stage, setStage] = useState("generating");
  const diary = MOCK_DIARIES[0];

  useEffect(() => {
    if (stage === "generating") {
      const t = setTimeout(() => setStage("done"), 2200);
      return () => clearTimeout(t);
    }
  }, [stage]);

  if (stage === "generating") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", background: C.bg }}>
        <ShapesBg />
        <div style={{ position: "relative", zIndex: 10, textAlign: "center" }}>
          <div style={{
            width: "88px", height: "88px", borderRadius: "28px",
            background: C.blueLight, border: `3px solid ${C.blue}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "44px", margin: "0 auto 24px",
            animation: "spin 2s linear infinite",
          }}>⭐</div>
          <h2 style={{ fontSize: "22px", fontWeight: 800, color: C.text, marginBottom: "6px", fontFamily: "'Noto Sans SC', sans-serif" }}>
            正在生成日记…
          </h2>
          <p style={{ color: C.textSub, fontSize: "15px", marginBottom: "32px" }}>
            小星星正在整理今天的故事
          </p>
          <div style={{ width: "220px", height: "8px", borderRadius: "4px", background: C.border, margin: "0 auto", overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: "4px", background: `linear-gradient(90deg, ${C.blue}, ${C.green})`,
              animation: "loadingBar 2.2s ease-in-out forwards",
            }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", padding: "20px", background: C.bg }}>
      <ShapesBg />
      <div style={{ position: "relative", zIndex: 10, maxWidth: "420px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "20px", animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ fontSize: "48px", marginBottom: "8px" }}>🎉</div>
          <h2 style={{ fontSize: "22px", fontWeight: 800, color: C.text, fontFamily: "'Noto Sans SC', sans-serif" }}>日记写好啦！</h2>
        </div>

        <div style={{
          background: "white", borderRadius: "24px", padding: "24px",
          border: `2px solid ${C.border}`, boxShadow: `0 6px 0 ${C.border}`,
          animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) 0.1s both",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div>
              <div style={{ fontSize: "18px", fontWeight: 800, color: C.text, fontFamily: "'Noto Sans SC', sans-serif" }}>{formatDate(diary.date)}</div>
              <div style={{ fontSize: "13px", color: C.textLight, fontWeight: 500, marginTop: "2px" }}>☀️ 晴天</div>
            </div>
            <div style={{
              width: "48px", height: "48px", borderRadius: "16px",
              background: C.greenLight, border: `2px solid ${C.green}44`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px",
            }}>{diary.moodEmoji}</div>
          </div>

          <div style={{ height: "3px", borderRadius: "2px", background: `linear-gradient(90deg, ${C.green}, ${C.blue}, ${C.purple})`, marginBottom: "18px" }} />

          <p style={{
            fontSize: "16px", lineHeight: 2, color: C.text, fontWeight: 500,
            fontFamily: "'Noto Sans SC', sans-serif", margin: 0,
          }}>{diary.content}</p>

          <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: `2px dashed ${C.border}` }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              background: C.greenLight, borderRadius: "10px",
              padding: "7px 14px", fontSize: "13px", color: C.greenDark, fontWeight: 700,
            }}>
              今日心情：{diary.moodEmoji} {diary.mood}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "18px", animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) 0.2s both" }}>
          <PillBtn onClick={() => setStage("generating")} style={{ flex: 1, fontSize: "14px" }}>🔄 重新生成</PillBtn>
          <PillBtn primary onClick={onSave} style={{ flex: 2, fontSize: "14px" }}>保存到日记本 ✨</PillBtn>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Page 5: DiaryDetail
// ============================================================
function DiaryDetailPage({ onBack }) {
  const diary = MOCK_DIARIES[0];
  const [showConv, setShowConv] = useState(false);

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      {/* Hero */}
      <div style={{
        background: `linear-gradient(135deg, ${C.green}, ${C.blue})`,
        padding: "18px 20px 44px",
        borderRadius: "0 0 32px 32px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "-10px", right: "20px", width: "80px", height: "80px", borderRadius: "50%", background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", bottom: "10px", left: "10px", width: "50px", height: "50px", borderRadius: "14px", background: "rgba(255,255,255,0.08)", transform: "rotate(15deg)" }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <button onClick={onBack} style={{
            background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "10px",
            padding: "9px 16px", fontSize: "14px", fontWeight: 700, color: "white",
            cursor: "pointer", backdropFilter: "blur(8px)",
            fontFamily: "'Noto Sans SC', sans-serif",
          }}>← 返回</button>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: "20px" }}>
            <div>
              <div style={{ fontSize: "26px", fontWeight: 800, color: "white", fontFamily: "'Noto Sans SC', sans-serif" }}>{formatDate(diary.date)}</div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>☀️ 晴天</span>
                <span style={{
                  fontSize: "12px", padding: "3px 10px", borderRadius: "8px",
                  background: "rgba(255,255,255,0.2)", color: "white", fontWeight: 700,
                }}>{diary.mood}</span>
              </div>
            </div>
            <div style={{ fontSize: "52px", lineHeight: 1 }}>{diary.moodEmoji}</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 20px", marginTop: "-20px", position: "relative", zIndex: 10 }}>
        <div style={{
          background: "white", borderRadius: "22px", padding: "22px 20px",
          border: `2px solid ${C.border}`, boxShadow: `0 4px 0 ${C.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "10px",
              background: C.greenLight, border: `2px solid ${C.green}44`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
            }}>{MOCK_CHILD.avatar}</div>
            <span style={{ fontSize: "14px", fontWeight: 700, color: C.text }}>{MOCK_CHILD.nickname}的日记</span>
          </div>
          <p style={{
            fontSize: "16px", lineHeight: 2, color: C.text, fontWeight: 500,
            fontFamily: "'Noto Sans SC', sans-serif", margin: 0,
          }}>{diary.content}</p>
        </div>

        {/* Conversation toggle */}
        <button onClick={() => setShowConv(!showConv)} style={{
          width: "100%", marginTop: "10px",
          background: "white", borderRadius: "16px", padding: "14px 18px",
          border: `2px solid ${C.border}`, boxShadow: `0 3px 0 ${C.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          cursor: "pointer", fontSize: "14px", fontWeight: 700, color: C.textSub,
          fontFamily: "'Noto Sans SC', sans-serif",
        }}>
          <span>💬 查看原始对话</span>
          <span style={{ transform: showConv ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.3s", fontSize: "11px" }}>▼</span>
        </button>

        {showConv && (
          <div style={{
            background: "white", borderRadius: "16px", padding: "14px 16px", marginTop: "6px",
            border: `2px solid ${C.border}`, animation: "slideUp 0.25s ease-out",
          }}>
            {MOCK_MESSAGES.map((msg, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "10px",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
              }}>
                <div style={{
                  width: "26px", height: "26px", borderRadius: "8px", flexShrink: 0,
                  background: msg.role === "user" ? C.greenLight : C.blueLight,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px",
                }}>{msg.role === "user" ? MOCK_CHILD.avatar : "⭐"}</div>
                <div style={{
                  padding: "9px 13px", borderRadius: "12px",
                  background: msg.role === "user" ? C.greenLight : C.bg,
                  fontSize: "13px", lineHeight: 1.5, color: C.text, fontWeight: 500,
                  maxWidth: "78%",
                }}>{msg.content}</div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: "8px", marginTop: "14px", paddingBottom: "24px" }}>
          {[
            { icon: "✏️", label: "编辑", bg: C.blueLight, border: `${C.blue}44`, shadow: `${C.blue}22` },
            { icon: "📤", label: "分享", bg: C.greenLight, border: `${C.green}44`, shadow: `${C.green}22` },
            { icon: "🗑️", label: "删除", bg: C.redLight, border: `${C.red}44`, shadow: `${C.red}22` },
          ].map(btn => (
            <button key={btn.label} style={{
              flex: 1, padding: "13px", borderRadius: "14px",
              background: "white", border: `2px solid ${C.border}`,
              boxShadow: `0 3px 0 ${C.border}`,
              fontSize: "13px", fontWeight: 700, color: C.textSub,
              cursor: "pointer", fontFamily: "'Noto Sans SC', sans-serif",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
            }}>{btn.icon} {btn.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// App
// ============================================================
export default function App() {
  const [page, setPage] = useState("home");

  const tabs = [
    { id: "setup", label: "注册", icon: "👋", color: C.orange },
    { id: "home", label: "首页", icon: "🏠", color: C.green },
    { id: "chat", label: "对话", icon: "💬", color: C.blue },
    { id: "preview", label: "生成", icon: "✨", color: C.purple },
    { id: "detail", label: "详情", icon: "📖", color: C.green },
  ];

  return (
    <div style={{ fontFamily: "'Noto Sans SC', -apple-system, sans-serif", maxWidth: "430px", margin: "0 auto", minHeight: "100vh", background: C.bg, position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes floatShape {
          0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); }
          50% { transform: translateY(-12px) rotate(var(--r, 0deg)); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes loadingBar {
          0% { width: 0%; }
          50% { width: 65%; }
          100% { width: 100%; }
        }
        
        input::placeholder { color: #94A3B8; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 2px; }
      `}</style>

      {/* Nav tabs */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "white",
        borderBottom: `2px solid ${C.border}`,
        padding: "8px 10px",
        display: "flex", gap: "4px", overflowX: "auto",
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setPage(tab.id)} style={{
            padding: "8px 14px", borderRadius: "10px",
            border: page === tab.id ? `2px solid ${tab.color}` : `2px solid transparent`,
            background: page === tab.id ? `${tab.color}18` : "transparent",
            color: page === tab.id ? tab.color : C.textLight,
            fontSize: "13px", fontWeight: 700, cursor: "pointer",
            whiteSpace: "nowrap", transition: "all 0.15s",
            fontFamily: "'Noto Sans SC', sans-serif",
          }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {page === "setup" && <SetupPage onComplete={() => setPage("home")} />}
      {page === "home" && <HomePage onStartChat={() => setPage("chat")} onViewDiary={() => setPage("detail")} />}
      {page === "chat" && <ChatPage onEnd={() => setPage("preview")} />}
      {page === "preview" && <DiaryPreviewPage onSave={() => setPage("home")} />}
      {page === "detail" && <DiaryDetailPage onBack={() => setPage("home")} />}
    </div>
  );
}
